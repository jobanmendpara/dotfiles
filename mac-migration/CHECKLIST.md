# Fresh install plan: M1 MacBook Pro (wipe + restore)

## Context
The Mac has accumulated bloat. The goal is to erase it and reinstall macOS, keeping `~/Developer`, `~/dotfiles`, Raycast, Homebrew packages, SSH/GPG keys and git config, Mac App Store apps, and macOS defaults/Dock settings. Code lives in git remotes and the dotfiles repo, and secrets (SSH/GPG keys, `.env` files) live in 1Password. The earlier scripts and app list were not preserved, so they are rewritten here. Nothing runs until you approve.

## Decisions
- Full wipe and restore.
- Review default is **keep**: you mark `drop` for what to leave behind; anything unmarked comes over.
- Secrets go to 1Password, not an archive.
- Lists (Brewfile, repos, dotfiles, secrets) are plain data in the dotfiles repo; scripts never name a program.
- **Hard gate:** before the wipe (step 24) you give me the updated checklist for review. Don't erase the Mac until I've reviewed it and you've confirmed.

How to use this: tick `[x]` as you finish a step and add anything worth remembering to the Notes column. The updated copy is what you hand back at step 23.

## Adjustments after attaching the Mac (read-only look, nothing changed yet)
- **Stow layout:** `~/dotfiles` is a GNU Stow repo (packages: aerospace, borders, git, homebrew, karabiner, lazygit, ni, nvim, raycast, sketchybar, wezterm, yazi, zsh). `dotfiles.manifest` becomes a list of stow package names; `install.sh` runs `stow <package>` for each instead of symlinking paths.
- **Brewfile location:** `homebrew/Brewfile` (currently 20 lines). `approve.sh` writes the approved Brewfile there, `install.sh` and `brewadd`/`dotfiles-drift` read it from there. You'll update it before the wipe via the review lists.
- **Old `install.sh`:** replaced by the new one (git history keeps the old one). Nothing from it is reused.
- **nvim submodule:** `.gitmodules` maps `nvim/.config/nvim` to `git@github.com:jobanmendpara/nvim.git`. `install.sh` runs `git submodule update --init nvim/.config/nvim` before stowing `nvim`. Before the wipe, confirm that submodule has nothing unpushed.
- **Broken gitlink:** the index records `yazi/.config/yazi/plugins` as a submodule with no `.gitmodules` entry, so `git submodule status` fails. Fix before the wipe (add the missing entry or remove the gitlink), or restore will fail on `git submodule update`.
- **Dotfiles repo is dirty:** 228 uncommitted changes (including deleted Karabiner backups). Step 4 means reviewing, committing what you want and pushing before the wipe.
- **Tools:** `brew`, `op`, `gpg` and `stow` are installed. `mas` is missing, so `brew install mas` is needed before the App Store export (a change on your Mac; needs your OK).
- **Scope of Mac access:** only `~/dotfiles` is shared. `~/Developer` and other paths are read through that folder's permission rules and may prompt; `backup.sh` output goes to a temp folder, not into your repo.

## Checklist

### A. Audit (read-only, on the Mac)
| # | Done | Step | Notes |
|---|------|------|-------|
| 1 | [ ] | Attach the Mac (Remote Control) or copy the scripts over | This container can't reach your Mac. Scripts are written here, then copied to the Mac or pushed to the dotfiles repo. |
| 2 | [ ] | Run `backup.sh` audit: every repo under `~/Developer` gets `git status`, unpushed commits, stashes, remote present | Output is a report only. Nothing is changed. |
| 3 | [ ] | List untracked and ignored files worth keeping (`.env*`, local DBs, certs) | Secrets go to 1Password; non-secret leftovers go in a plain archive. |
| 4 | [ ] | Check `~/dotfiles` has a remote and is fully pushed | |
| 5 | [ ] | Export raw inventories: `brew bundle dump --describe`, `mas list`, `defaults read` for Dock/Finder/keyboard/trackpad, Raycast export (`.rayconfig`) | Raw only. Nothing is installed from these automatically. |

### B. Human review gate (you approve every item)
| # | Done | Step | Notes |
|---|------|------|-------|
| 6 | [ ] | `backup.sh` generates `review/repos.tsv`, `dotfiles.tsv`, `brew.tsv`, `appstore.tsv`, each row pre-filled `keep` | Columns: repos have path, remote, branch, dirty/unpushed, last commit, size. Brew has description and whether it's a dependency. |
| 7 | [ ] | You review every repo and mark `drop` where wanted | Default keep. |
| 8 | [ ] | You review every top-level file and folder in `~/dotfiles` (and anything symlinked into `$HOME`) | |
| 9 | [ ] | You review every brew formula, cask and tap | Check the dependency column before dropping a formula. |
| 10 | [ ] | You review every Mac App Store app | |
| 11 | [ ] | Run `approve.sh` to build `Brewfile`, `repos.txt`, `dotfiles.manifest` from every row not marked `drop` | An empty or unrecognised value counts as `keep` and prints a warning, so a typo can't drop an item. Also writes `dropped.txt`. |
| 12 | [ ] | Read `dropped.txt` and add back anything dropped by mistake | Nothing is deleted from the current Mac. |
| 13 | [ ] | Commit the generated lists to the dotfiles repo | One-time migration. From here the lists are hand-edited, and git history is the audit trail. |

### C. Backup (nothing erased yet)
| # | Done | Step | Notes |
|---|------|------|-------|
| 14 | [ ] | Push every repo and the dotfiles repo; fix repos with no remote or unpushed commits | |
| 15 | [ ] | SSH keys into 1Password (SSH Key items), enable the 1Password SSH agent | Keys then never need to sit on disk. |
| 16 | [ ] | GPG: `gpg --export-secret-keys --armor` and `--export-ownertrust`, saved as 1Password Documents | |
| 17 | [ ] | `.env*` and other secrets: one 1Password Document per file, named `<repo>/<filename>` | Same rule: kept unless you mark `drop`. Names let them restore to the right folder. |
| 18 | [ ] | Non-secret leftovers (`.rayconfig`, approved local files) into a plain archive in cloud storage or on another device | `~/.gitconfig` is not secret; it lives in the dotfiles repo. |
| 19 | [ ] | Verify: clone dotfiles to a scratch dir and run `brew bundle check` | |
| 20 | [ ] | Verify: each 1Password item opens, and the GPG export re-imports into a throwaway `GNUPGHOME` | |
| 21 | [ ] | Verify: every Developer repo is pushed | |
| 22 | [ ] | Confirm you can sign in to 1Password after the wipe (second synced device, or Secret Key and account password in hand) | Without this the secrets are unreachable. |

### D. Pre-wipe review (hard gate)
| # | Done | Step | Notes |
|---|------|------|-------|
| 23 | [ ] | Give me this updated checklist, with notes and the generated lists, for review | I check that steps 2-22 are done and the lists match what you meant to keep. |
| 24 | [ ] | I confirm; you then sign out of iCloud, Messages and app licences | Do not wipe before this. |

### E. Wipe and reinstall (manual)
| # | Done | Step | Notes |
|---|------|------|-------|
| 25 | [ ] | Erase All Content and Settings (or Recovery erase and reinstall) | |
| 26 | [ ] | Finish Setup Assistant and sign in to the App Store | |

### F. Restore
| # | Done | Step | Notes |
|---|------|------|-------|
| 27 | [ ] | Run `install.sh`: Xcode CLT, Homebrew, `brew bundle` from the `Brewfile`, clone dotfiles and symlink per `dotfiles.manifest`, run `macos.sh`, restart Dock and Finder | Idempotent, safe to re-run. `--check` does a dry run. |
| 28 | [ ] | Run `restore-secrets.sh`: enable the 1Password SSH agent, import GPG with `gpg --import` and `--import-ownertrust`, restore `.env` files with `chmod 600` | Uses the `op` CLI. Never prints secret values. Fetches only items listed in `secrets.manifest`. |
| 29 | [ ] | Run `clone-developer.sh` to clone every repo in `repos.txt` into `~/Developer` | |
| 30 | [ ] | Import the Raycast `.rayconfig` | |
| 31 | [ ] | Verify: `brew bundle check`, `ssh -T git@github.com` via the 1Password agent, `gpg --list-secret-keys`, a restored `.env` in a sample repo, `git status` on a sample repo | |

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
