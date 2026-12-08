#!/usr/bin/env bash
# repos.txt: <path under ~/Developer><TAB><remote url>. Skips repos already cloned.
# If the folder exists without a .git (restore-secrets.sh puts a .env there), the repo is
# cloned into it in place; files that clash with tracked ones stop it, nothing is overwritten.
set -euo pipefail
cd "$(dirname "$0")"
DEV_DIR="${DEV_DIR:-$HOME/Developer}"
while IFS=$'\t' read -r path remote || [ -n "${path:-}" ]; do
  case "${path:-}" in ''|'#'*) continue ;; esac
  if [ -d "$DEV_DIR/$path/.git" ]; then echo "have   $path"; continue; fi
  if [ "$remote" = NONE ]; then echo "SKIP   $path (no remote recorded)"; continue; fi
  d="$DEV_DIR/$path"
  mkdir -p "$(dirname "$d")"
  if [ -d "$d" ] && [ -n "$(ls -A "$d")" ]; then
    if git -C "$d" init -q && git -C "$d" remote add origin "$remote" && git -C "$d" fetch -q origin \
       && git -C "$d" remote set-head origin -a >/dev/null \
       && br="$(git -C "$d" symbolic-ref --short refs/remotes/origin/HEAD)" && br="${br#origin/}" \
       && git -C "$d" checkout -q -B "$br" --track "origin/$br"; then
      echo "cloned $path (into the existing folder)"
    else
      rm -rf "$d/.git"; echo "FAILED $path (existing files in $d left untouched)"
    fi
    continue
  fi
  git clone "$remote" "$d" && echo "cloned $path" || echo "FAILED $path"
done < repos.txt
