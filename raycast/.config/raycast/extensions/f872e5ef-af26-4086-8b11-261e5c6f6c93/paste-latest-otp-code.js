"use strict";var _=Object.defineProperty;var R=Object.getOwnPropertyDescriptor;var L=Object.getOwnPropertyNames;var w=Object.prototype.hasOwnProperty;var M=(t,e)=>{for(var i in e)_(t,i,{get:e[i],enumerable:!0})},D=(t,e,i,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of L(e))!w.call(t,r)&&r!==i&&_(t,r,{get:()=>e[r],enumerable:!(n=R(e,r))||n.enumerable});return t};var P=t=>D(_({},"__esModule",{value:!0}),t);var U={};M(U,{default:()=>x});module.exports=P(U);var S=require("os"),C=require("path"),s=require("@raycast/api"),d=require("@raycast/utils");var l=require("@raycast/api"),N=require("@raycast/utils");function $(t){let e=[1,43],i=[134,132],n=t?.match(/.{1,2}/g)?.map(a=>parseInt(a,16))||[],r=-1;for(let a=0;a<n.length-1;a++)if(n[a]===e[0]&&n[a+1]===e[1]){r=a+2;break}if(r===-1)return"";let o=-1;for(let a=r;a<n.length-1;a++)if(n[a]===i[0]&&n[a+1]===i[1]){o=a;break}if(o===-1)return"";let m=n.slice(r,o),c;try{c=new TextDecoder().decode(new Uint8Array(m))}catch{c=new TextDecoder("utf-8",{fatal:!1}).decode(new Uint8Array(m))}return c.charCodeAt(0)<128?c=c.slice(1):c=c.slice(3),c}function v(t,e){return $(t)||e||""}function E(t){for(let e of t){let i=W(v(e.body,e.text));if(i)return{otp:i,message:e}}return null}var H={audio:{icon:l.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:l.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:l.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:l.Icon.Document,text:"File",actionTitle:"Open File"}};function W(t){let e=/\b(?:code|passcode|otp|pin|verification|one[- ]time)(?:\s+for\s+(?:(?:your|the|this)\s+)?account)?(?:\s+is)?[\s:=#-]*$/i,i=/^\s+(?:is\s+)?(?:your|the)\s+(?:(?:one[- ]time|verification|security)\s+)*(?:code|passcode|otp|pin)\b/i,n=/\b(?:use|enter|is)[\s:=#-]*$/i,r=/^[ \t]+\d{1,3}(?::[0-5]\d\b|[ \t-]*(?:s|secs?|seconds?|m|mins?|minutes?|h|hrs?|hours?|days?)\b)/i,o=/\b(?:ending\s+(?:in|with)|last\s+(?:4|four)(?:\s+digits)?|acct\.?|account|ref\.?|reference|call|phone|tel\.?)(?:\s+(?:number|no\.?|is))?[\s:#*•(-]*$/i,m=null,c=-1;for(let a of t.matchAll(/\b\d+(?:(?:[-./+]|\)[ \t]*|[ \t]+)\d+)*\b/g)){let[y]=a,g=t.slice(0,a.index),h=e.test(g),T=n.test(g),[O]=y.split(/[ \t]/,1),b=t.slice(a.index+O.length),p=(h||T)&&r.test(b)?O:y;if(!/^(?:\d{4,10}|\d{3,}-\d{3,})$/.test(p))continue;let f=p.replace("-","");if(f.length>10)continue;let A=t.slice(a.index+p.length);if(g.endsWith("+")||!h&&o.test(g))continue;let u=h||i.test(A)?2:T?1:0;u===0&&/^\d{3}-\d{4}$/.test(p)||(u>c||u===c&&f.length>=(m?.length??0))&&(m=f,c=u)}return m}var F=(0,C.resolve)((0,S.homedir)(),"Library/Messages/chat.db"),I=15,k=978307200,B=`
on run argv
  set theCode to item 1 of argv
  tell application "System Events"
    repeat with theChar in characters of theCode
      keystroke (theChar as text)
      delay 0.05
    end repeat
  end tell
end run
`;async function x(){let{pasteMethod:t="paste"}=(0,s.getPreferenceValues)(),e;try{let o=new Date(Date.now()-I*60*1e3),c=`
      SELECT
        hex(message.attributedBody) AS body,
        message.text AS text,
        handle.id AS sender
      FROM
        message
        LEFT JOIN handle ON message.handle_id = handle."ROWID"
      WHERE
        message.date / 1000000000 > ${Math.floor(o.getTime()/1e3)-k}
      ORDER BY
        message.date DESC
      LIMIT 50;
    `;e=await(0,d.executeSQL)(F,c)}catch(o){if(o instanceof Error&&o.name==="PermissionError"){await(0,s.showToast)({style:s.Toast.Style.Failure,title:"Failed to read messages",message:"Raycast needs full disk access.",primaryAction:{title:"Open System Settings \u2192 Privacy",onAction:async m=>{await(0,s.open)("x-apple.systempreferences:com.apple.preference.security?Privacy_AllFiles"),m.hide()}}});return}await(0,d.showFailureToast)(o,{title:"Failed to read messages"});return}if(e.length===0){await(0,s.showToast)({style:s.Toast.Style.Failure,title:`No messages in the last ${I} minutes`});return}let i=E(e);if(!i){let o=e[0].sender??"unknown sender";await(0,s.showToast)({style:s.Toast.Style.Failure,title:"No OTP code found",message:`Checked ${e.length} recent message${e.length===1?"":"s"}, latest from ${o}`});return}let{otp:n}=i,r=!1;try{await s.Clipboard.copy(n,{concealed:!0}),r=!0,t==="copy"?await(0,s.showHUD)("Copied OTP code"):t==="type"?(await(0,s.closeMainWindow)(),await(0,d.runAppleScript)(B,[n]),await(0,s.showHUD)("Typed OTP code")):(await s.Clipboard.paste(n),await(0,s.showHUD)("Pasted OTP code"))}catch(o){await(0,d.showFailureToast)(o,{title:r?`Copied OTP code, but couldn't ${t==="type"?"type":"paste"} it`:"Failed to copy OTP code"})}}
