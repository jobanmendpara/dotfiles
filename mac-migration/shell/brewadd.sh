# Source from your shell rc:  source ~/dotfiles/shell/brewadd.sh
# Installs, then records the program in the Brewfile with a one-line reason.
: "${DOTFILES_DIR:=$HOME/dotfiles}"
_bf_add() { # kind name [extra]
  local why; printf 'Why keep %s? ' "$2"; read -r why
  printf '%s "%s"%s # %s\n' "$1" "$2" "${3:-}" "${why:-}" >> "$DOTFILES_DIR/homebrew/Brewfile"
  echo "Added to $DOTFILES_DIR/homebrew/Brewfile (commit it)."
}
brewadd()  { brew install "$1"          && _bf_add brew "$1"; }
caskadd()  { brew install --cask "$1"   && _bf_add cask "$1"; }
masadd()   { mas install "$1"           && _bf_add mas "${2:?usage: masadd <id> <name>}" ", id: $1"; }
