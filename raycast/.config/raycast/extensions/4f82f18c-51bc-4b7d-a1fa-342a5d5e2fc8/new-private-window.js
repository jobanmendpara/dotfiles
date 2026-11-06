"use strict";var s=Object.defineProperty;var d=Object.getOwnPropertyDescriptor;var g=Object.getOwnPropertyNames;var h=Object.prototype.hasOwnProperty;var w=(e,t)=>{for(var n in t)s(e,n,{get:t[n],enumerable:!0})},y=(e,t,n,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of g(t))!h.call(e,o)&&o!==n&&s(e,o,{get:()=>t[o],enumerable:!(r=d(t,o))||r.enumerable});return e};var S=e=>y(s({},"__esModule",{value:!0}),e);var x={};w(x,{default:()=>m});module.exports=S(x);var p=require("@raycast/api"),u=require("@raycast/utils");var a=require("@raycast/api"),c=require("@raycast/utils");var i="https://cdn.jsdelivr.net/gh/zen-browser/branding/Main%20icons/SVG/zen-black.svg",v=`
  # \u{1F6A8}Error: Zen Browser is not installed

  ## This extension depends on Zen browser. You must install it to continue.

  If you have [Homebrew](https://brew.sh/) installed then press \u23CE (Enter Key) to install Zen browser.
  [Click here](https://zen-browser.app/download) if you want to download manually.

  > **Note:** If Zen Browser is already installed but you're seeing this message,
  > you may need to adjust the profile configuration in the extension settings. You
  > can find your profile names by visiting \`about:profiles\` in Zen Browser.

  [![Zen Browser](${i})]()
`,j=`
# \u{1F6A8}Error: Zen browser has no bookmarks. Please add some bookmarks to continue using this command.

[![Zen Browser](${i})]()
`,D=`
# \u{1F6A8}Error: Something happened while trying to run your command

[![Zen Browser](${i})]()
`;var k=require("@raycast/api"),b=require("@raycast/utils");function E(e=!1){return[e?'tell application "Raycast" to activate':null,'tell application "Zen" to activate','tell application "System Events"',"  repeat 10 times",'    if frontmost of process "Zen" then exit repeat',"    delay 0.1","  end repeat","end tell"].filter(n=>!!n).join(`
`)}async function P(e,t=[],n=!1){let r=t.length>0?` using {${t.map(f=>`${f} down`).join(", ")}}`:"",o=[E(n),'tell application "System Events"',`  keystroke "${e}"${r}`,"end tell"].join(`
`);await(0,c.runAppleScript)(o)}async function l(){await P("p",["command","shift"])}async function m(){try{await(0,p.closeMainWindow)(),await l()}catch(e){await(0,u.showFailureToast)(e,{title:"Failed opening new private window"})}}
