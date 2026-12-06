#!/usr/bin/env bash
# Steps 11-12: turn the reviewed lists into the real lists. Default is KEEP:
# only a row whose first column is exactly "drop" is left out. Empty or
# unrecognised values are kept and reported. One-time: refuses to overwrite
# existing output (your hand-edited lists) unless FORCE=1.
set -euo pipefail
IN="${IN:-review}"; OUT="${OUT:-out}"
mkdir -p "$OUT/homebrew"
for f in homebrew/Brewfile repos.txt dotfiles.manifest secrets.manifest dropped.txt; do
  if [ -e "$OUT/$f" ] && [ "${FORCE:-0}" != 1 ]; then
    echo "Refusing to overwrite $OUT/$f (set FORCE=1 if you really mean it)" >&2; exit 1
  fi
done
: > "$OUT/homebrew/Brewfile"; : > "$OUT/repos.txt"; : > "$OUT/dotfiles.manifest"
: > "$OUT/secrets.manifest"; : > "$OUT/dropped.txt"

# $1 = awk body run on each data row; defines d (decision) via the prelude.
run() { # file category awk-action
  [ -f "$IN/$1" ] || { echo "WARN: $IN/$1 missing, skipped" >&2; return 0; }
  awk -F'\t' -v cat="$2" -v out="$OUT" -v file="$1" '
    function decision(raw,   d) { d=tolower(raw); gsub(/[ \r]/,"",d)
      if (d=="drop") return "drop"
      if (d!="keep") printf "WARN: %s line %d: decision \"%s\" not recognised, keeping\n", file, NR, raw > "/dev/stderr"
      return "keep" }
    NR>1 && NF { dec=decision($1)
      if (dec=="drop") { print cat "\t" $0 >> (out "/dropped.txt"); next }
      '"$3"' }' "$IN/$1"
}

run brew.tsv brew '
  if($2=="tap") printf "tap \"%s\"\n",$4 >> (out "/.tap")
  if($2=="formula" && $3=="leaf") printf "brew \"%s\" # %s\n",$4,$5 >> (out "/.brew")
  if($2=="cask") printf "cask \"%s\" # %s\n",$4,$5 >> (out "/.cask")'
touch "$OUT/.tap" "$OUT/.brew" "$OUT/.cask"
cat "$OUT/.tap" "$OUT/.brew" "$OUT/.cask" > "$OUT/homebrew/Brewfile"; rm -f "$OUT/.tap" "$OUT/.brew" "$OUT/.cask"
run appstore.tsv mas  'n=$3; gsub(/"/,"\\\"",n); printf "mas \"%s\", id: %s\n",n,$2 >> (out "/homebrew/Brewfile")'
run repos.tsv repo    'print $2 "\t" $3 >> (out "/repos.txt")'
run dotfiles.tsv dotfile 'print $2 >> (out "/dotfiles.manifest")'
run secrets.tsv secret 'print $2 "\t" $3 >> (out "/secrets.manifest")'
if [ -f "$IN/brew.tsv" ]; then
  deps=$(awk -F'\t' 'NR>1 && $2=="formula" && $3!="leaf"' "$IN/brew.tsv" | wc -l | tr -d ' ')
  echo "note: $deps dependency formulae are not listed in the Brewfile (brew installs them as needed)"
fi

echo "Wrote $OUT/{homebrew/Brewfile,repos.txt,dotfiles.manifest,secrets.manifest}"
echo "Read $OUT/dropped.txt ($(wc -l < "$OUT/dropped.txt" | tr -d ' ') rows left behind) and re-add anything by mistake."
echo "Then copy $OUT/* into ~/dotfiles (it merges homebrew/Brewfile in place) and commit; from then on you edit them by hand."
