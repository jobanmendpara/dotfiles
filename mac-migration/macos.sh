#!/usr/bin/env bash
# macOS defaults. review/defaults.txt (from backup.sh) lists your current
# values for these keys. Edit the values below to match, add your own, and delete
# anything you don't care about. Safe to re-run.
set -euo pipefail
defaults write com.apple.dock autohide -bool true
defaults write com.apple.dock tilesize -int 48
defaults write com.apple.dock show-recents -bool false
defaults write com.apple.finder ShowPathbar -bool true
defaults write NSGlobalDomain AppleShowAllExtensions -bool true
defaults write NSGlobalDomain KeyRepeat -int 2
defaults write NSGlobalDomain InitialKeyRepeat -int 15
killall Dock Finder 2>/dev/null || true
