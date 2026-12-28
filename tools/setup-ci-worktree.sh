#!/usr/bin/env bash
set -euo pipefail

mode=ci
if [[ "${1:-}" == --test ]]; then
  if (( $# < 7 )); then
    echo 'Usage: setup-ci-worktree.sh --test OWNER PACKET EXPECTED_HEAD PROJECT WORKER BASE_SHA [SOURCE_REPO SOURCE_SHA]...' >&2
    exit 2
  fi
  mode=test
  owner=$2
  packet=$3
  expected_head=$4
  if [[ ! "$owner" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$ ||
        ! "$packet" =~ ^[a-zA-Z0-9][a-zA-Z0-9._-]{0,95}$ ||
        ! "$expected_head" =~ ^[a-f0-9]{40}$ ]]; then
    echo 'Use valid owner and packet IDs and a full expected HEAD SHA.' >&2
    exit 2
  fi
  shift 4
fi

if (( $# < 3 || ($# - 3) % 2 != 0 )); then
  echo 'Usage: setup-ci-worktree.sh PROJECT UNIT BASE_SHA [SOURCE_REPO SOURCE_SHA]...' >&2
  exit 2
fi

project=$1
unit=$2
base=$3
shift 3

case "$project" in
  aethersprite|civn|cygnus|deja|fulcrum|mapi|melange|pande|tenjin|thrust|gud|flarebase)
    ref="refs/remotes/origin/migration/$project"
    ;;
  shared) ref=refs/remotes/origin/main ;;
  *) echo "Unknown CI migration project: $project" >&2; exit 2 ;;
esac

if [[ ! "$unit" =~ ^[a-z0-9]+(-[a-z0-9]+)*$ || ! "$base" =~ ^[a-f0-9]{40}$ ]]; then
  echo 'Use a lower-case unit slug and a full destination commit SHA.' >&2
  exit 2
fi

root=$(git rev-parse --show-toplevel)
if [[ "$mode" == test ]]; then
  if [[ ! -d "$root/.git" ]]; then
    echo 'Run test migration setup from the primary Dev checkout.' >&2
    exit 1
  fi
  remote=$(git -C "$root" remote get-url origin)
  case "$remote" in
    https://github.com/skyjaflaum/dev|https://github.com/skyjaflaum/dev.git|git@github.com:skyjaflaum/dev|git@github.com:skyjaflaum/dev.git) ;;
    *) echo 'Expected the Skyjaflaum Dev origin for test migration.' >&2; exit 1 ;;
  esac
  if [[ "$project" == shared ]]; then
    echo 'Test migration worktrees require a product staging branch.' >&2
    exit 2
  fi
fi
if [[ "$(git -C "$root" rev-parse --verify "$ref")" != "$base" ]]; then
  echo "The approved base differs from $ref. Refresh the packet before setup." >&2
  exit 1
fi
if [[ "$mode" == test ]]; then
  lease=$(printf '%s\n' "$owner" "$packet" "$base")
fi
while (( $# )); do
  if [[ ! "$2" =~ ^([a-f0-9]{40}|[a-f0-9]{64})$ ]] ||
      ! source_commit=$(git -C "$1" rev-parse --verify --quiet "$2^{commit}") ||
      [[ "$source_commit" != "$2" ]]; then
    echo 'A pinned source commit is unavailable. Reconcile source custody before setup.' >&2
    exit 1
  fi
  if [[ "$mode" == test ]]; then
    source_git_dir=$(git -C "$1" rev-parse --absolute-git-dir)
    lease+=$'\n'"$source_git_dir"$'\n'"$2"
  fi
  shift 2
done

branch="feat/$project/ci-$unit"
directory="$root/.agents/worktrees/$project--ci-$unit"
if [[ "$mode" == test ]]; then
  branch="feat/$project/$unit-test-migration"
  directory="$root/.agents/worktrees/$project--$unit-test-migration"
fi
if ! git -C "$root" check-ignore -q "$directory"; then
  echo 'CI migration worktrees must be ignored.' >&2
  exit 1
fi

if [[ -e "$directory" || -L "$directory" ]]; then
  if [[ -L "$directory" ]] || [[ ! -f "$directory/.git" ]] ||
      [[ "$(git -C "$directory" symbolic-ref --quiet HEAD)" != "refs/heads/$branch" ]] ||
      [[ "$(git -C "$directory" rev-parse --path-format=absolute --git-common-dir)" != "$(git -C "$root" rev-parse --path-format=absolute --git-common-dir)" ]] ||
      [[ -n "$(git -C "$directory" status --porcelain)" ]] ||
      ! git -C "$directory" merge-base --is-ancestor "$base" HEAD; then
    echo 'The existing worktree is changed, stale, or held by another unit. Preserve it for the coordinator.' >&2
    exit 1
  fi
  if [[ "$mode" == test ]]; then
    metadata=$(git -C "$directory" rev-parse --absolute-git-dir)
    if [[ "$(git -C "$directory" rev-parse HEAD)" != "$expected_head" ||
          ! -f "$metadata/test-migration-owner" || -L "$metadata/test-migration-owner" ]] ||
        ! printf '%s\n' "$lease" | cmp -s - "$metadata/test-migration-owner"; then
      echo 'Test migration worktree owner, packet, base, source pins, or expected HEAD differs.' >&2
      exit 1
    fi
  fi
else
  if git -C "$root" show-ref --verify --quiet "refs/heads/$branch"; then
    echo 'The migration branch already exists outside the expected worktree.' >&2
    exit 1
  fi
  if [[ "$mode" == test && "$expected_head" != "$base" ]]; then
    echo 'A new test migration worktree must start at the approved base.' >&2
    exit 1
  fi
  git -C "$root" worktree add -b "$branch" "$directory" "$base" >&2
  if [[ "$mode" == test ]]; then
    metadata=$(git -C "$directory" rev-parse --absolute-git-dir)
    if ! (umask 077; set -o noclobber; printf '%s\n' "$lease" > "$metadata/test-migration-owner"); then
      echo 'Could not register the worktree owner. Preserve the new worktree for coordinator recovery.' >&2
      exit 1
    fi
  fi
fi
printf '%s\n' "$directory"
