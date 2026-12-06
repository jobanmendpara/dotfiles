"use strict";var m=Object.defineProperty;var p=Object.getOwnPropertyDescriptor;var h=Object.getOwnPropertyNames;var _=Object.prototype.hasOwnProperty;var f=(e,t)=>{for(var a in t)m(e,a,{get:t[a],enumerable:!0})},y=(e,t,a,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of h(t))!_.call(e,s)&&s!==a&&m(e,s,{get:()=>t[s],enumerable:!(i=p(t,s))||i.enumerable});return e};var N=e=>y(m({},"__esModule",{value:!0}),e);var b={};f(b,{confirmation:()=>E,default:()=>T});module.exports=N(b);var n=require("@raycast/api"),r=require("@raycast/utils");async function I(){return await(0,r.runAppleScript)(`
    tell application "System Events"
      return (count of (every process whose name is "Messages")) > 0
    end tell
    `)==="true"}async function O(){await(0,r.runAppleScript)(`
    tell application "Messages"
      quit
    end tell
    `)}async function g({address:e,text:t,service_name:a,group_name:i,chat_guid:s}){if(typeof e!="string"||!e.trim())return"Error: Invalid recipient address.";let d=await I(),l=s||i||e,u=s?["set targetRecipient to first chat whose id is recipientId"]:i?["set targetRecipient to chat recipientId"]:(a==="auto"?["iMessage","SMS"]:[a]).map(c=>`
        set targetService to (service 1 whose service type = ${c==="iMessage"?"iMessage":"SMS"})
        set targetRecipient to participant recipientId of targetService
    `),o="Error: Could not find a Messages service for this recipient.";for(let c of u)if(o=await(0,r.runAppleScript)(`
    on run {recipientId, messageText}
      tell application "Messages"
        try
          ${c}
          send messageText to targetRecipient
          return "Success"
        on error errMsg
          return "Error: " & errMsg
        end try
      end tell
    end run
    `,[l,t]),o==="Success")break;return o==="Success"&&!d&&await O(),o}var S={audio:{icon:n.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:n.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:n.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:n.Icon.Document,text:"File",actionTitle:"Open File"}};async function T(e){if(!e.chat_guid&&!e.chat_identifier)throw new Error("A chat_guid or chat_identifier is required.");let t=await g({address:e.chat_identifier??e.chat_guid??"",text:e.text,service_name:e.service_name,group_name:e.group_name,chat_guid:e.chat_guid});if(t!=="Success")throw new Error(t.replace(/^Error:\s*/,""));return"Message sent"}var E=async e=>{let t=[{name:"Name",value:e.displayName},{name:"Text",value:e.text}];return e.phoneNumber&&t.push({name:"Phone Number",value:e.phoneNumber}),e.chat_guid?t.push({name:"Chat",value:e.chat_guid}):e.chat_identifier&&t.push({name:"Recipient",value:e.chat_identifier}),{info:t}};0&&(module.exports={confirmation});
