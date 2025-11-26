local M = {
  length = function (table)
    local count = 0
    for _ in pairs(table) do count = count + 1 end
    return count
  end,
  matchSystemAppearance = function (appearance)
    if appearance:find("Light") then
      return "Catppuccin Latte"
    else
      return "Catppuccin Mocha"
    end
  end,
  renameTab = function(window, pane)
    local tab = window:active_tab()
    window:perform_action(
      action.PromptInputLine({
        description = "Rename Tab",
        action = action_callback(function(window, pane, name)
          tab:set_title(name)
        end),
      }),
      pane
    )
  end,
  renameWorkspace = function(window, pane)
    local workspace = window:active_workspace()
    window:perform_action(
      action.PromptInputLine({
        description = "Rename Workspace",
        action = action_callback(function(window, pane, name)
          wezterm.mux.rename_workspace(
            workspace,
            name
          )
        end),
      }),
      pane
    )
  end,
}

return M
