#!/usr/bin/env bash
set -euo pipefail
umask 077

die() {
  printf '%s\n' "$1" >&2
  exit 1
}

run_case() {
  local scenario=$1 artifacts=$2 scratch=$3 node=$4 python=$5 original_namespace=$6
  local capture="$scratch/runtime.log" verifier="$scratch/verifier.log" verdict="$scratch/verdict.log"

  local current_namespace
  current_namespace=$(readlink /proc/self/ns/net)
  [[ $(id -u) != 0 && -n $current_namespace && -n $original_namespace &&
     $current_namespace != "$original_namespace" ]] ||
    die 'The Tenjin suite requires an isolated network namespace and an unprivileged user.'
  [[ $(awk '/^NoNewPrivs:/ { print $2 }' /proc/self/status) == 1 ]] ||
    die 'The Tenjin fixture must run without privilege escalation.'
  awk '/^Cap(Inh|Prm|Eff|Bnd|Amb):/ { if ($2 !~ /^0+$/) exit 1; count++ }
    END { if (count != 5) exit 1 }' /proc/self/status ||
    die 'The Tenjin fixture must run with empty Linux capabilities.'
  local interfaces loopback ipv4_routes ipv6_routes
  interfaces=$(ip -o link show | cut -d: -f2 | tr -d ' ')
  loopback=$(ip -o link show up dev lo)
  ipv4_routes=$(ip -4 route show table main)
  ipv6_routes=$(ip -6 route show table main)
  [[ $interfaces == lo && -n $loopback && -z $ipv4_routes && -z $ipv6_routes ]] ||
    die 'The Tenjin fixture requires loopback only and no external routes.'

  # Bound both the fixture and verifier output before any counts become public.
  ulimit -f 2048
  case "$scenario" in
    p02)
      "$node" tests/tenjin/qualification/tenjin-qualify-p02.mjs "$artifacts" > "$capture" 2>&1 ||
        die 'The isolated P02 SDK fixture failed.'
      ;;
    tracking-loss)
      "$node" ci/run-suite.mjs integration tenjin-tracking-response-loss "$artifacts" > "$capture" 2>&1 ||
        die 'The isolated tracking response-loss fixture failed.'
      ;;
    *) die 'Unknown Tenjin qualification case.' ;;
  esac

  [[ -f "$TENJIN_OBSERVATION_CONTROLS" && ! -L "$TENJIN_OBSERVATION_CONTROLS" &&
     $(stat -c '%a' "$TENJIN_OBSERVATION_CONTROLS") == 600 ]] ||
    die 'The fixture did not produce private observation controls.'
  "$node" tests/tenjin/qualification/tenjin-verify-observations.mjs "$scenario" "$TENJIN_OBSERVATION_CONTROLS" "$capture" \
    > "$verifier" 2>&1 || die 'The private Tenjin observation check failed.'
  if [[ "$scenario" == p02 ]]; then
    "$python" -I -B ci/tenjin/p02-verdict.py "$capture" > "$verdict" 2> "$scratch/verdict-errors.log" ||
      die 'The Tenjin P02 redacted verdict failed validation.'
  fi
  "$python" -I -B ci/tenjin/observation-verdict.py "$scenario" "$verifier" >> "$verdict" 2>> "$scratch/verdict-errors.log" ||
    die 'The Tenjin redacted observation verdict failed validation.'
  "$node" ci/worker-artifact.mjs verify-pack tenjin--core "$artifacts/worker-tenjin--core" ||
    die 'The packed Tenjin archive failed final integrity verification.'
  cat "$verdict"
}

if [[ $# -gt 0 && $1 == --contained ]]; then
  shift
  [[ $# == 6 ]] || die 'Invalid contained-run arguments.'
  run_case "$@"
  exit
fi

[[ $# == 2 ]] || die 'Usage: qualify.sh <p02|tracking-loss> <artifacts>'
scenario=$1
case "$scenario" in p02|tracking-loss) ;; *) die 'Unknown Tenjin qualification case.' ;; esac
[[ $(uname -s) == Linux && $(uname -m) == aarch64 && $(id -u) != 0 ]] ||
  die 'Tenjin qualification requires an unprivileged Linux ARM64 runner.'
source_sha=$(printenv GITHUB_SHA || true)
[[ $source_sha =~ ^[0-9a-f]{40}$ ]] || die 'Supply the exact artifact source SHA.'
artifacts=$(realpath -e "$2")
repository=$(pwd -P)
node=$(command -v node)
npm=$(command -v npm)
python=$(command -v python)
[[ $("$node" --version) == v26.14.0 && $("$npm" --version) == 11.21.3 &&
   $("$python" -I -B -V) == 'Python 3.12.13' ]] ||
  die 'Tenjin qualification tool versions do not match the reviewed pins.'

scratch_root=$(printenv RUNNER_TEMP || printf /tmp)
scratch=$(mktemp -d "$scratch_root/tenjin-qualification.XXXXXXXX")
trap 'rm -rf -- "$scratch"' EXIT
mkdir "$scratch"/{home,tmp,toolkit}
cp ci/tenjin/toolkit/{package.json,package-lock.json} "$scratch/toolkit/"
touch "$scratch/empty-npmrc"
tool_path="$(dirname "$node"):/usr/sbin:/usr/bin:/sbin:/bin"
env -i HOME="$scratch/home" PATH="$tool_path" TMPDIR="$scratch/tmp" \
  NPM_CONFIG_USERCONFIG=/dev/null NPM_CONFIG_GLOBALCONFIG="$scratch/empty-npmrc" \
  "$npm" --prefix "$scratch/toolkit" ci --ignore-scripts --no-audit --no-fund \
  --registry https://registry.npmjs.org > "$scratch/npm.log" 2>&1 ||
  die 'Locked Tenjin JavaScript dependencies could not be provisioned.'

if [[ "$scenario" == p02 ]]; then
  env -i HOME="$scratch/home" PATH="$tool_path" TMPDIR="$scratch/tmp" \
    "$python" -I -B -m venv "$scratch/sdk" > "$scratch/python.log" 2>&1 ||
    die 'The pinned P02 Python environment could not be created.'
  python="$scratch/sdk/bin/python"
  env -i HOME="$scratch/home" PATH="$tool_path" TMPDIR="$scratch/tmp" \
    "$python" -I -B -m pip --isolated --no-input --disable-pip-version-check --no-cache-dir install \
    --only-binary=:all: --no-deps --require-hashes --index-url https://pypi.org/simple \
    -r ci/tenjin/wheels-linux-arm64.lock >> "$scratch/python.log" 2>&1 ||
    die 'The 89 pinned Linux ARM64 SDK wheels could not be provisioned.'
fi

module="$scratch/toolkit/node_modules/miniflare/dist/src/index.js"
[[ -f "$module" ]] || die 'The locked Miniflare module is missing.'
original_namespace=$(readlink /proc/self/ns/net)
uid=$(id -u)
gid=$(id -g)

# The privileged command creates the namespaces and configures loopback only.
# All repository code runs after setpriv returns to the runner UID.
sudo -n /usr/bin/timeout -k 5s 120s \
  /usr/bin/unshare --net --pid --fork --kill-child=KILL --mount-proc \
  /bin/bash --noprofile --norc -ec '
    uid=$1
    gid=$2
    shift 2
    /usr/sbin/ip link set dev lo up
    exec /usr/bin/setpriv --reuid "$uid" --regid "$gid" --clear-groups \
      --no-new-privs --bounding-set=-all --inh-caps=-all --ambient-caps=-all "$@"
  ' tenjin-namespace "$uid" "$gid" \
  /usr/bin/env -i PATH="$tool_path" HOME="$scratch/home" TMPDIR="$scratch/tmp" CI=true \
    GITHUB_SHA="$source_sha" TENJIN_CANDIDATE="$repository" TENJIN_ARTIFACT_DIR="$artifacts" \
    TENJIN_MINIFLARE_MODULE="$module" TENJIN_PYTHON="$python" \
    TENJIN_D1_MODE=local TENJIN_R2_LIVE=0 TENJIN_HOSTED_WEBHOOKS=0 TENJIN_LOCAL_POSITIVE_REPLAY=0 \
    TENJIN_OBSERVATION_CONTROLS="$scratch/controls.json" \
    /bin/bash --noprofile --norc "$repository/ci/tenjin/qualify.sh" --contained \
      "$scenario" "$artifacts" "$scratch" "$node" "$python" "$original_namespace" ||
  die 'Tenjin qualification failed inside the required loopback-only namespace.'
