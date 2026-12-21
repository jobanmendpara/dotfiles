# dotfiles

My shell, editor and app config for two machines, managed with [chezmoi](https://www.chezmoi.io/):

- **M1 MacBook Pro**: everything, including Homebrew apps, macOS defaults, AeroSpace, Karabiner and Raycast.
- **Ubuntu VPS**: the same zsh, git, yazi, lazygit and nvim setup, with CLI tools installed by mise.

The repo also holds the scripts used to wipe and restore the Mac (last done December 2026).

**Contents**
1. [How the repo is laid out](#how-the-repo-is-laid-out)
2. [Day-to-day use](#day-to-day-use)
3. [Installing and removing programs on the Mac](#installing-and-removing-programs-on-the-mac)
4. [Setting up a new Mac](#setting-up-a-new-mac)
5. [Setting up the VPS](#setting-up-the-vps)
6. [Wiping and restoring the Mac](#wiping-and-restoring-the-mac)
7. [Script reference](#script-reference)
8. [Troubleshooting](#troubleshooting)

---

## How the repo is laid out

`.chezmoiroot` points chezmoi at `home/`, so only `home/` is rendered into `$HOME`. Everything else (scripts, the Brewfile, this README) stays in the repo and never lands in your home folder.

```
home/                      chezmoi source: becomes ~ on every machine
  dot_zshrc.tmpl           -> ~/.zshrc
  dot_gitconfig.tmpl       -> ~/.gitconfig
  dot_aerospace.toml       -> ~/.aerospace.toml (Mac only)
  dot_local/bin/           -> ~/.local/bin (trash-any)
  private_dot_config/      -> ~/.config (zsh, yazi, lazygit, mise, karabiner/raycast symlinks)
  .chezmoiexternal.toml    git repos chezmoi clones: nvim config, Zap
  .chezmoiignore           what each OS skips
  run_onchange_after_...   Linux package installer
homebrew/Brewfile          every Mac app and CLI tool
macos-apps/                Karabiner and Raycast config (symlinked, see below)
shell/brewadd.sh           brewadd / brewrm helpers
bin/dotfiles-drift         finds installs missing from the Brewfile
install.sh, macos.sh       new-Mac bootstrap
restore-secrets.sh         SSH agent + .env files from 1Password
clone-developer.sh         clones every repo in repos.txt into ~/Developer
repos.txt, secrets.manifest  lists the two scripts above read
backup.sh, approve.sh      pre-wipe audit (see "Wiping and restoring")
CHECKLIST.md               the Dec 2026 wipe/restore plan, ticked off
```

Things worth knowing:

- **chezmoi file names.** `dot_` becomes `.`, `private_` makes it owner-only, `executable_` sets the x bit, `.tmpl` means it is a Go template. `symlink_` makes a symlink.
- **Applied files are copies, not symlinks.** Editing `~/.zshrc` directly does not change the repo. See [Day-to-day use](#day-to-day-use).
- **Mac vs Linux.** Templates branch on `{{ if eq .chezmoi.os "darwin" }}`. Mac-only: AeroSpace, Karabiner, Raycast, yazi's `vfs.toml` (SFTP to the VPS), brew aliases and paths, the `vps`/`tvps` aliases. Linux-only: the mise config.
- **Karabiner and Raycast** rewrite their own config files, so `~/.config/karabiner` and `~/.config/raycast` are symlinks into `macos-apps/` (via `home/private_dot_config/symlink_*.tmpl`). Changes the apps make show up in `git status` right away; commit them when you want to keep them.
- **nvim is a separate repo** ([jobanmendpara/nvim](https://github.com/jobanmendpara/nvim)). chezmoi clones it into `~/.config/nvim` and refreshes it weekly. Commit nvim changes in that repo, not here.
- **Zap** (zsh plugin manager) is also cloned by chezmoi into `~/.local/share/zap`. Plugins are the `plug` lines in `home/dot_zshrc.tmpl`.

## Day-to-day use

### Change a config file

The preferred way is to edit the source and apply:

```sh
chezmoi edit ~/.zshrc --apply     # opens home/dot_zshrc.tmpl, applies on save
# or edit files under ~/dotfiles/home/ yourself, then:
chezmoi diff                      # preview
chezmoi apply
```

If you already edited the live file (`~/.zshrc`, `~/.config/...`), pull the change back into the repo:

```sh
chezmoi re-add ~/.zshrc
```

`re-add` does not work on templates (`.tmpl`). For those, copy your change into the file under `home/` by hand, then `chezmoi apply`.

Then commit and push from `~/dotfiles` as usual (`lg` opens lazygit).

### Add a new dotfile

```sh
chezmoi add ~/.config/foo/config.toml          # copies it into home/private_dot_config/foo/
chezmoi add --template ~/.config/foo/bar.conf  # if it needs Mac/Linux differences
```

If it should only exist on one OS, add it to `home/.chezmoiignore`.

### Pull changes made on the other machine

```sh
chezmoi update     # git pull in ~/dotfiles, then apply
```

### Useful shell shortcuts (from `home/private_dot_config/zsh/alias.sh.tmpl`)

| Command | Does |
|---|---|
| `e` | yazi; `Q` quits and cds into the folder you were in, `q` stays put |
| `v` / `lv` | nvim / LazyVim |
| `ft [query]` | live ripgrep over file contents, Enter opens the hit in nvim |
| `ff [query]` | fuzzy file finder, Enter opens in nvim |
| `mk path` / `mkcd path/` | create a file (or folder with a trailing `/`), parents included |
| `rm` | moves to the Trash instead of deleting (`trash-any`; `trash-put` on Linux and under `~/mnt/`). Use `command rm` to really delete. |
| `lg`, `gs`, `ga`, `gcm`, ... | lazygit and git shorthands |
| `s` | restart zsh (`exec zsh`) |
| `vps` / `tvps` | SSH to the VPS (`tvps` uses the `Host vps` entry, so agent forwarding works) |

## Installing and removing programs on the Mac

`homebrew/Brewfile` is the single list of everything installed on the Mac. Keep it current with the helpers from `shell/brewadd.sh` (`.zshrc` already sources it):

```sh
brewadd ripgrep        # brew install + add a line to the Brewfile
caskadd firefox        # same for a cask
masadd 497799835 Xcode # App Store app by id
brewrm ripgrep         # uninstall + remove its line (caskrm, masrm <id> too)
```

The add helpers refuse duplicates and ask before recording a third-party tap (a tap is trusted code). Commit the Brewfile afterwards.

Once a month or so, run `dotfiles-drift` (it is on your PATH via `~/dotfiles/bin`). It lists anything installed that is not in the Brewfile, so you can either record it or uninstall it. It changes nothing.

On the VPS, add a tool by adding a line to `home/private_dot_config/mise/config.toml` and running `chezmoi apply`; the install script re-runs whenever that file changes.

## Setting up a new Mac

This is the order that worked on the real restore. 1Password comes first because everything after it needs your GitHub SSH key.

1. **App Store and CLT.** Sign in to the App Store. Run `xcode-select --install`.
2. **1Password.** Download the app by hand from 1password.com and sign in. (It is not in the Brewfile: Homebrew cannot adopt the app because macOS protects it.) In Settings > Developer, turn on **Integrate with 1Password CLI** and **Use the SSH agent**.
3. **Clone this repo** using the 1Password agent for this one command:
   ```sh
   SSH_AUTH_SOCK="$HOME/Library/Group Containers/2BUA8C4S2C.com.1password/t/agent.sock" \
     git clone git@github.com:jobanmendpara/dotfiles.git ~/dotfiles
   ```
4. **Accept the Xcode license** if Xcode is installed: `sudo xcodebuild -license accept`. Until you do, every `brew` build fails.
5. **Run the installer:**
   ```sh
   cd ~/dotfiles && ./install.sh
   ```
   It installs Homebrew, taps and trusts the Brewfile's taps, runs `brew bundle`, writes `~/.config/chezmoi/chezmoi.toml` (`sourceDir = ~/dotfiles`), runs `chezmoi apply` (which also clones nvim and Zap) and applies `macos.sh`. It is safe to re-run after any failure. `./install.sh --check` is a dry run; on a blank Mac it stops at "Homebrew: MISSING", which is normal.
6. **Open a new terminal tab** (the first one downloads Zap's plugins, so it needs network), then restore secrets and repos:
   ```sh
   op signin && op whoami
   ./restore-secrets.sh      # ~/.ssh/config for the 1Password agent, .env files from secrets.manifest
   ./clone-developer.sh      # every repo in repos.txt into ~/Developer
   ```
7. **Hand-only steps:**
   - Open Docker Desktop once so it links its CLI into `~/.docker/bin`.
   - Node for myvgc: `brewadd node@24`, keep `/opt/homebrew/opt/node@24/bin` above Homebrew in the zsh `path=(...)`, then `corepack enable` (again after every `brew upgrade node@24`).
   - Restore the myvgc database from the 1Password document `myvgc-db-dump` (see the myvgc README).
   - Import the Raycast `.rayconfig` (password is in 1Password).
   - Tweak `macos.sh` if any Dock, Finder or keyboard setting feels off, and re-run it.

## Setting up the VPS

```sh
sh -c "$(curl -fsLS get.chezmoi.io)" -- -b ~/.local/bin
~/.local/bin/chezmoi init --apply jobanmendpara/dotfiles   # asks for sudo for apt
chsh -s "$(command -v zsh)"
```

The apply installs apt basics (zsh, git, git-lfs, trash-cli, build tools), then mise, then the tools in `home/private_dot_config/mise/config.toml` (bat, eza, fzf, lazygit, neovim, ripgrep, yazi, zoxide). On the VPS the chezmoi source lives in `~/.local/share/chezmoi`, so use `chezmoi cd` to get to it.

## Wiping and restoring the Mac

Do this when you want a clean reinstall without losing anything. `CHECKLIST.md` is the full plan from December 2026; copy its checklist section and follow it again. In short:

1. **Audit (read-only).** `./backup.sh` writes lists to `review/`: every git repo under `~/Developer` (with warnings for uncommitted, unpushed or remote-less work), secret-looking files (`.env`, keys, local databases, names only), Homebrew formulae and casks, App Store apps, and your current macOS defaults. Every row starts as `keep`.
2. **Review.** In each `review/*.tsv`, change the first column to `drop` for anything you do not want back. Fix every WARN line (push, commit, or decide to drop).
3. **Approve.** `./approve.sh` turns the reviewed lists into `out/homebrew/Brewfile`, `out/repos.txt`, `out/secrets.manifest` and `out/dotfiles.manifest`, and lists what you dropped in `out/dropped.txt`. It refuses to overwrite earlier output unless you run it with `FORCE=1`.
4. **Back up.**
   - Copy `out/*` over the repo files (this updates `homebrew/Brewfile` in place), commit and push. From then on these lists are edited by hand.
   - Push every repo under `~/Developer`.
   - SSH keys go into 1Password as SSH Key items, so the agent serves them and nothing sits on disk.
   - Each file in `secrets.manifest` goes into 1Password as a Document titled `<repo>/<filename>` (the second column).
   - Export Raycast (Settings > Advanced > Export) and keep the `.rayconfig` and its password off the Mac.
   - Dump the myvgc database (`pg_dump`, check with `pg_restore --list`) and store it off the Mac; the Docker volume is lost on wipe. Commands are in the myvgc README.
   - Copy the `review/defaults.txt` values you care about into `macos.sh`.
5. **Pre-wipe gate.** Re-run `./backup.sh` and confirm no new WARN lines. In a scratch clone of this repo, `brew bundle check --file=homebrew/Brewfile`. Open each 1Password item you will need. Make sure you can sign in to 1Password without this Mac (a second device, or the Secret Key and password in hand). Then sign out of iCloud, Messages and app licences.
6. **Wipe** (System Settings > General > Transfer or Reset > Erase All Content and Settings).
7. **Restore** with [Setting up a new Mac](#setting-up-a-new-mac), then verify: `brew bundle check`, `ssh -T git@github.com`, a restored `.env`, and `git status` in a sample repo.

## Script reference

| Script | Run it | What it does |
|---|---|---|
| `install.sh [--check]` | new Mac, any time | Xcode CLT, Homebrew, trust taps, `brew bundle`, chezmoi config + apply, `macos.sh`. Idempotent. |
| `macos.sh` | via `install.sh`, or alone | Dock, Finder and keyboard `defaults`. Edit freely. |
| `restore-secrets.sh` | new Mac, after `op signin` | Points `~/.ssh/config` at the 1Password agent; writes each file in `secrets.manifest` from 1Password. Prints no secret values. |
| `clone-developer.sh` | new Mac | Clones `repos.txt` into `~/Developer`; skips existing clones, clones into folders that already hold a `.env`. |
| `bin/dotfiles-drift` | monthly | Lists Homebrew and App Store installs not in the Brewfile. Read-only. |
| `shell/brewadd.sh` | sourced by `.zshrc` | `brewadd`, `caskadd`, `masadd`, `brewrm`, `caskrm`, `masrm`. |
| `backup.sh` | before a wipe | Read-only audit into `review/`. |
| `approve.sh` | before a wipe | Builds the Brewfile and manifests from `review/` into `out/`. |

File formats: `repos.txt` is `<path under ~/Developer><TAB><remote url>`. `secrets.manifest` is `<path under ~/Developer><TAB><1Password document title>`. Lines starting with `#` are ignored.

## Troubleshooting

- **`brew: command not found`** right after installing Homebrew: `eval "$(/opt/homebrew/bin/brew shellenv)"`.
- **`untrusted tap`** from Homebrew: `brew trust <tap>`, then re-run `./install.sh`.
- **`chezmoi apply` fails because a file is in the way:** look at `chezmoi diff`, move the file aside, apply again. `chezmoi apply --force` overwrites.
- **`~/.zshrc` was replaced by a template:** someone ran Zap's own installer. Never run it here; `chezmoi apply --force` restores the managed file.
- **`git clone` asks for a password or is refused:** the 1Password SSH agent is off, or `~/.ssh/config` is not set yet. Turn on Settings > Developer > Use the SSH agent, and use the `SSH_AUTH_SOCK=...` clone above until `restore-secrets.sh` has run.
- **`chezmoi` can't find the source on the Mac:** `~/.config/chezmoi/chezmoi.toml` must contain `sourceDir = "/Users/<you>/dotfiles"`. `install.sh` writes it.
