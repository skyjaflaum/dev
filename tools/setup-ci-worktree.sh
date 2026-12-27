#!/usr/bin/env bash
set -euo pipefail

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
if [[ "$(git -C "$root" rev-parse --verify "$ref")" != "$base" ]]; then
  echo "The approved base differs from $ref. Refresh the packet before setup." >&2
  exit 1
fi
while (( $# )); do
  if [[ ! "$2" =~ ^[a-f0-9]{40}$ ]] || ! git -C "$1" cat-file -e "$2^{commit}"; then
    echo 'A pinned source commit is unavailable. Reconcile source custody before setup.' >&2
    exit 1
  fi
  shift 2
done

branch="feat/$project/ci-$unit"
directory="$root/.agents/worktrees/$project--ci-$unit"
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
else
  if git -C "$root" show-ref --verify --quiet "refs/heads/$branch"; then
    echo 'The migration branch already exists outside the expected worktree.' >&2
    exit 1
  fi
  git -C "$root" worktree add -b "$branch" "$directory" "$base" >&2
fi
printf '%s\n' "$directory"
