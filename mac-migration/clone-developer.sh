#!/usr/bin/env bash
# repos.txt: <path under ~/Developer><TAB><remote url>. Skips repos already cloned.
set -euo pipefail
cd "$(dirname "$0")"
DEV_DIR="${DEV_DIR:-$HOME/Developer}"
while IFS=$'\t' read -r path remote || [ -n "${path:-}" ]; do
  case "${path:-}" in ''|'#'*) continue ;; esac
  if [ -d "$DEV_DIR/$path/.git" ]; then echo "have   $path"; continue; fi
  if [ "$remote" = NONE ]; then echo "SKIP   $path (no remote recorded)"; continue; fi
  mkdir -p "$(dirname "$DEV_DIR/$path")"
  git clone "$remote" "$DEV_DIR/$path" && echo "cloned $path" || echo "FAILED $path"
done < repos.txt
