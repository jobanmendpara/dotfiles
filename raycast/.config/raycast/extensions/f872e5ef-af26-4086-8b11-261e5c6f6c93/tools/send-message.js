"use strict";var d=Object.defineProperty;var _=Object.getOwnPropertyDescriptor;var h=Object.getOwnPropertyNames;var f=Object.prototype.hasOwnProperty;var y=(e,t)=>{for(var s in t)d(e,s,{get:t[s],enumerable:!0})},N=(e,t,s,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of h(t))!f.call(e,a)&&a!==s&&d(e,a,{get:()=>t[a],enumerable:!(n=_(t,a))||n.enumerable});return e};var I=e=>N(d({},"__esModule",{value:!0}),e);var C={};y(C,{confirmation:()=>S,default:()=>T});module.exports=I(C);var r=require("@raycast/api"),o=require("@raycast/utils");async function O(){return await(0,o.runAppleScript)(`
    tell application "System Events"
      return (count of (every process whose name is "Messages")) > 0
    end tell
    `)==="true"}async function E(){await(0,o.runAppleScript)(`
    tell application "Messages"
      quit
    end tell
    `)}async function u({address:e,text:t,service_name:s,group_name:n,chat_guid:a}){if(typeof e!="string"||!e.trim())return"Error: Invalid recipient address.";let l=await O(),c=i=>i.replace(/\\/g,"\\\\").replace(/"/g,'\\"'),g=c(t),p=a?[`
    tell application "Messages"
      try
        set targetChat to first chat whose id is "${c(a)}"
        send "${g}" to targetChat
        return "Success"
      on error errMsg
        return "Error: " & errMsg
      end try
    end tell
    `]:n?[`
    tell application "Messages"
      try
        set targetChat to chat "${c(n)}"
        send "${g}" to targetChat
        return "Success"
      on error errMsg
        return "Error: " & errMsg
      end try
    end tell
    `]:(s==="auto"?["iMessage","SMS"]:[s]).map(i=>`
    tell application "Messages"
      try
        set targetService to (service 1 whose service type = ${i})
        set targetBuddy to participant "${c(e)}" of targetService
        send "${g}" to targetBuddy
        return "Success"
      on error errMsg
        return "Error: " & errMsg
      end try
    end tell
    `),m="Error: Could not find a Messages service for this recipient.";for(let i of p)if(m=await(0,o.runAppleScript)(i),m==="Success")break;return m==="Success"&&!l&&await E(),m}var A={audio:{icon:r.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:r.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:r.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:r.Icon.Document,text:"File",actionTitle:"Open File"}};async function T(e){if(!e.chat_guid&&!e.chat_identifier)throw new Error("A chat_guid or chat_identifier is required.");let t=await u({address:e.chat_identifier??e.chat_guid??"",text:e.text,service_name:e.service_name,group_name:e.group_name,chat_guid:e.chat_guid});if(t!=="Success")throw new Error(t.replace(/^Error:\s*/,""));return"Message sent"}var S=async e=>{let t=[{name:"Name",value:e.displayName},{name:"Text",value:e.text}];return e.phoneNumber&&t.push({name:"Phone Number",value:e.phoneNumber}),e.chat_guid?t.push({name:"Chat",value:e.chat_guid}):e.chat_identifier&&t.push({name:"Recipient",value:e.chat_identifier}),{info:t}};0&&(module.exports={confirmation});
