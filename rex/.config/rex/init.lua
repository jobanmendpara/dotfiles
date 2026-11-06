-- Migrated from WezTerm (~/.wezterm.lua, keys from ~/.config/wezterm/lua/keymaps.lua).
-- WezTerm leader is cmd+, (replaces Rex's cmd+, Settings shortcut).

-- General
rex.bind("cmd+,>p", "client.palette.toggle")

-- Tabs
rex.bind("shift+cmd+h", "client.tab.move", { direction = "backward" })
rex.bind("shift+cmd+l", "client.tab.move", { direction = "forward" })

-- Panes
rex.bind("cmd+,>v", "pane.split", { direction = "right" })
rex.bind("cmd+,>s", "pane.split", { direction = "down" })
rex.bind("cmd+l", "pane.focus", { direction = "right" })
rex.bind("cmd+j", "pane.focus", { direction = "down" })
