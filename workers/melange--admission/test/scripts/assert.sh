#!/usr/bin/env bash
# Tiny assertion helpers for the shell tests. Source this file.
# shellcheck shell=bash
# shellcheck disable=SC2034 # OUT, ERR and RC are read by the sourcing tests
fail_count=0
pass() { printf '  ok   %s\n' "$1"; }
fail() {
  printf '  FAIL %s\n' "$1" >&2
  fail_count=$((fail_count + 1))
}
assert_eq() { if [[ "$1" == "$2" ]]; then pass "$3"; else fail "$3 (expected '$2', got '$1')"; fi; }
assert_contains() { if [[ "$1" == *"$2"* ]]; then pass "$3"; else fail "$3 (missing '$2' in: $1)"; fi; }
assert_not_contains() { if [[ "$1" != *"$2"* ]]; then pass "$3"; else fail "$3 (unexpected '$2' in: $1)"; fi; }
assert_status() { if [[ "$1" == "$2" ]]; then pass "$3"; else fail "$3 (exit status $1, expected $2)"; fi; }
finish() {
  if ((fail_count > 0)); then
    printf '%d assertion(s) failed\n' "$fail_count" >&2
    exit 1
  fi
}

# run_cmd: run a command capturing stdout, stderr and exit status into OUT, ERR, RC.
run_cmd() {
  local errfile
  errfile="$(mktemp)"
  set +e
  OUT="$("$@" 2>"$errfile")"
  RC=$?
  set -e
  ERR="$(cat "$errfile")"
  rm -f "$errfile"
}
