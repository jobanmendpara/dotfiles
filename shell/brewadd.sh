# Source from your shell rc:  source ~/dotfiles/shell/brewadd.sh
# brewadd/caskadd/masadd install, then record the program in the Brewfile with a one-line reason.
# If it comes from a third-party tap they offer to record the tap too (asks first: a tap is trusted code).
# brewrm/caskrm/masrm uninstall, then delete its Brewfile line. They refuse if the name is not listed,
# and offer to drop the program's tap line too.
: "${DOTFILES_DIR:=$HOME/dotfiles}"
# The tap a formula or cask comes from. Empty for official ones, or if it cannot be found.
_bf_tap_of() { # kind name
  local kind="$1" name="$2" tap="" flag="--formula"
  case "$name" in */*/*) tap="${name%/*}" ;; esac
  if [ -z "$tap" ] && command -v python3 >/dev/null 2>&1; then
    [ "$kind" = cask ] && flag="--cask"
    tap="$(brew info --json=v2 "$flag" "$name" 2>/dev/null | python3 -c 'import sys, json
try:
    d = json.load(sys.stdin)
    items = d.get("casks") or d.get("formulae") or []
    print(items[0].get("tap", "") if items else "")
except Exception:
    print("")' 2>/dev/null)"
  fi
  case "$tap" in ""|homebrew/*) tap="" ;; esac
  printf '%s' "$tap"
}
_bf_tap_add() { # tap : insert after the last tap line, or at the top if there are none
  local bf="$DOTFILES_DIR/homebrew/Brewfile" tmp; tmp="$(mktemp)" || return 1
  awk -v line="tap \"$1\"" '{a[NR]=$0; if ($0 ~ /^tap "/) last=NR}
    END{ if (!last) print line; for (i=1;i<=NR;i++) { print a[i]; if (i==last) print line } }' "$bf" > "$tmp" \
    && cat "$tmp" > "$bf"; rm -f "$tmp"
  echo "Added tap \"$1\" to $bf (commit it)."
}
_bf_add() { # kind name [extra]
  local kind="$1" name="$2" extra="${3:-}" tap ans why
  if _bf_has "$kind" "$name" || _bf_has "$kind" "${name##*/}"; then
    echo "$name is already in the Brewfile; not adding a duplicate."; return 0
  fi
  if [ "$kind" != mas ]; then
    tap="$(_bf_tap_of "$kind" "$name")"
    if [ -n "$tap" ]; then
      if _bf_has tap "$tap"; then name="${name##*/}"
      else
        printf 'This comes from tap %s. Add it to the Brewfile so a restore taps and trusts it? [y/N] ' "$tap"; read -r ans
        case "$ans" in
          y|Y|yes|YES) _bf_tap_add "$tap"; name="${name##*/}" ;;
          *) echo "Tap not recorded: a restore cannot install $name without it." ;;
        esac
      fi
    fi
  fi
  printf 'Why keep %s? ' "$name"; read -r why
  printf '%s "%s"%s # %s\n' "$kind" "$name" "$extra" "${why:-}" >> "$DOTFILES_DIR/homebrew/Brewfile"
  echo "Added to $DOTFILES_DIR/homebrew/Brewfile (commit it)."
}
brewadd()  { brew install "$1"          && _bf_add brew "$1"; }
caskadd()  { brew install --cask "$1"   && _bf_add cask "$1"; }
masadd()   { mas install "$1"           && _bf_add mas "${2:?usage: masadd <id> <name>}" ", id: $1"; }

# True if a Brewfile line starts with: <kind> "<name>" and then ends, or continues with space, comma or #.
_bf_has() { # kind name
  awk -v p="$1 \"$2\"" 'index($0,p)==1 { c=substr($0,length(p)+1,1); if (c==""||c==" "||c==","||c=="#") f=1 } END{exit !f}' "$DOTFILES_DIR/homebrew/Brewfile"
}
_bf_tap_ask_rm() { # tap
  [ -n "${1:-}" ] && _bf_has tap "$1" || return 0
  local ans
  printf 'Tap %s is in the Brewfile. Remove its tap line too? Say no if another entry uses it. [y/N] ' "$1"; read -r ans
  case "$ans" in y|Y|yes|YES) _bf_del tap "$1" ;; esac
}
_bf_del() { # kind name
  local bf="$DOTFILES_DIR/homebrew/Brewfile" tmp; tmp="$(mktemp)" || return 1
  awk -v p="$1 \"$2\"" 'index($0,p)==1 { c=substr($0,length(p)+1,1); if (c==""||c==" "||c==","||c=="#") next } {print}' "$bf" > "$tmp" \
    && cat "$tmp" > "$bf"; rm -f "$tmp"
  echo "Removed $1 \"$2\" from $bf (commit it)."
}
brewrm() { # <name>
  [ -n "${1:-}" ] || { echo "usage: brewrm <name>" >&2; return 1; }
  _bf_has brew "$1" || { echo "brew \"$1\" is not in the Brewfile; nothing removed." >&2; return 1; }
  local tap; tap="$(_bf_tap_of brew "$1")"
  if brew list --formula --versions "$1" >/dev/null 2>&1; then brew uninstall "$1" || return 1
  else echo "$1 is not installed; removing its Brewfile line only."; fi
  _bf_del brew "$1"
  _bf_tap_ask_rm "$tap"
}
caskrm() { # <name>
  [ -n "${1:-}" ] || { echo "usage: caskrm <name>" >&2; return 1; }
  _bf_has cask "$1" || { echo "cask \"$1\" is not in the Brewfile; nothing removed." >&2; return 1; }
  local tap; tap="$(_bf_tap_of cask "$1")"
  if brew list --cask --versions "$1" >/dev/null 2>&1; then brew uninstall --cask "$1" || return 1
  else echo "$1 is not installed; removing its Brewfile line only."; fi
  _bf_del cask "$1"
  _bf_tap_ask_rm "$tap"
}
masrm() { # <id>  (the App Store id, as in the Brewfile's  id: <id>)
  local id="${1:-}" name
  [ -n "$id" ] || { echo "usage: masrm <id>" >&2; return 1; }
  name="$(awk -v id="$id" '/^mas "/ && $0 ~ ("id: " id "([^0-9]|$)") { sub(/^mas "/,""); sub(/",.*/,""); print; exit }' "$DOTFILES_DIR/homebrew/Brewfile")"
  [ -n "$name" ] || { echo "no mas entry with id $id in the Brewfile; nothing removed." >&2; return 1; }
  if mas list | awk -v i="$id" '$1==i{f=1} END{exit !f}'; then
    mas uninstall "$id" || { echo "mas uninstall failed; try: sudo mas uninstall $id" >&2; return 1; }
  else echo "$name is not installed; removing its Brewfile line only."; fi
  _bf_del mas "$name"
}
tapadd() {
  local tap="${1:-}" url="${2:-}" ans
  [ -n "$tap" ] || { echo "usage: tapadd <user/repo> [url]" >&2; return 1; }
  case "$tap" in */*) ;; *) echo "A tap name looks like user/repo." >&2; return 1 ;; esac
  if _bf_has tap "$tap"; then echo "tap \"$tap\" is already in the Brewfile; nothing added."; return 0; fi
  printf 'Tap %s%s and trust it? It can run code on this Mac. [y/N] ' "$tap" "${url:+ ($url)}"; read -r ans
  case "$ans" in y|Y|yes|YES) ;; *) echo "Cancelled."; return 1 ;; esac
  brew tap "$tap" ${url:+"$url"} || return 1
  if brew trust --help >/dev/null 2>&1; then brew trust "$tap" || echo "Could not trust $tap; run: brew trust $tap"; fi
  _bf_tap_add "$tap" "$url"
}
taprm() {
  local tap="${1:-}"
  [ -n "$tap" ] || { echo "usage: taprm <user/repo>" >&2; return 1; }
  _bf_has tap "$tap" || { echo "tap \"$tap\" is not in the Brewfile; nothing removed." >&2; return 1; }
  if brew tap | grep -qx "$tap"; then
    brew untap "$tap" || { echo "brew untap failed (packages from it still installed?); Brewfile left alone." >&2; return 1; }
  else echo "$tap is not tapped; removing its Brewfile line only."; fi
  _bf_del tap "$tap"
  echo "Check the Brewfile for brew/cask lines that came from $tap."
}
