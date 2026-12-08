# ============================================================================
# PERFORMANCE OPTIONS
# ============================================================================
# Uncomment for profiling
# zmodload zsh/zprof

# ============================================================================
# PLUGIN MANAGER
# ============================================================================
export ZPLUG_HOME="$HOME/.zplug"  # plugin downloads; survives brew upgrades
source /opt/homebrew/opt/zplug/init.zsh

# ============================================================================
# PLUGINS
# ============================================================================
zplug "zsh-users/zsh-autosuggestions"
zplug "zap-zsh/supercharge"
zplug "zap-zsh/zap-prompt"
zplug "zsh-users/zsh-completions"
zplug "Aloxaf/fzf-tab"
zplug "jeffreytse/zsh-vi-mode"
zplug "zdharma-continuum/fast-syntax-highlighting", defer:2

zplug check || zplug install
zplug load

# ============================================================================
# ZSH OPTIONS
# ============================================================================
# History
HISTFILE="$HOME/.zsh_history"
HISTSIZE=50000
SAVEHIST=50000
setopt HIST_IGNORE_ALL_DUPS
setopt HIST_SAVE_NO_DUPS
setopt HIST_REDUCE_BLANKS
setopt INC_APPEND_HISTORY
setopt SHARE_HISTORY

# Directory navigation
setopt AUTO_CD
setopt AUTO_PUSHD
setopt PUSHD_IGNORE_DUPS
setopt PUSHD_SILENT

# General
setopt CORRECT
setopt INTERACTIVE_COMMENTS
setopt NO_BEEP

# ============================================================================
# COMPLETION
# ============================================================================
autoload -Uz compinit
compinit -C # -C skips security check for faster startup


# ============================================================================
# PATH & ENVIRONMENT
# ============================================================================
typeset -U path
path=(
  /opt/homebrew/opt/node@24/bin(N)
  /opt/homebrew/{bin,sbin}(N)  # (N) = NULL_GLOB, ignore if doesn't exist
  $HOME/.docker/bin(N)
  $HOME/dotfiles/bin(N)  # dotfiles-drift
  /Applications/nvim/bin(N)
  $HOME/.bun/bin(N)
  $path
)
export PATH

export EDITOR=nvim
export VISUAL=$EDITOR

# ============================================================================
# CUSTOM CONFIGURATION
# ============================================================================
[ -f ~/.config/zsh/alias.sh ] && source ~/.config/zsh/alias.sh
[ -f ~/.config/zsh/utils.sh ] && source ~/.config/zsh/utils.sh
# brewadd/caskadd/masadd and brewrm/caskrm/masrm (record installs in homebrew/Brewfile)
[ -f ~/dotfiles/shell/brewadd.sh ] && source ~/dotfiles/shell/brewadd.sh

# ============================================================================
# LAZY-LOADED TOOLS
# ============================================================================

# Node Version Manager
export NVM_DIR="$HOME/.nvm"
nvm() {
  unset -f nvm
  [ -s "$NVM_DIR/nvm.sh" ] && . "$NVM_DIR/nvm.sh" --no-use
  nvm "$@"
}
[ -s "$NVM_DIR/bash_completion" ] && . "$NVM_DIR/bash_completion"

# Zoxide
alias z='__zoxide_z'
__zoxide_z() {
  unalias z
  eval "$(command zoxide init zsh)"


  __zoxide_z "$@"
}

# Bun completions
export BUN_INSTALL="$HOME/.bun"
[ -s "$HOME/.bun/_bun" ] && source "$HOME/.bun/_bun"

# ============================================================================
# VI MODE CONFIGURATION
# ============================================================================
ZVM_VI_INSERT_ESCAPE_BINDKEY=jk
ZVM_VI_SURROUND_BINDKEY=s-prefix

