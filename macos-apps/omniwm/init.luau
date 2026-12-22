--!strict
-- AeroSpace shortcuts carried over to OmniWM. The rest of the config is in settings.luau.
-- A chord bound here beats the same chord in settings.luau, so only bind ones it leaves free.
local wm = omniwm
local cmd = wm.cmd

type Direction = "left" | "down" | "up" | "right"
local directions: { [string]: Direction } = { H = "left", J = "down", K = "up", L = "right" }

for key, direction in directions do
    wm.keymap.set("Control+Option+" .. key, cmd.focus(direction))

    -- Swap with the neighbouring tile, as AeroSpace's `move` does. OmniWM's own `move`
    -- groups the two windows as tabs instead; that is H/J/K/L in service mode below.
    wm.keymap.set("Control+Option+Shift+" .. key, function(ctx)
        if ctx.layout == "niri" and (direction == "up" or direction == "down") then
            wm.dispatch(cmd.move(direction))
        else
            wm.dispatch(cmd.moveColumn(direction))
        end
    end, { label = "Swap " .. direction })
end

-- resize smart -50 / +50. OmniWM moves the split by a fixed step, not by points.
wm.keymap.set("Control+Option+Minus", function(ctx)
    wm.dispatch(if ctx.layout == "niri" then cmd.setContainerPrimarySpan("-5%") else cmd.resizeFocused("shrink"))
end, { label = "Shrink window" })
wm.keymap.set("Control+Option+Equal", function(ctx)
    wm.dispatch(if ctx.layout == "niri" then cmd.setContainerPrimarySpan("+5%") else cmd.resizeFocused("grow"))
end, { label = "Grow window" })

wm.keymap.set("Control+Option+N", cmd.switchWorkspace("next"))
wm.keymap.set("Control+Option+P", cmd.switchWorkspace("prev"))

-- `layout tiles`: back to tiling, or flip the split if already tiling.
wm.keymap.set("Control+Option+Slash", function(ctx)
    wm.dispatch(if ctx.layout == "dwindle" then cmd.toggleSplit() else cmd.setWorkspaceLayout("dwindle"))
end, { label = "Tile, or flip the split" })
-- `layout accordion`: OmniWM has none. Its scrolling columns are the closest.
-- Both layout keys save the workspace's layout to settings.luau.
wm.keymap.set("Control+Option+Comma", cmd.setWorkspaceLayout("niri"))

-- The display after (step 1) or before (step -1) the given one, wrapping around.
local function neighbour(ctx: ConfigContext, from: string?, step: number): (string?, number, number)
    local monitors = ctx.monitors or {}
    for index, monitor in monitors do
        if monitor.id == from and #monitors > 1 then
            local target = (index - 1 + step) % #monitors + 1
            return monitors[target].id, index, target
        end
    end
    return nil, 0, 0
end

-- move-workspace-to-monitor --wrap-around. Assumes the displays sit side by side.
local function moveWorkspace(step: number)
    return function(ctx: ConfigContext)
        for _, workspace in ctx.workspaces or {} do
            if workspace.name == ctx.workspace then
                local _, from, to = neighbour(ctx, workspace.monitor, step)
                local direction: "left" | "right" = if to > from then "right" else "left"
                for _ = 1, math.abs(to - from) do
                    wm.dispatch("workspace", "move-to-monitor", { id = workspace.id }, direction, { force = true })
                end
                return
            end
        end
    end
end
local displays: { ConfigRead } = { "monitors", "workspaces" }
wm.keymap.set("Control+Option+Shift+Right Arrow", moveWorkspace(1), { reads = displays, label = "Workspace to next display" })
wm.keymap.set("Control+Option+Shift+Left Arrow", moveWorkspace(-1), { reads = displays, label = "Workspace to previous display" })

-- Service mode: Control+Option+; then one key. Escape leaves it.
local service = "service"
wm.keymap.set("Control+Option+Semicolon", wm.keymap.mode(service, { oneShot = true }))

wm.keymap.set("R", cmd.balanceSizes(), { mode = service })
wm.keymap.set("F", cmd.toggleFocusedWindowFloating(), { mode = service })
wm.keymap.set("Delete", function(ctx)
    if not ctx.windowId then
        return
    end
    for _, window in ctx.workspaceWindows or {} do
        if window.id ~= ctx.windowId then
            wm.dispatch("window", "close", window.id)
        end
    end
end, { mode = service, reads = { "workspaceWindows" }, label = "Close other windows" })

-- join-with. AeroSpace used Control+Option+Shift+H/J/K/L here, but OmniWM does not let
-- a mode reuse a chord that is bound outside it.
for key, direction in directions do
    wm.keymap.set(key, cmd.move(direction), { mode = service })
end

-- move-node-to-monitor --focus-follows-window --wrap-around. AeroSpace had this on
-- Control+Option+Left/Right, which settings.luau uses to move windows.
local function moveWindow(step: number)
    return function(ctx: ConfigContext)
        local id = ctx.windowId
        for _, window in ctx.workspaceWindows or {} do
            if id and window.id == id then
                local target = neighbour(ctx, window.monitor, step)
                if target then
                    wm.dispatch("window", "move-to-workspace", id, { display = target })
                    wm.dispatch("window", "navigate", id)
                end
                return
            end
        end
    end
end
local windows: { ConfigRead } = { "monitors", "workspaceWindows" }
wm.keymap.set("Right Arrow", moveWindow(1), { mode = service, reads = windows, label = "Window to next display" })
wm.keymap.set("Left Arrow", moveWindow(-1), { mode = service, reads = windows, label = "Window to previous display" })
