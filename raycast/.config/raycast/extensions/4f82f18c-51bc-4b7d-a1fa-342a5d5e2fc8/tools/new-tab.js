"use strict";var i=Object.defineProperty;var f=Object.getOwnPropertyDescriptor;var d=Object.getOwnPropertyNames;var g=Object.prototype.hasOwnProperty;var h=(e,t)=>{for(var n in t)i(e,n,{get:t[n],enumerable:!0})},w=(e,t,n,o)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of d(t))!g.call(e,r)&&r!==n&&i(e,r,{get:()=>t[r],enumerable:!(o=f(t,r))||o.enumerable});return e};var y=e=>w(i({},"__esModule",{value:!0}),e);var x={};h(x,{default:()=>P});module.exports=y(x);var s=require("@raycast/api"),u=require("@raycast/utils");var c={default:"",google:"https://google.com/search?q=",bing:"https://www.bing.com/search?q=",baidu:"https://www.baidu.com/s?wd=",brave:"https://search.brave.com/search?q=",duckduckgo:"https://duckduckgo.com/?q=",qwant:"https://www.qwant.com/?q=",kagi:"https://kagi.com/search?q="},a="https://cdn.jsdelivr.net/gh/zen-browser/branding/Main%20icons/SVG/zen-black.svg",j=`
  # \u{1F6A8}Error: Zen Browser is not installed

  ## This extension depends on Zen browser. You must install it to continue.

  If you have [Homebrew](https://brew.sh/) installed then press \u23CE (Enter Key) to install Zen browser.
  [Click here](https://zen-browser.app/download) if you want to download manually.

  > **Note:** If Zen Browser is already installed but you're seeing this message,
  > you may need to adjust the profile configuration in the extension settings. You
  > can find your profile names by visiting \`about:profiles\` in Zen Browser.

  [![Zen Browser](${a})]()
`,v=`
# \u{1F6A8}Error: Zen browser has no bookmarks. Please add some bookmarks to continue using this command.

[![Zen Browser](${a})]()
`,D=`
# \u{1F6A8}Error: Something happened while trying to run your command

[![Zen Browser](${a})]()
`;var l=require("@raycast/api"),S=require("@raycast/utils");var p=()=>{let e=(0,l.getPreferenceValues)(),n=`keystroke "${e.newTabShortcut.trim().charAt(e.newTabShortcut.length-1).toLowerCase()}" using `,o=b(e.newTabShortcut);return n+o},b=e=>e?e.includes("hyper")?"{command down, option down, control down, shift down}":"{"+Object.entries({cmd:"command",command:"command",ctrl:"control",control:"control",opt:"option",option:"option",shift:"shift",alt:"option",super:"command"}).filter(([o])=>e.includes(o)).map(([,o])=>`${o} down`).join(", ")+"}":"{command down}";function k(e=!1){return[e?'tell application "Raycast" to activate':null,'tell application "Zen" to activate','tell application "System Events"',"  repeat 10 times",'    if frontmost of process "Zen" then exit repeat',"    delay 0.1","  end repeat","end tell"].filter(n=>!!n).join(`
`)}async function m(e){await s.Clipboard.copy(`${c[(0,s.getPreferenceValues)().searchEngine.toLowerCase()]}${e}`);let t=[k(!0),'tell application "System Events"',`  ${p()}`,"  delay 0.1",'  keystroke "a" using {command down}',"  key code 51",'  keystroke "v" using {command down}',"  key code 36","end tell"].join(`
`);await(0,u.runAppleScript)(t)}var E=async({searchText:e})=>{await m(e||"")},P=E;
