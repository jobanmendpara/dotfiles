# Source from your shell rc:  source ~/dotfiles/shell/brewadd.sh
# brewadd/caskadd/masadd install, then record the program in the Brewfile with a one-line reason.
# brewrm/caskrm/masrm uninstall, then delete its Brewfile line. They refuse if the name is not listed.
: "${DOTFILES_DIR:=$HOME/dotfiles}"
_bf_add() { # kind name [extra]
  local why; printf 'Why keep %s? ' "$2"; read -r why
  printf '%s "%s"%s # %s\n' "$1" "$2" "${3:-}" "${why:-}" >> "$DOTFILES_DIR/homebrew/Brewfile"
  echo "Added to $DOTFILES_DIR/homebrew/Brewfile (commit it)."
}
brewadd()  { brew install "$1"          && _bf_add brew "$1"; }
caskadd()  { brew install --cask "$1"   && _bf_add cask "$1"; }
masadd()   { mas install "$1"           && _bf_add mas "${2:?usage: masadd <id> <name>}" ", id: $1"; }

# True if a Brewfile line starts with: <kind> "<name>" and then ends, or continues with space, comma or #.
_bf_has() { # kind name
  awk -v p="$1 \"$2\"" 'index($0,p)==1 { c=substr($0,length(p)+1,1); if (c==""||c==" "||c==","||c=="#") f=1 } END{exit !f}' "$DOTFILES_DIR/homebrew/Brewfile"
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
  if brew list --formula --versions "$1" >/dev/null 2>&1; then brew uninstall "$1" || return 1
  else echo "$1 is not installed; removing its Brewfile line only."; fi
  _bf_del brew "$1"
}
caskrm() { # <name>
  [ -n "${1:-}" ] || { echo "usage: caskrm <name>" >&2; return 1; }
  _bf_has cask "$1" || { echo "cask \"$1\" is not in the Brewfile; nothing removed." >&2; return 1; }
  if brew list --cask --versions "$1" >/dev/null 2>&1; then brew uninstall --cask "$1" || return 1
  else echo "$1 is not installed; removing its Brewfile line only."; fi
  _bf_del cask "$1"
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
