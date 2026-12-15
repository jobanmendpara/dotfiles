#!/usr/bin/env bash
# Run from ~/dotfiles on a fresh Mac. Idempotent. Names no programs: everything
# comes from homebrew/Brewfile and the chezmoi source in home/.
#   ./install.sh          install everything
#   ./install.sh --check  dry run: show what is missing, change nothing
set -euo pipefail
cd "$(dirname "$0")"
CHECK=0; [ "${1:-}" = "--check" ] && CHECK=1
FAILED=""
say() { printf '==> %s\n' "$*"; }

if ! xcode-select -p >/dev/null 2>&1; then
  if [ $CHECK = 1 ]; then say "Xcode CLT: MISSING"; else
    say "Installing Xcode Command Line Tools; re-run this script when it finishes"
    xcode-select --install; exit 0; fi
fi

if ! command -v brew >/dev/null 2>&1; then
  for b in /opt/homebrew/bin/brew /usr/local/bin/brew; do [ -x "$b" ] && eval "$("$b" shellenv)" && break; done
fi
if ! command -v brew >/dev/null 2>&1; then
  [ $CHECK = 1 ] && { say "Homebrew: MISSING"; exit 1; }
  say "Installing Homebrew"
  /bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"
  eval "$(/opt/homebrew/bin/brew shellenv)"
fi

# Homebrew 7 refuses casks and formulae from taps it has not been told to trust.
# Tap and trust each tap the Brewfile lists (you approved them by listing them).
# Not fatal: a failure only prints a line, and brew bundle then names the problem.
if [ $CHECK = 0 ] && brew trust --help >/dev/null 2>&1; then
  say "trust the Brewfile's taps"
  awk -F'"' '/^tap "/ {print $2}' homebrew/Brewfile | while read -r t; do
    brew tap "$t" >/dev/null 2>&1 || true
    brew trust "$t" >/dev/null 2>&1 && echo "  trusted $t" || echo "  could not trust $t (run: brew trust $t)"
  done
fi

if [ $CHECK = 1 ]; then
  say "brew bundle check"; brew bundle check --no-upgrade --file=homebrew/Brewfile --verbose || true
else
  say "brew bundle"; brew bundle --file=homebrew/Brewfile
fi

# Dotfiles: chezmoi renders home/ (the source root, see .chezmoiroot) into $HOME. It also
# clones nvim and the Zap plugin manager (home/.chezmoiexternal.toml). nvim needs SSH access
# to GitHub only if you change its url, so restore-secrets.sh is not required first.
say "chezmoi"
command -v chezmoi >/dev/null || { echo "chezmoi not installed (add it to homebrew/Brewfile)" >&2; exit 1; }
mkdir -p "$HOME/.config/chezmoi"
if [ ! -f "$HOME/.config/chezmoi/chezmoi.toml" ]; then
  printf 'sourceDir = "%s"\n' "$PWD" > "$HOME/.config/chezmoi/chezmoi.toml"
fi
if [ $CHECK = 1 ]; then chezmoi status || true
elif chezmoi apply; then echo "  applied"
else echo "  FAILED: chezmoi apply (a file in the way? see: chezmoi diff)"; FAILED="$FAILED chezmoi"; fi

if [ $CHECK = 0 ] && [ -f macos.sh ]; then say "macOS defaults"; bash macos.sh; fi
if [ -n "$FAILED" ]; then say "Finished with failures:$FAILED"; exit 1; fi
say "Done. Next: ./restore-secrets.sh, then ./clone-developer.sh"
