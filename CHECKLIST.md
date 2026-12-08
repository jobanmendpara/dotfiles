# Fresh install plan: M1 MacBook Pro (wipe + restore)

## Context
The Mac has accumulated bloat. The goal is to erase it and reinstall macOS, keeping `~/Developer`, `~/dotfiles`, Raycast, Homebrew packages, SSH keys and git config, Mac App Store apps, and macOS defaults/Dock settings. Code lives in git remotes and the dotfiles repo, and secrets (SSH keys, `.env` files) live in 1Password. The earlier scripts and app list were not preserved, so they are rewritten here. Nothing runs until you approve.

## Decisions
- Full wipe and restore.
- Review default is **keep**: you mark `drop` for what to leave behind; anything unmarked comes over.
- Secrets go to 1Password, not an archive.
- Lists (Brewfile, repos, dotfiles, secrets) are plain data in the dotfiles repo; scripts never name a program.
- **Hard gate:** before the wipe (step 24) you give me the updated checklist for review. Don't erase the Mac until I've reviewed it and you've confirmed.

How to use this: tick `[x]` as you finish a step and add anything worth remembering to the Notes column. The updated copy is what you hand back at step 23.

## Adjustments after attaching the Mac (read-only look, nothing changed yet)
- **Stow layout:** `~/dotfiles` is a GNU Stow repo (packages: aerospace, git, homebrew, karabiner, lazygit, nvim, raycast, zsh). `dotfiles.manifest` becomes a list of stow package names; `install.sh` runs `stow <package>` for each instead of symlinking paths.
- **Brewfile location:** `homebrew/Brewfile` (currently 20 lines). `approve.sh` writes the approved Brewfile there, `install.sh` and `brewadd`/`dotfiles-drift` read it from there. You'll update it before the wipe via the review lists.
- **Old `install.sh`:** replaced by the new one (git history keeps the old one). Nothing from it is reused.
- **nvim submodule:** `.gitmodules` maps `nvim/.config/nvim` to `git@github.com:jobanmendpara/nvim.git`. `install.sh` runs `git submodule update --init nvim/.config/nvim` before stowing `nvim`. Before the wipe, confirm that submodule has nothing unpushed.
- **Dotfiles repo is dirty:** 228 uncommitted changes (including deleted Karabiner backups). Step 4 means reviewing, committing what you want and pushing before the wipe.
- **Tools:** `brew`, `op` and `stow` are installed. `mas` is missing, so `brew install mas` is needed before the App Store export (a change on your Mac; needs your OK).
- **Scope of Mac access:** only `~/dotfiles` is shared. `~/Developer` and other paths are read through that folder's permission rules and may prompt; `backup.sh` output goes to a temp folder, not into your repo.

## Checklist

### A. Audit (read-only, on the Mac)
| # | Done | Step | Notes |
|---|------|------|-------|
| 1 | [x] | Attach the Mac (Remote Control) or copy the scripts over | This container can't reach your Mac. Scripts are written here, then copied to the Mac or pushed to the dotfiles repo. |
| 2 | [x] | Run `backup.sh` audit: every repo under `~/Developer` gets `git status`, unpushed commits, stashes, remote present | Output is a report only. Nothing is changed. |
| 3 | [x] | List untracked and ignored files worth keeping (`.env*`, local DBs, certs) | Secrets go to 1Password; non-secret leftovers go in a plain archive. |
| 4 | [x] | Check `~/dotfiles` has a remote and is fully pushed | |
| 5 | [x] | Export raw inventories: `brew bundle dump --describe`, `mas list`, `defaults read` for Dock/Finder/keyboard/trackpad, Raycast export (`.rayconfig`) | Raw only. Nothing is installed from these automatically. |

### B. Human review gate (you approve every item)
| # | Done | Step | Notes |
|---|------|------|-------|
| 6 | [x] | `backup.sh` generates `review/repos.tsv`, `dotfiles.tsv`, `brew.tsv`, `appstore.tsv`, each row pre-filled `keep` | Columns: repos have path, remote, branch, dirty/unpushed, last commit, size. Brew has description and whether it's a dependency. |
| 7 | [x] | You review every repo and mark `drop` where wanted | Default keep. |
| 8 | [x] | You review every top-level file and folder in `~/dotfiles` (and anything symlinked into `$HOME`) | |
| 9 | [x] | You review every brew formula, cask and tap | Check the dependency column before dropping a formula. |
| 10 | [x] | You review every Mac App Store app | |
| 11 | [x] | Run `approve.sh` to build `Brewfile`, `repos.txt`, `dotfiles.manifest` from every row not marked `drop` | An empty or unrecognised value counts as `keep` and prints a warning, so a typo can't drop an item. Also writes `dropped.txt`. |
| 12 | [x] | Read `dropped.txt` and add back anything dropped by mistake | Nothing is deleted from the current Mac. |
| 13 | [x] | Commit the generated lists to the dotfiles repo | One-time migration. From here the lists are hand-edited, and git history is the audit trail. |

### C. Backup (nothing erased yet)
| # | Done | Step | Notes |
|---|------|------|-------|
| 14 | [x] | Push every repo and the dotfiles repo; fix repos with no remote or unpushed commits | |
| 15 | [x] | SSH keys into 1Password (SSH Key items), enable the 1Password SSH agent | Keys then never need to sit on disk. |
| 16 | [x] | ~~GPG export~~ n/a: no GPG key exists | No secret keys on this Mac, so nothing to back up. |
| 17 | [x] | `.env*` and other secrets: one 1Password Document per file, named `<repo>/<filename>` | Same rule: kept unless you mark `drop`. Names let them restore to the right folder. |
| 18 | [x] | Non-secret leftovers (`.rayconfig`, approved local files) into a plain archive in cloud storage or on another device | `~/.gitconfig` is not secret; it lives in the dotfiles repo. |
| 19 | [x] | Verify: clone dotfiles to a scratch dir and run `brew bundle check` | |
| 20 | [x] | Verify: each 1Password item opens (SSH keys, `sites/myvgc/.env`) | |
| 21 | [x] | Verify: every Developer repo is pushed | |
| 22 | [x] | Confirm you can sign in to 1Password after the wipe (second synced device, or Secret Key and account password in hand) | Without this the secrets are unreachable. |
| 21a | [x] | myvgc database: start Docker and `db`, `pg_dump` it to a `.dump`, check it with `pg_restore --list`, store it off the Mac (1Password Document or external drive). Also the `uploads` volume if it has data | Data lives in the Docker volume `postgres-data` and is lost on wipe. Commands in the myvgc README under Backing up and restoring. Dump contains user data: keep it private. |

### D. Pre-wipe review (hard gate)
| # | Done | Step | Notes |
|---|------|------|-------|
| 23 | [x] | Give me this updated checklist, with notes and the generated lists, for review | I check that steps 2-22 are done and the lists match what you meant to keep. |
| 24 | [x] | I confirm; you then sign out of iCloud, Messages and app licences | Do not wipe before this. |

### E. Wipe and reinstall (manual)
| # | Done | Step | Notes |
|---|------|------|-------|
| 25 | [x] | Erase All Content and Settings (or Recovery erase and reinstall) | |
| 26 | [x] | Finish Setup Assistant and sign in to the App Store | |

### F. Restore
| # | Done | Step | Notes |
|---|------|------|-------|
| 27 | [x] | Run `install.sh`: Xcode CLT, Homebrew, `brew bundle` from the `Brewfile`, clone dotfiles and symlink per `dotfiles.manifest`, run `macos.sh`, restart Dock and Finder | Idempotent, safe to re-run. `--check` does a dry run (stops at `Homebrew: MISSING` on a blank Mac). First `sudo xcodebuild -license accept` and `brew trust nikitabobko/tap`. See README, Setting up a new Mac. |
| 28 | [x] | Run `restore-secrets.sh`: enable the 1Password SSH agent, restore `.env` files with `chmod 600` | Run `op signin` first, then `op whoami`. Uses the `op` CLI. Never prints secret values. Fetches only items listed in `secrets.manifest`. |
| 29 | [x] | Run `clone-developer.sh` to clone every repo in `repos.txt` into `~/Developer` | |
| 29a | x ] | Restore the myvgc database: start Docker Desktop, `db` up, `pg_restore` the dump (after `.env` is back, same `POSTGRES_PASSWORD`), then run migrations | Needs steps 28 and 29 first. |
| 30 | [x] | Import the Raycast `.rayconfig` | |
| 31 | [x] | Verify: `brew bundle check`, `ssh -T git@github.com` via the 1Password agent, a restored `.env` in a sample repo, `git status` on a sample repo | |

### G. Keeping it maintainable
| # | Done | Step | Notes |
|---|------|------|-------|
| 32 | [ ] | Add `brewadd <name>` style shell functions: install the package, append the right `brew`/`cask` line to the `Brewfile`, prompt for a one-line reason | Same idea for `mas` apps and repos. Adding a program is one line in one place. |
| 33 | [ ] | Add `dotfiles-drift`: `brew bundle cleanup` plus `mas list` against the lists, printing what's installed but not listed | Catches forgotten installs and stops bloat coming back. |
| 34 | [ ] | Schedule a monthly reminder to run `dotfiles-drift` (login hint or scheduled task) | |
| 35 | [ ] | Write `README.md` in the dotfiles repo: how to add X, set up a new Mac, one-command bootstrap | |
| 36 | [ ] | Test: `brewadd` on a test package adds a line, `dotfiles-drift` reports an unlisted install, `install.sh` run twice is idempotent, `shellcheck` is clean | |

## Files to be written
`backup.sh`, `approve.sh` (one-time), `install.sh`, `restore-secrets.sh`, `clone-developer.sh`, `macos.sh`, `dotfiles-drift`, the `brewadd` helpers, `README.md`, and this checklist as `CHECKLIST.md`. `Brewfile`, `repos.txt`, `dotfiles.manifest` and `secrets.manifest` are generated once, then maintained by hand.
