#!/usr/bin/env bash
# Run from ~/dotfiles on a fresh Mac. Idempotent. Names no programs: everything
# comes from homebrew/Brewfile and dotfiles.manifest (one stow package per line).
#   ./install.sh          install everything
#   ./install.sh --check  dry run: show what is missing, change nothing
set -euo pipefail
cd "$(dirname "$0")"
CHECK=0; [ "${1:-}" = "--check" ] && CHECK=1
FAILED=""
STOW_SKIP="${STOW_SKIP:-homebrew}"    # packages that are not stowed (the Brewfile lives here)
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

# Submodules named in .gitmodules (e.g. nvim). Needs your SSH key, so on a fresh
# Mac run restore-secrets.sh (1Password SSH agent) first, or use an https url.
if [ -f .gitmodules ]; then
  say "submodules"
  git config -f .gitmodules --get-regexp '\.path$' | awk '{print $2}' | while read -r p; do
    if [ $CHECK = 1 ]; then [ -e "$p/.git" ] || echo "  not initialised: $p"
    else git submodule update --init -- "$p" || echo "  FAILED: $p (SSH access?)"; fi
  done
fi

# Plain git checkouts listed in tools.txt: <path under $HOME><TAB><git url><TAB><branch, optional>.
# For things that install by cloning (a zsh plugin manager, say), so no program is named here.
if [ -f tools.txt ]; then
  say "git tools (tools.txt)"
  while IFS=$'\t' read -r tpath turl tbranch || [ -n "${tpath:-}" ]; do
    case "${tpath:-}" in ''|'#'*) continue ;; esac
    dest="$HOME/$tpath"
    if [ -d "$dest/.git" ]; then echo "  have    $tpath"; continue; fi
    if [ $CHECK = 1 ]; then echo "  MISSING $tpath"; continue; fi
    mkdir -p "$(dirname "$dest")"
    if git clone -q ${tbranch:+-b "$tbranch"} "$turl" "$dest"; then echo "  cloned  $tpath"
    else echo "  FAILED  $tpath"; FAILED="$FAILED $tpath"; fi
  done < tools.txt
fi

say "stow packages"
command -v stow >/dev/null || { echo "stow not installed (add it to homebrew/Brewfile)" >&2; exit 1; }
while IFS= read -r pkg || [ -n "$pkg" ]; do
  case "$pkg" in ''|'#'*) continue ;; esac
  [ -d "$pkg" ] || continue                       # files listed in the manifest are not packages
  case " $STOW_SKIP " in *" $pkg "*) continue ;; esac
  if [ $CHECK = 1 ]; then
    stow -n -v -d . -t "$HOME" --restow "$pkg" 2>&1 | grep -Ei 'conflict|existing target|ERROR' || true
  elif stow -v -d . -t "$HOME" --restow "$pkg"; then echo "  stowed $pkg"
  else echo "  FAILED: $pkg (move the conflicting file aside, then re-run)"; FAILED="$FAILED $pkg"; fi
done < dotfiles.manifest

if [ $CHECK = 0 ] && [ -f macos.sh ]; then say "macOS defaults"; bash macos.sh; fi
if [ -n "$FAILED" ]; then say "Finished with failures:$FAILED"; exit 1; fi
say "Done. Next: ./restore-secrets.sh, then ./clone-developer.sh"
