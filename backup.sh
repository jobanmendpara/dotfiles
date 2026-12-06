#!/usr/bin/env bash
# Steps 2-6: read-only audit. Changes nothing. Writes review lists to ./review,
# every row pre-filled "keep". Edit the first column to "drop" to leave an item behind.
set -euo pipefail

DEV_DIR="${DEV_DIR:-$HOME/Developer}"
DOTFILES_DIR="${DOTFILES_DIR:-$HOME/dotfiles}"
OUT="${OUT:-review}"
mkdir -p "$OUT"
have() { command -v "$1" >/dev/null 2>&1; }
note() { printf '%s\n' "$*" >&2; }

# ---- repos.tsv: every git repo under ~/Developer --------------------------
audit_repos() {
  local f="$OUT/repos.tsv" g r rel remote branch dirty unpushed stashes last size
  printf 'decision\tpath\tremote\tbranch\tdirty\tunpushed\tstashes\tlast_commit\tsize\n' > "$f"
  [ -d "$DEV_DIR" ] || { note "WARN: $DEV_DIR not found"; return; }
  find "$DEV_DIR" -maxdepth 4 \( -name node_modules -prune \) -o \( -name .git -prune -print0 \) |
  while IFS= read -r -d '' g; do
    r=$(dirname "$g"); rel=${r#"$DEV_DIR"/}
    remote=$(git -C "$r" remote get-url origin 2>/dev/null || true); remote=${remote:-NONE}
    if git -C "$r" rev-parse --verify -q HEAD >/dev/null 2>&1; then branch=$(git -C "$r" rev-parse --abbrev-ref HEAD); else branch='(no commits)'; fi
    dirty=$(git -C "$r" status --porcelain 2>/dev/null | wc -l | tr -d ' ')
    unpushed=$(git -C "$r" log --branches --not --remotes --oneline 2>/dev/null | wc -l | tr -d ' ')
    stashes=$(git -C "$r" stash list 2>/dev/null | wc -l | tr -d ' ')
    last=$(git -C "$r" log -1 --format=%cs 2>/dev/null || true); last=${last:--}
    size=$(du -sh "$r" 2>/dev/null | cut -f1)
    printf 'keep\t%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n' "$rel" "$remote" "$branch" "$dirty" "$unpushed" "$stashes" "$last" "$size"
    if [ "$remote" = NONE ]; then note "WARN: $rel has no remote: push it somewhere before the wipe"; fi
    if [ "$unpushed" != 0 ]; then note "WARN: $rel has $unpushed unpushed commit(s)"; fi
    if [ "$dirty" != 0 ]; then note "WARN: $rel has $dirty uncommitted change(s)"; fi
    if [ "$branch" = "(no commits)" ]; then note "WARN: $rel has no commits yet"; fi
    if [ "$stashes" != 0 ]; then note "WARN: $rel has $stashes stash(es)"; fi
  done >> "$f"
}

# ---- secrets.tsv: untracked/ignored files that look like secrets ----------
# Lists names only; never reads or prints file contents.
audit_secrets() {
  local f="$OUT/secrets.tsv" g r rel
  printf 'decision\tpath\t1password_item\n' > "$f"
  [ -d "$DEV_DIR" ] || return 0
  find "$DEV_DIR" -maxdepth 4 \( -name node_modules -prune \) -o \( -name .git -prune -print0 \) |
  while IFS= read -r -d '' g; do
    r=$(dirname "$g"); rel=${r#"$DEV_DIR"/}
    { git -C "$r" ls-files --others --exclude-standard
      git -C "$r" ls-files --others --ignored --exclude-standard; } 2>/dev/null |
      grep -v node_modules |
      grep -E '(^|/)(\.env[^/]*|[^/]*\.(pem|key|p12|pfx|keystore)|credentials[^/]*\.json|[^/]*\.(sqlite3?|db))$' |
      grep -Ev '\.(example|sample|template)$' | sort -u |
      while IFS= read -r p; do printf 'keep\t%s/%s\t%s/%s\n' "$rel" "$p" "$rel" "$p"; done || true
  done >> "$f"
}

# ---- dotfiles.tsv ---------------------------------------------------------
audit_dotfiles() {
  local f="$OUT/dotfiles.tsv" e t
  printf 'decision\tpath\ttype\n' > "$f"
  [ -d "$DOTFILES_DIR" ] || { note "WARN: $DOTFILES_DIR not found"; return; }
  for e in "$DOTFILES_DIR"/* "$DOTFILES_DIR"/.[!.]*; do
    [ -e "$e" ] || [ -L "$e" ] || continue
    case "$(basename "$e")" in .git|.DS_Store|mac-migration) continue ;; esac
    if [ -L "$e" ]; then t=symlink; elif [ -d "$e" ]; then t=package; else t=file; fi
    printf 'keep\t%s\t%s\n' "$(basename "$e")" "$t" >> "$f"
  done
  if [ -d "$DOTFILES_DIR/.git" ]; then
    git -C "$DOTFILES_DIR" remote get-url origin >/dev/null 2>&1 || note "WARN: dotfiles repo has no remote"
    [ -z "$(git -C "$DOTFILES_DIR" status --porcelain)" ] || note "WARN: dotfiles repo has uncommitted changes"
    [ -z "$(git -C "$DOTFILES_DIR" log --branches --not --remotes --oneline)" ] || note "WARN: dotfiles repo has unpushed commits"
    git -C "$DOTFILES_DIR" submodule status >/dev/null 2>&1 || note "WARN: 'git submodule status' fails in dotfiles (gitlink without a .gitmodules entry?): fix before the wipe"
    git -C "$DOTFILES_DIR" submodule foreach --quiet 'if [ -n "$(git status --porcelain)" ] || [ -n "$(git log --branches --not --remotes --oneline)" ]; then echo "WARN: submodule $sm_path has uncommitted or unpushed work" >&2; fi' 2>&1 || true
  else
    note "WARN: $DOTFILES_DIR is not a git repo"
  fi
}

# ---- brew.tsv + raw Brewfile ----------------------------------------------
audit_brew() {
  local f="$OUT/brew.tsv" tmp n kind d
  printf 'decision\ttype\tkind\tname\tdescription\n' > "$f"
  have brew || { note "WARN: brew not found, skipping"; return; }
  brew bundle dump --force --file="$OUT/Brewfile.raw" >/dev/null 2>&1 || note "WARN: brew bundle dump failed"
  tmp=$(mktemp); trap 'rm -f "$tmp" "$tmp.leaves"' RETURN
  brew leaves > "$tmp.leaves"
  { brew desc $(brew list --formula -1) ; brew desc --cask $(brew list --cask -1); } > "$tmp" 2>/dev/null || true
  desc() { awk -F': ' -v n="$1" '$1==n { sub(/^[^:]*: /,""); print; exit }' "$tmp"; }
  brew tap | while IFS= read -r n; do printf 'keep\ttap\t-\t%s\t-\n' "$n"; done >> "$f"
  brew list --formula -1 | while IFS= read -r n; do
    if grep -Fxq "$n" "$tmp.leaves"; then kind=leaf; else kind=dep; fi
    d=$(desc "$n"); printf 'keep\tformula\t%s\t%s\t%s\n' "$kind" "$n" "${d:--}"
  done >> "$f"
  brew list --cask -1 | while IFS= read -r n; do
    d=$(desc "$n"); printf 'keep\tcask\t-\t%s\t%s\n' "$n" "${d:--}"
  done >> "$f"
}

# ---- appstore.tsv ---------------------------------------------------------
audit_mas() {
  local f="$OUT/appstore.tsv"
  printf 'decision\tid\tname\n' > "$f"
  have mas || { note "WARN: mas not found (brew install mas), skipping App Store apps"; return; }
  mas list | sed -E 's/^ *([0-9]+) +(.*[^ ]) +\([^)]*\) *$/keep\t\1\t\2/' >> "$f"
}

# ---- defaults.txt: current values, for you to copy into macos.sh ----------
audit_defaults() {
  local f="$OUT/defaults.txt" pair dom key
  : > "$f"
  have defaults || { note "WARN: defaults not found (not macOS?), skipping"; return; }
  for pair in com.apple.dock:autohide com.apple.dock:tilesize com.apple.dock:orientation \
              com.apple.dock:show-recents com.apple.dock:mru-spaces \
              com.apple.finder:ShowPathbar com.apple.finder:ShowStatusBar com.apple.finder:FXPreferredViewStyle \
              NSGlobalDomain:AppleShowAllExtensions NSGlobalDomain:KeyRepeat NSGlobalDomain:InitialKeyRepeat \
              NSGlobalDomain:ApplePressAndHoldEnabled com.apple.AppleMultitouchTrackpad:Clicking; do
    dom=${pair%%:*}; key=${pair#*:}
    if defaults read "$dom" "$key" >/dev/null 2>&1; then
      printf '%s %s = %s (%s)\n' "$dom" "$key" "$(defaults read "$dom" "$key")" "$(defaults read-type "$dom" "$key" | sed 's/^Type is //')" >> "$f"
    fi
  done
}

audit_repos; audit_secrets; audit_dotfiles; audit_brew; audit_mas; audit_defaults

cat <<MSG
Done. Review lists are in $OUT/ (every row is "keep"):
  repos.tsv  secrets.tsv  dotfiles.tsv  brew.tsv  appstore.tsv   (+ defaults.txt, Brewfile.raw)
Next: edit the first column to "drop" where wanted, then run ./approve.sh.
Not automated: export Raycast (Settings > Advanced > Export) and save the .rayconfig.
MSG
