# Mac fresh-install kit

Follow `CHECKLIST.md` in order. Tick steps and add notes as you go, then hand it back for review before wiping (step 23).

## Scripts
| File | When | What |
|---|---|---|
| `backup.sh` | before wipe | Read-only audit. Writes `review/*.tsv`, every row `keep`. Changes nothing. |
| `approve.sh` | before wipe, once | Builds `homebrew/Brewfile`, `repos.txt`, `dotfiles.manifest`, `secrets.manifest` from your reviewed lists. Only rows marked `drop` are left out; blank or mistyped values are kept and warned about. Rows left out go in `dropped.txt`. Refuses to overwrite existing output unless `FORCE=1`. |
| `install.sh` | new Mac | Xcode CLT, Homebrew, `brew bundle` from `homebrew/Brewfile`, submodules, `stow` of each package in `dotfiles.manifest`, `macos.sh`. Re-runnable. `--check` is a dry run. Replaces the old `install.sh`. |
| `restore-secrets.sh` | new Mac | 1Password SSH agent config, `.env` files, via `op`. Prints no secret values. |
| `clone-developer.sh` | new Mac | Clones every repo in `repos.txt` into `~/Developer`. |
| `macos.sh` | via install.sh | Dock/Finder/keyboard defaults. Edit to match `review/defaults.txt`. |
| `tools.txt` | via install.sh | Plain git checkouts (path under `$HOME`, URL, branch). Add a line to have one cloned on a new Mac. |
| `bin/dotfiles-drift` | monthly | Lists installed apps that aren't in the Brewfile. |
| `shell/brewadd.sh` | shell rc | `brewadd`, `caskadd`, `masadd <id> <name>`: install and record in the Brewfile. `brewrm`, `caskrm`, `masrm <id>`: uninstall and delete the line (refuse if not listed). The add helpers offer to record a third-party tap (asks first; a tap is trusted code) and refuse duplicates; the rm helpers offer to drop the tap line. |

## Move into the dotfiles repo
`~/dotfiles` is a Stow repo, so each top-level folder is a package. `approve.sh` writes `out/homebrew/Brewfile`, so copying `out/*` into `~/dotfiles` updates `homebrew/Brewfile` in place. Copy the scripts next to it (this replaces the old `install.sh`; git history keeps it), then commit and push. `dotfiles.manifest` lists package names; entries that aren't folders are ignored. `homebrew` is not stowed (set `STOW_SKIP` to change that).

The nvim submodule needs SSH access to GitHub. Cloning with `--recurse-submodules` over the 1Password agent (see below) fetches it up front.

## Setting up a new Mac
Order learned on the real restore (Dec 2026). The app and SSH agent come first because everything else needs your GitHub key.
1. Sign in to the App Store. Run `xcode-select --install`.
2. Download the 1Password app by hand and sign in. It is not in the Brewfile: Homebrew cannot adopt it (macOS protects the app, `chgrp: Operation not permitted`). Settings > Developer: turn on **Integrate with 1Password CLI** and **Use the SSH agent**.
3. Clone with the agent for that one command:
   `SSH_AUTH_SOCK="$HOME/Library/Group Containers/2BUA8C4S2C.com.1password/t/agent.sock" git clone --recurse-submodules git@github.com:jobanmendpara/dotfiles.git ~/dotfiles`
4. In the same terminal, before the first run: `sudo xcodebuild -license accept` (Xcode comes from the App Store; until you accept, every `brew` build fails) (`install.sh` now taps and trusts the Brewfile's taps itself; if Homebrew 7 still says `untrusted tap`, run `brew trust <tap>` by hand). If `brew` is not found, run `eval "$(/opt/homebrew/bin/brew shellenv)"`.
5. `cd ~/dotfiles && ./install.sh`. `--check` stops at "Homebrew: MISSING" on a blank Mac; that is normal. Re-run `install.sh` after any failure.
   `install.sh` also clones the git checkouts in `tools.txt` (today: the Zap zsh plugin manager into `~/.local/share/zap`, branch `release-v1`). **Never run Zap's own installer** (`zsh <(curl … zap … install.zsh)`) on this setup: without `--keep` it moves `~/.zshrc`, which is a Stow symlink into this repo, aside and writes a template over it. If that happened, `rm ~/.zshrc && cd ~/dotfiles && stow -R zsh` puts the link back. The first new tab after a restore downloads Zap's plugins (the `plug` lines in `zsh/.zshrc`), so it needs network and takes a moment.
6. In a new terminal tab: `op signin`, then `op whoami`, then `./restore-secrets.sh`, then `./clone-developer.sh` (it clones into the folder `restore-secrets.sh` already made for `.env`, and leaves `.env` alone).
   Docker Desktop: open it once; its CLI links land in `~/.docker/bin`, which `zsh/.zshrc` puts on the path.
   Node: myvgc needs Node `^24.11`. Install `node@24` (`brewadd node@24`), keep `/opt/homebrew/opt/node@24/bin(N)` above the Homebrew entry in the zsh `path=( … )`, then `corepack enable` for pnpm (Node 24 ships corepack; Node 26 does not). Run `corepack enable` again after a `brew upgrade node@24`.
7. Restore the myvgc database from the 1Password Document `myvgc-db-dump` (see the myvgc README, Backing up and restoring).
8. Import the Raycast `.rayconfig` by hand (its password is in 1Password).

## Adding a program later
`brewadd <name>` (or `caskadd`, `masadd`), then commit the Brewfile. To drop one: `brewrm <name>` (or `caskrm`, `masrm <id>`), then commit. Add `source ~/dotfiles/shell/brewadd.sh` and `~/dotfiles/bin` to your shell setup. Run `dotfiles-drift` now and then to catch anything installed without it.

## Not tested
Written and tested on Linux with stub `brew`/`xcode-select`. Not yet run against real Homebrew, `mas`, `defaults` or `op`, so do a dry run on the Mac (`backup.sh`, `approve.sh`, `install.sh --check`) before relying on it.
