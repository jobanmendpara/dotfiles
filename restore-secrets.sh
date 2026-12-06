#!/usr/bin/env bash
# Needs the 1Password desktop app signed in with "Integrate with 1Password CLI"
# on, and `op` installed (cask "1password-cli"). Prints no secret values.
# secrets.manifest: <path under ~/Developer><TAB><1Password document title>
set -euo pipefail
cd "$(dirname "$0")"
DEV_DIR="${DEV_DIR:-$HOME/Developer}"
GPG_ITEMS="${GPG_ITEMS:-gpg-secret-keys.asc gpg-ownertrust.txt}"   # titles used in step 16
command -v op >/dev/null || { echo "op not installed" >&2; exit 1; }
op whoami >/dev/null 2>&1 || { echo "op is not signed in; open 1Password and enable CLI integration" >&2; exit 1; }

echo "==> SSH agent"
mkdir -p ~/.ssh && chmod 700 ~/.ssh
if ! grep -q 'agent.sock' ~/.ssh/config 2>/dev/null; then
  cat >> ~/.ssh/config <<'CFG'
Host *
  IdentityAgent "~/Library/Group Containers/2BUA8C4S2C.com.1password/t/agent.sock"
CFG
fi
chmod 600 ~/.ssh/config
echo "  Turn on Settings > Developer > Use the SSH agent in 1Password if you haven't."

echo "==> GPG"
read -r key trust <<<"$GPG_ITEMS"
op document get "$key" | gpg --batch --import
op document get "$trust" | gpg --import-ownertrust

echo "==> .env and other secret files"
while IFS=$'\t' read -r path item || [ -n "${path:-}" ]; do
  case "${path:-}" in ''|'#'*) continue ;; esac
  mkdir -p "$(dirname "$DEV_DIR/$path")"
  op document get "$item" --out-file "$DEV_DIR/$path" --force >/dev/null
  chmod 600 "$DEV_DIR/$path"; echo "  restored $path"
done < secrets.manifest
