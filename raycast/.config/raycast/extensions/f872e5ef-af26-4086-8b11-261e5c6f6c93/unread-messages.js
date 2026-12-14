"use strict";var P=Object.defineProperty;var Me=Object.getOwnPropertyDescriptor;var Ie=Object.getOwnPropertyNames;var Se=Object.prototype.hasOwnProperty;var Pe=(e,t)=>{for(var s in t)P(e,s,{get:t[s],enumerable:!0})},Ae=(e,t,s,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Ie(t))!Se.call(e,r)&&r!==s&&P(e,r,{get:()=>t[r],enumerable:!(a=Me(t,r))||a.enumerable});return e};var be=e=>Ae(P({},"__esModule",{value:!0}),e);var De={};Pe(De,{default:()=>fe});module.exports=be(De);var p=require("@raycast/api"),le=require("@raycast/utils"),ge=require("react");var k=require("os"),l=require("@raycast/api"),b=require("@raycast/utils");function U(e,t){let s=e.toLowerCase(),a=0;return t.every(r=>{let n=s.indexOf(r,a);return n<0?!1:(a=n+r.length,!0)})}function j(e){return e.is_group?e.group_participants?.split(",").map(t=>t.trim()).filter(Boolean)??[]:[e.chat_identifier]}function Ee(e){if(!(typeof e!="string"||!e))return e.startsWith("iVBORw0KGgo")?`data:image/png;base64,${e}`:`data:image/jpeg;base64,${e}`}function Te(e){let t=[1,43],s=[134,132],a=e?.match(/.{1,2}/g)?.map(o=>parseInt(o,16))||[],r=-1;for(let o=0;o<a.length-1;o++)if(a[o]===t[0]&&a[o+1]===t[1]){r=o+2;break}if(r===-1)return"";let n=-1;for(let o=r;o<a.length-1;o++)if(a[o]===s[0]&&a[o+1]===s[1]){n=o;break}if(n===-1)return"";let c=a.slice(r,n),d;try{d=new TextDecoder().decode(new Uint8Array(c))}catch{d=new TextDecoder("utf-8",{fatal:!1}).decode(new Uint8Array(c))}return d.charCodeAt(0)<128?d=d.slice(1):d=d.slice(3),d}function E(e,t){return Te(e)||t||""}function F(e){try{let t=JSON.parse(e);return Array.isArray(t)?t.flatMap(s=>{if(!s||typeof s!="object")return[];let a=s;return typeof a.id!="number"&&typeof a.id!="string"?[]:[{id:String(a.id),filename:typeof a.filename=="string"?a.filename:null,name:typeof a.name=="string"?a.name:null,mimeType:typeof a.mimeType=="string"?a.mimeType:null,sizeBytes:typeof a.sizeBytes=="number"?a.sizeBytes:null}]}):[]}catch{return[]}}function W(e,t){if(e.is_group&&e.latest_message_guid&&!t)return`sms://open?message-guid=${encodeURIComponent(e.latest_message_guid)}`;let s=e.is_group?e.group_participants:e.chat_identifier,a=t?`&body=${encodeURIComponent(t)}`:"";return`sms://open?addresses=${s}${a}`}var A={audio:{icon:l.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:l.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:l.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:l.Icon.Document,text:"File",actionTitle:"Open File"}};function H(e){if(e.is_audio_message)return A.audio;if(e.attachment_mime_type){let[t]=e.attachment_mime_type.split("/");return A[t]||A.default}return null}function z({filterClause:e="",spamFilters:t="",chatIdentifierClause:s="",chatGuidClause:a="",beforeClause:r="",cursorClause:n="",snapshotClause:c="",fromClause:d="",toClause:o="",limit:m="50"}){let u="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)";return`
    SELECT
      message.ROWID AS row_id,
      chat.ROWID AS chat_row_id,
      chat.guid AS chat_guid,
      message.guid,
      CAST(${u} AS TEXT) AS date_nanoseconds,
      strftime('%Y-%m-%dT%H:%M:%fZ', datetime(
        ${u} / 1000000000 + strftime('%s', '2001-01-01'),
        'unixepoch'
      )) AS date,
      strftime('%Y-%m-%dT%H:%M:%fZ', datetime(
        message.date_read / 1000000000 + strftime('%s', '2001-01-01'),
        'unixepoch'
      )) AS date_read,
      message.is_from_me,
      message.is_audio_message,
      message.is_sent,
      message.is_read,
      chat.chat_identifier,
      chat.display_name,
      CASE
        WHEN chat.style = 43 AND chat.display_name IS NOT NULL AND chat.display_name != ''
        THEN chat.display_name
        ELSE NULL
      END as group_name,
      message.service,
      hex(message.attributedBody) as body,
      message.text as plain_text,
      CASE WHEN chat.style = 43 THEN 1 ELSE 0 END as is_group,
      CASE
        WHEN chat.style = 43 THEN GROUP_CONCAT(DISTINCT handle.id)
        ELSE handle.id
      END as group_participants,
      attachment.filename as attachment_filename,
      attachment.transfer_name as attachment_name,
      attachment.mime_type as attachment_mime_type,
      COALESCE((
        SELECT json_group_array(json_object(
          'id', message_attachment.ROWID,
          'filename', message_attachment.filename,
          'name', message_attachment.transfer_name,
          'mimeType', message_attachment.mime_type,
          'sizeBytes', message_attachment.total_bytes
        ))
        FROM message_attachment_join all_message_attachments
        JOIN attachment message_attachment ON all_message_attachments.attachment_id = message_attachment.ROWID
        WHERE all_message_attachments.message_id = message.ROWID
          AND message_attachment.filename IS NOT NULL
          AND message_attachment.filename NOT LIKE '%.pluginPayloadAttachment'
      ), '[]') AS attachments_json,
      hex(replied.attributedBody) as reply_body,
      replied.text as reply_plain_text
    FROM
      message
      JOIN chat_message_join ON message."ROWID" = chat_message_join.message_id
      JOIN chat ON chat_message_join.chat_id = chat."ROWID"
      LEFT JOIN chat_handle_join ON chat."ROWID" = chat_handle_join.chat_id
      LEFT JOIN handle ON chat_handle_join.handle_id = handle."ROWID"
      LEFT JOIN message_attachment_join ON message."ROWID" = message_attachment_join.message_id
      LEFT JOIN attachment ON message_attachment_join.attachment_id = attachment."ROWID"
      LEFT JOIN message replied ON message.reply_to_guid = replied.guid
    WHERE
      (message.attributedBody IS NOT NULL OR message.text IS NOT NULL OR attachment.filename IS NOT NULL)
      AND (
        message.associated_message_type IS NULL
        OR (
          message.associated_message_type != 1000
          AND message.associated_message_type NOT BETWEEN 2000 AND 2007
          AND message.associated_message_type NOT BETWEEN 3000 AND 3007
          AND message.associated_message_type != 4000
        )
      )
      ${e}
      ${t}
      ${s}
      ${a}
      ${r}
      ${n}
      ${c}
      ${d}
      ${o}
    GROUP BY
      message.ROWID,
      chat.ROWID
    ORDER BY
      ${u} DESC,
      message.ROWID DESC,
      chat.ROWID DESC
    LIMIT ${m}
  `}function J(e,t,s=!0){if(e.is_group){let r=e.group_photo_path?{source:e.group_photo_path.replace(/^~/,(0,k.homedir)()),mask:l.Image.Mask.Circle}:l.Icon.AddPerson,n=e.display_name||"Group Chat";return!e.display_name&&e.group_participants&&(n=e.group_participants.split(",").map(d=>{let o=d.trim(),m=t.get(o)||t.get(o.toLowerCase());return m?m.displayName||`${m.givenName} ${m.familyName}`.trim():d.trim()}).join(", ")),{displayName:n,avatar:r}}let a=t.get(e.chat_identifier)||t.get(e.chat_identifier.toLowerCase());if(a){let r=a.displayName||`${a.givenName} ${a.familyName}`.trim()||e.chat_identifier;if(e.is_from_me)return{displayName:r,avatar:{source:l.Icon.Reply,tintColor:l.Color.SecondaryText},contactId:a.id};let n=s?Ee(a.imageData):void 0,c=n?{source:n,mask:l.Image.Mask.Circle}:(0,b.getAvatarIcon)(r);return{displayName:r,avatar:c,phoneNumber:a.phoneNumbers[0]?.number,contactId:a.id}}return{displayName:e.chat_identifier,avatar:l.Icon.Person}}var de=require("os"),pe=require("path"),me=require("@raycast/api"),I=require("@raycast/utils"),g=require("react");var Q=require("@raycast/api"),G=require("path"),K=require("fs/promises"),Y=require("child_process");async function q(e,...t){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let s=(0,G.join)(Q.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,K.chmod)(s,"755"),new Promise((a,r)=>{let n=[e];for(let m of t)try{n.push(JSON.stringify(m,(u,C)=>C===void 0?null:C))}catch(u){r(new N("Failed to serialize input to JSON: "+u.message));return}let c=(0,Y.spawn)(s,n),d=[],o=[];c.stdout?.setEncoding("utf8"),c.stderr?.setEncoding("utf8"),c.stdout?.on("data",m=>{d.push(m)}),c.stderr?.on("data",m=>{o.push(m)}),c.on("exit",m=>{if(m===0)try{let u=d.join("").trim();u.length!=0?a(JSON.parse(u)):a(null)}catch(u){let C=new N("Failed to deserialize result from JSON: "+u.message);C.stdout=d.join("").trim(),C.stderr=o.join("").trim(),r(C)}else{let u=new N(o.join("").trim()||d.join("").trim()||"Could not get any data");u.stdout=d.join("").trim(),u.stderr=o.join("").trim(),r(u)}}),c.on("error",m=>{r(m)})})}async function V(e){return await q("fetchContactsForChatIdentifiers",e)}async function X(e){return await q("fetchContactPhotosForContactIds",e)}var N=class extends Error{constructor(t){super(t),this.name="SwiftError"}};var T={UNKNOWN_SENDER:1,SPAM:2};function O(){return{version:2,updatedAtEpochMs:0,byIdentifier:{},byContactId:{}}}function x(e){return[...e.matchedChatIdentifiers,...e.phoneNumbers.map(({number:t})=>t),...e.emailAddresses]}function w(e){let t=new Map;for(let s of e)for(let a of new Set(x(s)))typeof a!="string"||!a||(t.set(a,s),a.includes("@")&&t.set(a.toLowerCase(),s));return t}function Z(e,t){if(!t.size)return e;let s=new Map(e),a=new Map([...e.values()].map(n=>[n.id,n])),r=new Map;for(let n of new Set(t.values())){let c=a.get(n.id),d=c?.imageData&&!n.imageData?{...n,imageData:c.imageData}:n;r.set(n.id,d);for(let o of new Set([...x(c??n),...x(n)]))s.set(o,d),o.includes("@")&&s.set(o.toLowerCase(),d)}for(let[n,c]of s){let d=r.get(c.id);d&&s.set(n,d)}return s}function ee(e,t){let s=new Map(t.filter(n=>n.imageData).map(n=>[n.id,n.imageData]));if(!s.size)return e;let a=new Map,r=new Map;for(let[n,c]of e){let d=s.get(c.id);if(!d){r.set(n,c);continue}let o=a.get(c.id);o||(o={...c,imageData:d},a.set(c.id,o)),r.set(n,o)}return r}function xe(e){let t=O();t.updatedAtEpochMs=Date.now();for(let[s,a]of e){let r=a.displayName||`${a.givenName} ${a.familyName}`.trim();r&&(t.byIdentifier[s]={contactId:a.id,displayName:r}),a.imageData&&(t.byContactId[a.id]={imageData:a.imageData})}return t}function te(e,t){let s=xe(t);return{version:2,updatedAtEpochMs:s.updatedAtEpochMs,byIdentifier:{...e.byIdentifier,...s.byIdentifier},byContactId:{...e.byContactId,...s.byContactId}}}function ae(e){let t=new Map;for(let[s,a]of Object.entries(e.byIdentifier)){let r=t.get(a.contactId);r||(r={id:a.contactId,givenName:"",familyName:"",displayName:a.displayName,phoneNumbers:[],emailAddresses:[],matchedChatIdentifiers:[],imageData:e.byContactId[a.contactId]?.imageData??null},t.set(a.contactId,r)),r.matchedChatIdentifiers.push(s),s.includes("@")?r.emailAddresses.push(s):r.phoneNumbers.push({number:s,countryCode:null})}return w([...t.values()])}function M(e){return typeof e=="object"&&e!==null&&!Array.isArray(e)}function se(e){if(e)try{let t=JSON.parse(e);if(!M(t)||t.version!==1&&t.version!==2||!M(t.byIdentifier))return;let s={};for(let[r,n]of Object.entries(t.byIdentifier)){if(!r||!M(n)||typeof n.contactId!="string"||!n.contactId||typeof n.displayName!="string"||!n.displayName)return;s[r]={contactId:n.contactId,displayName:n.displayName}}let a={};if(t.version===2){if(!M(t.byContactId))return;for(let[r,n]of Object.entries(t.byContactId)){if(!r||!M(n)||typeof n.imageData!="string")return;n.imageData&&n.imageData.length<=98304&&(a[r]={imageData:n.imageData})}}return{version:2,updatedAtEpochMs:typeof t.updatedAtEpochMs=="number"?t.updatedAtEpochMs:0,byIdentifier:s,byContactId:a}}catch{return}}var ne=JSON.stringify;var re=require("@raycast/api");var Oe=400;var ie="contact-name-map-v1";function oe(){return new re.Cache({namespace:"open-chat",capacity:50*1024*1024})}function L(e){return se(e.get(ie))??O()}function we(e,t){let s=te(L(e),t);return e.set(ie,ne(s)),s}function ce(e,t=Oe){let s,a,r=()=>{s&&clearTimeout(s),s=void 0,a&&(we(e,a),a=void 0)},n=c=>{a=c,s&&clearTimeout(s),s=setTimeout(r,t)};return n.flush=r,n}var Le=(0,pe.resolve)((0,de.homedir)(),"Library/Messages/chat.db");function ue(e,t){let s=(0,g.useRef)(void 0),a=(0,g.useRef)(void 0),r=(0,g.useRef)(void 0);s.current||(s.current=oe(),a.current=L(s.current),r.current=ce(s.current));let[n,c]=(0,g.useState)(()=>ae(a.current));(0,g.useEffect)(()=>()=>r.current.flush(),[]);let{filterSpam:d=!1,filterUnknownSenders:o=!1,loadContactPhotos:m=!0}=(0,me.getPreferenceValues)(),u=t==="unread"?"AND message.is_read = 0 AND message.is_from_me = 0":t==="contacts"?"AND (chat.is_filtered IS NULL OR chat.is_filtered = 0)":t==="read"?"AND (message.is_read = 1 OR message.is_from_me = 1)":t==="me"?"AND message.is_from_me = 1":t==="audio"?"AND message.is_audio_message = 1":t==="attachments"?"AND attachment.filename IS NOT NULL AND attachment.filename NOT LIKE '%.pluginPayloadAttachment'":"",C=(0,g.useMemo)(()=>{let i=[d?`(chat.is_filtered IS NULL OR chat.is_filtered != ${T.SPAM})`:"",o?`(chat.is_filtered IS NULL OR chat.is_filtered != ${T.UNKNOWN_SENDER})`:""].filter(Boolean);return z({filterClause:u,spamFilters:i.length?`AND (${i.join(" AND ")})`:"",limit:"1000"})},[u,d,o]),{data:D,isLoading:he,permissionView:Ce,...ye}=(0,I.useSQL)(Le,C,{permissionPriming:"This is required to read your messages."}),S=(0,g.useMemo)(()=>D?.map(i=>{let f={chat_identifier:i.chat_identifier,is_from_me:!!i.is_from_me,is_group:!!i.is_group,display_name:i.group_name,group_participants:i.group_participants};return{message:i,info:f,body:E(i.body,i.plain_text),replyingTo:E(i.reply_body,i.reply_plain_text)||null}}),[D]),v=(0,g.useMemo)(()=>[...new Set(S?.flatMap(({info:i})=>j(i))??[])],[S]),{data:R}=(0,I.usePromise)(async i=>{let f=await V(i);return c(_=>{let y=Z(_,w(f));return r.current(y),y}),f},[v],{execute:!!(S&&v.length)}),B=(0,g.useMemo)(()=>[...new Set((R??[]).map(({id:i})=>i))],[R]);(0,I.usePromise)(async i=>{let f=await X(i);return c(_=>{let y=ee(_,f);return r.current(y),y}),f},[B],{execute:!!(m&&B.length)});let $=e?.toLowerCase().split(/\s+/).filter(Boolean);return{data:S?.map(({message:i,info:f,body:_,replyingTo:y})=>{let{avatar:_e,displayName:Ne}=J(f,n,m);return{...i,body:_,replyingTo:y,sender:i.chat_identifier,senderName:Ne,avatar:_e,is_from_me:!!i.is_from_me,is_audio_message:!!i.is_audio_message,is_sent:!!i.is_sent,is_read:i.is_sent?!0:!!i.is_read,attachments:F(i.attachments_json)}}).filter(i=>{if(!$?.length)return!0;let f=[i.body,i.senderName,i.sender,i.is_from_me?"me":"",i.is_read?"read":"unread",i.is_audio_message?"audio":"",i.attachment_mime_type?.split("/")].join(" ").toLowerCase();return U(f,$)}).slice(0,50),isLoading:he,permissionView:Ce,...ye}}var h=require("react/jsx-runtime");function fe(){let{data:e,isLoading:t,error:s}=ue(),a=(e?.filter(n=>!n.is_read)||[]).slice(0,50),r=!!(t&&a.length===0);return(0,ge.useEffect)(()=>{s&&s.message.includes("authorization")&&(0,le.showFailureToast)(s,{title:"Raycast needs full disk access to read your messages."})},[s]),(0,h.jsxs)(p.MenuBarExtra,{icon:p.Icon.Message,title:a.length>0?a.length.toString():void 0,isLoading:r,children:[a.length>0?a.map(n=>{let c=H(n);return(0,h.jsx)(p.MenuBarExtra.Item,{title:n.senderName,subtitle:c?c.text:n.body,onAction:async()=>await(0,p.open)(W(n))},n.guid)}):(0,h.jsx)(p.MenuBarExtra.Item,{title:"No unread messages"}),(0,h.jsxs)(p.MenuBarExtra.Section,{children:[(0,h.jsx)(p.MenuBarExtra.Item,{title:"Open Messages",icon:p.Icon.Message,onAction:async()=>await(0,p.open)("/System/Applications/Messages.app"),shortcut:p.Keyboard.Shortcut.Common.Open}),(0,h.jsx)(p.MenuBarExtra.Item,{title:"Send Message",icon:p.Icon.SpeechBubbleActive,onAction:async()=>await(0,p.launchCommand)({name:"send-message",type:p.LaunchType.UserInitiated}),shortcut:p.Keyboard.Shortcut.Common.New}),(0,h.jsx)(p.MenuBarExtra.Item,{title:"Configure Command",icon:p.Icon.Gear,onAction:p.openCommandPreferences,shortcut:{modifiers:["cmd","shift"],key:","}})]})]})}
