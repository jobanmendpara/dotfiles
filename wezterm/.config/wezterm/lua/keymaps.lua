local M = {
	setup = function()
		local keymaps = {
			keys = {
				-- General
				{
					key = "p",
					mods = "LEADER",
					action = action.ActivateCommandPalette,
				},
				{
					key = "r",
					mods = "LEADER",
					action = action_callback(function(window, pane, id, label)
            local utils = require('lua.utils')
            utils.renameTab(window, pane)()
					end),
				},
				{
					key = "R",
					mods = "LEADER",
					action =action_callback(function(window, pane, id, label)
            local utils = require('lua.utils')
            utils.renameWorkspace(window, pane)()
          end),
				},
				-- Tab Mappings
				{
					key = "h",
					mods = "CMD|SHIFT",
					action = action.MoveTabRelative(-1),
				},
				{
					key = "l",
					mods = "CMD|SHIFT",
					action = action.MoveTabRelative(1),
				},
				-- Pane Mappings
				{
					key = "v",
					mods = "LEADER",
					action = action.SplitHorizontal({ domain = "CurrentPaneDomain" }),
				},
				{
					key = "s",
					mods = "LEADER",
					action = action.SplitVertical({ domain = "CurrentPaneDomain" }),
				},
				{
					key = "h",
          mods = "CMD",
					action = action.ActivatePaneDirection("Left"),
				},
				{
					key = "l",
          mods = "CMD",
					action = action.ActivatePaneDirection("Right"),
				},
				{
					key = "k",
          mods = "CMD",
					action = action.ActivatePaneDirection("Up"),
				},
				{
					key = "j",
          mods = "CMD",
					action = action.ActivatePaneDirection("Down"),
				},
			},
			leader = {
				key = ",",
				mods = "CMD",
				timeout_milliseconds = 1000,
			},
		}

		return keymaps
	end,
}

return M
