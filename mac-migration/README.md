# Mac fresh-install kit

Follow `CHECKLIST.md` in order. Tick steps and add notes as you go, then hand it back for review before wiping (step 23).

## Scripts
| File | When | What |
|---|---|---|
| `backup.sh` | before wipe | Read-only audit. Writes `review/*.tsv`, every row `keep`. Changes nothing. |
| `approve.sh` | before wipe, once | Builds `homebrew/Brewfile`, `repos.txt`, `dotfiles.manifest`, `secrets.manifest` from your reviewed lists. Only rows marked `drop` are left out; blank or mistyped values are kept and warned about. Rows left out go in `dropped.txt`. Refuses to overwrite existing output unless `FORCE=1`. |
| `install.sh` | new Mac | Xcode CLT, Homebrew, `brew bundle` from `homebrew/Brewfile`, submodules, `stow` of each package in `dotfiles.manifest`, `macos.sh`. Re-runnable. `--check` is a dry run. Replaces the old `install.sh`. |
| `restore-secrets.sh` | new Mac | 1Password SSH agent config, GPG import, `.env` files, via `op`. Prints no secret values. |
| `clone-developer.sh` | new Mac | Clones every repo in `repos.txt` into `~/Developer`. |
| `macos.sh` | via install.sh | Dock/Finder/keyboard defaults. Edit to match `review/defaults.txt`. |
| `bin/dotfiles-drift` | monthly | Lists installed apps that aren't in the Brewfile. |
| `shell/brewadd.sh` | shell rc | `brewadd`, `caskadd`, `masadd <id> <name>`: install and record in the Brewfile. |

## Move into the dotfiles repo
`~/dotfiles` is a Stow repo, so each top-level folder is a package. `approve.sh` writes `out/homebrew/Brewfile`, so copying `out/*` into `~/dotfiles` updates `homebrew/Brewfile` in place. Copy the scripts next to it (this replaces the old `install.sh`; git history keeps it), then commit and push. `dotfiles.manifest` lists package names; entries that aren't folders are ignored. `homebrew` is not stowed (set `STOW_SKIP` to change that).

The nvim submodule needs SSH access to GitHub, so on a new Mac run `restore-secrets.sh` before `install.sh` if the submodule step fails, then re-run `install.sh`.

## Setting up a new Mac
1. Sign in to the App Store. Install 1Password and sign in.
2. `git clone <your dotfiles remote> ~/dotfiles && cd ~/dotfiles && ./install.sh`
3. `./restore-secrets.sh`, then `./clone-developer.sh`
4. Import the Raycast `.rayconfig` by hand.

## Adding a program later
`brewadd <name>` (or `caskadd`, `masadd`), then commit the Brewfile. Add `source ~/dotfiles/shell/brewadd.sh` and `~/dotfiles/bin` to your shell setup. Run `dotfiles-drift` now and then to catch anything installed without it.

## Not tested
Written and tested on Linux with stub `brew`/`xcode-select`. Not yet run against real Homebrew, `mas`, `defaults` or `op`, so do a dry run on the Mac (`backup.sh`, `approve.sh`, `install.sh --check`) before relying on it.
