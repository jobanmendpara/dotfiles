"use strict";var A=Object.defineProperty;var Mt=Object.getOwnPropertyDescriptor;var St=Object.getOwnPropertyNames;var It=Object.prototype.hasOwnProperty;var At=(t,e)=>{for(var s in e)A(t,s,{get:e[s],enumerable:!0})},Pt=(t,e,s,a)=>{if(e&&typeof e=="object"||typeof e=="function")for(let r of St(e))!It.call(t,r)&&r!==s&&A(t,r,{get:()=>e[r],enumerable:!(a=Mt(e,r))||a.enumerable});return t};var Et=t=>Pt(A({},"__esModule",{value:!0}),t);var Lt={};At(Lt,{default:()=>ft});module.exports=Et(Lt);var p=require("@raycast/api"),lt=require("@raycast/utils"),gt=require("react");var k=require("os"),l=require("@raycast/api"),E=require("@raycast/utils");function U(t,e){let s=t.toLowerCase(),a=0;return e.every(r=>{let n=s.indexOf(r,a);return n<0?!1:(a=n+r.length,!0)})}function j(t){return t.is_group?t.group_participants?.split(",").map(e=>e.trim()).filter(Boolean)??[]:[t.chat_identifier]}function bt(t){if(!(typeof t!="string"||!t))return t.startsWith("iVBORw0KGgo")?`data:image/png;base64,${t}`:`data:image/jpeg;base64,${t}`}function Tt(t){let e=[1,43],s=[134,132],a=t?.match(/.{1,2}/g)?.map(o=>parseInt(o,16))||[],r=-1;for(let o=0;o<a.length-1;o++)if(a[o]===e[0]&&a[o+1]===e[1]){r=o+2;break}if(r===-1)return"";let n=-1;for(let o=r;o<a.length-1;o++)if(a[o]===s[0]&&a[o+1]===s[1]){n=o;break}if(n===-1)return"";let c=a.slice(r,n),d;try{d=new TextDecoder().decode(new Uint8Array(c))}catch{d=new TextDecoder("utf-8",{fatal:!1}).decode(new Uint8Array(c))}return d.charCodeAt(0)<128?d=d.slice(1):d=d.slice(3),d}function b(t,e){return Tt(t)||e||""}function F(t){try{let e=JSON.parse(t);return Array.isArray(e)?e.flatMap(s=>{if(!s||typeof s!="object")return[];let a=s;return typeof a.id!="number"&&typeof a.id!="string"?[]:[{id:String(a.id),filename:typeof a.filename=="string"?a.filename:null,name:typeof a.name=="string"?a.name:null,mimeType:typeof a.mimeType=="string"?a.mimeType:null,sizeBytes:typeof a.sizeBytes=="number"?a.sizeBytes:null}]}):[]}catch{return[]}}function W(t,e){if(t.is_group&&t.latest_message_guid&&!e)return`sms://open?message-guid=${encodeURIComponent(t.latest_message_guid)}`;let s=t.is_group?t.group_participants:t.chat_identifier,a=e?`&body=${encodeURIComponent(e)}`:"";return`sms://open?addresses=${s}${a}`}var P={audio:{icon:l.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:l.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:l.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:l.Icon.Document,text:"File",actionTitle:"Open File"}};function H(t){if(t.is_audio_message)return P.audio;if(t.attachment_mime_type){let[e]=t.attachment_mime_type.split("/");return P[e]||P.default}return null}function z({filterClause:t="",spamFilters:e="",chatIdentifierClause:s="",chatGuidClause:a="",beforeClause:r="",cursorClause:n="",snapshotClause:c="",fromClause:d="",toClause:o="",limit:m="50"}){let u="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)";return`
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
      ${t}
      ${e}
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
  `}function J(t,e,s=!0){if(t.is_group){let r=t.group_photo_path?{source:t.group_photo_path.replace(/^~/,(0,k.homedir)()),mask:l.Image.Mask.Circle}:l.Icon.AddPerson,n=t.display_name||"Group Chat";return!t.display_name&&t.group_participants&&(n=t.group_participants.split(",").map(d=>{let o=d.trim(),m=e.get(o)||e.get(o.toLowerCase());return m?m.displayName||`${m.givenName} ${m.familyName}`.trim():d.trim()}).join(", ")),{displayName:n,avatar:r}}let a=e.get(t.chat_identifier)||e.get(t.chat_identifier.toLowerCase());if(a){let r=a.displayName||`${a.givenName} ${a.familyName}`.trim()||t.chat_identifier;if(t.is_from_me)return{displayName:r,avatar:{source:l.Icon.Reply,tintColor:l.Color.SecondaryText},contactId:a.id};let n=s?bt(a.imageData):void 0,c=n?{source:n,mask:l.Image.Mask.Circle}:(0,E.getAvatarIcon)(r);return{displayName:r,avatar:c,phoneNumber:a.phoneNumbers[0]?.number,contactId:a.id}}return{displayName:t.chat_identifier,avatar:l.Icon.Person}}var dt=require("os"),pt=require("path"),mt=require("@raycast/api"),S=require("@raycast/utils"),g=require("react");var Q=require("@raycast/api"),G=require("path"),K=require("fs/promises"),Y=require("child_process");async function q(t,...e){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let s=(0,G.join)(Q.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,K.chmod)(s,"755"),new Promise((a,r)=>{let n=[t];for(let m of e)try{n.push(JSON.stringify(m,(u,h)=>h===void 0?null:h))}catch(u){r(new N("Failed to serialize input to JSON: "+u.message));return}let c=(0,Y.spawn)(s,n),d=[],o=[];c.stdout?.on("data",m=>{d.push(m.toString())}),c.stderr?.on("data",m=>{o.push(m.toString())}),c.on("exit",m=>{if(m===0)try{let u=d.join("").trim();u.length!=0?a(JSON.parse(u)):a(null)}catch(u){let h=new N("Failed to deserialize result from JSON: "+u.message);h.stdout=d.join("").trim(),h.stderr=o.join("").trim(),r(h)}else{let u=new N(o.join("").trim()||d.join("").trim()||"Could not get any data");u.stdout=d.join("").trim(),u.stderr=o.join("").trim(),r(u)}}),c.on("error",m=>{r(m)})})}async function V(t){return await q("fetchContactsForChatIdentifiers",t)}async function X(t){return await q("fetchContactPhotosForContactIds",t)}var N=class extends Error{constructor(e){super(e),this.name="SwiftError"}};var T={UNKNOWN_SENDER:1,SPAM:2};function w(){return{version:2,updatedAtEpochMs:0,byIdentifier:{},byContactId:{}}}function O(t){return[...t.matchedChatIdentifiers,...t.phoneNumbers.map(({number:e})=>e),...t.emailAddresses]}function x(t){let e=new Map;for(let s of t)for(let a of new Set(O(s)))typeof a!="string"||!a||(e.set(a,s),a.includes("@")&&e.set(a.toLowerCase(),s));return e}function Z(t,e){if(!e.size)return t;let s=new Map(t),a=new Map([...t.values()].map(n=>[n.id,n])),r=new Map;for(let n of new Set(e.values())){let c=a.get(n.id),d=c?.imageData&&!n.imageData?{...n,imageData:c.imageData}:n;r.set(n.id,d);for(let o of new Set([...O(c??n),...O(n)]))s.set(o,d),o.includes("@")&&s.set(o.toLowerCase(),d)}for(let[n,c]of s){let d=r.get(c.id);d&&s.set(n,d)}return s}function tt(t,e){let s=new Map(e.filter(n=>n.imageData).map(n=>[n.id,n.imageData]));if(!s.size)return t;let a=new Map,r=new Map;for(let[n,c]of t){let d=s.get(c.id);if(!d){r.set(n,c);continue}let o=a.get(c.id);o||(o={...c,imageData:d},a.set(c.id,o)),r.set(n,o)}return r}function Ot(t){let e=w();e.updatedAtEpochMs=Date.now();for(let[s,a]of t){let r=a.displayName||`${a.givenName} ${a.familyName}`.trim();r&&(e.byIdentifier[s]={contactId:a.id,displayName:r}),a.imageData&&(e.byContactId[a.id]={imageData:a.imageData})}return e}function et(t,e){let s=Ot(e);return{version:2,updatedAtEpochMs:s.updatedAtEpochMs,byIdentifier:{...t.byIdentifier,...s.byIdentifier},byContactId:{...t.byContactId,...s.byContactId}}}function at(t){let e=new Map;for(let[s,a]of Object.entries(t.byIdentifier)){let r=e.get(a.contactId);r||(r={id:a.contactId,givenName:"",familyName:"",displayName:a.displayName,phoneNumbers:[],emailAddresses:[],matchedChatIdentifiers:[],imageData:t.byContactId[a.contactId]?.imageData??null},e.set(a.contactId,r)),r.matchedChatIdentifiers.push(s),s.includes("@")?r.emailAddresses.push(s):r.phoneNumbers.push({number:s,countryCode:null})}return x([...e.values()])}function M(t){return typeof t=="object"&&t!==null&&!Array.isArray(t)}function st(t){if(t)try{let e=JSON.parse(t);if(!M(e)||e.version!==1&&e.version!==2||!M(e.byIdentifier))return;let s={};for(let[r,n]of Object.entries(e.byIdentifier)){if(!r||!M(n)||typeof n.contactId!="string"||!n.contactId||typeof n.displayName!="string"||!n.displayName)return;s[r]={contactId:n.contactId,displayName:n.displayName}}let a={};if(e.version===2){if(!M(e.byContactId))return;for(let[r,n]of Object.entries(e.byContactId)){if(!r||!M(n)||typeof n.imageData!="string")return;n.imageData&&n.imageData.length<=98304&&(a[r]={imageData:n.imageData})}}return{version:2,updatedAtEpochMs:typeof e.updatedAtEpochMs=="number"?e.updatedAtEpochMs:0,byIdentifier:s,byContactId:a}}catch{return}}var nt=JSON.stringify;var rt=require("@raycast/api");var wt=400;var it="contact-name-map-v1";function ot(){return new rt.Cache({namespace:"open-chat",capacity:50*1024*1024})}function D(t){return st(t.get(it))??w()}function xt(t,e){let s=et(D(t),e);return t.set(it,nt(s)),s}function ct(t,e=wt){let s,a,r=()=>{s&&clearTimeout(s),s=void 0,a&&(xt(t,a),a=void 0)},n=c=>{a=c,s&&clearTimeout(s),s=setTimeout(r,e)};return n.flush=r,n}var Dt=(0,pt.resolve)((0,dt.homedir)(),"Library/Messages/chat.db");function ut(t,e){let s=(0,g.useRef)(void 0),a=(0,g.useRef)(void 0),r=(0,g.useRef)(void 0);s.current||(s.current=ot(),a.current=D(s.current),r.current=ct(s.current));let[n,c]=(0,g.useState)(()=>at(a.current));(0,g.useEffect)(()=>()=>r.current.flush(),[]);let{filterSpam:d=!1,filterUnknownSenders:o=!1,loadContactPhotos:m=!0}=(0,mt.getPreferenceValues)(),u=e==="unread"?"AND message.is_read = 0 AND message.is_from_me = 0":e==="contacts"?"AND (chat.is_filtered IS NULL OR chat.is_filtered = 0)":e==="read"?"AND (message.is_read = 1 OR message.is_from_me = 1)":e==="me"?"AND message.is_from_me = 1":e==="audio"?"AND message.is_audio_message = 1":e==="attachments"?"AND attachment.filename IS NOT NULL AND attachment.filename NOT LIKE '%.pluginPayloadAttachment'":"",h=(0,g.useMemo)(()=>{let i=[d?`(chat.is_filtered IS NULL OR chat.is_filtered != ${T.SPAM})`:"",o?`(chat.is_filtered IS NULL OR chat.is_filtered != ${T.UNKNOWN_SENDER})`:""].filter(Boolean);return z({filterClause:u,spamFilters:i.length?`AND (${i.join(" AND ")})`:"",limit:"1000"})},[u,d,o]),{data:L,isLoading:Ct,permissionView:ht,...yt}=(0,S.useSQL)(Dt,h,{permissionPriming:"This is required to read your messages."}),I=(0,g.useMemo)(()=>L?.map(i=>{let f={chat_identifier:i.chat_identifier,is_from_me:!!i.is_from_me,is_group:!!i.is_group,display_name:i.group_name,group_participants:i.group_participants};return{message:i,info:f,body:b(i.body,i.plain_text),replyingTo:b(i.reply_body,i.reply_plain_text)||null}}),[L]),v=(0,g.useMemo)(()=>[...new Set(I?.flatMap(({info:i})=>j(i))??[])],[I]),{data:R}=(0,S.usePromise)(async i=>{let f=await V(i);return c(_=>{let y=Z(_,x(f));return r.current(y),y}),f},[v],{execute:!!(I&&v.length)}),B=(0,g.useMemo)(()=>[...new Set((R??[]).map(({id:i})=>i))],[R]);(0,S.usePromise)(async i=>{let f=await X(i);return c(_=>{let y=tt(_,f);return r.current(y),y}),f},[B],{execute:!!(m&&B.length)});let $=t?.toLowerCase().split(/\s+/).filter(Boolean);return{data:I?.map(({message:i,info:f,body:_,replyingTo:y})=>{let{avatar:_t,displayName:Nt}=J(f,n,m);return{...i,body:_,replyingTo:y,sender:i.chat_identifier,senderName:Nt,avatar:_t,is_from_me:!!i.is_from_me,is_audio_message:!!i.is_audio_message,is_sent:!!i.is_sent,is_read:i.is_sent?!0:!!i.is_read,attachments:F(i.attachments_json)}}).filter(i=>{if(!$?.length)return!0;let f=[i.body,i.senderName,i.sender,i.is_from_me?"me":"",i.is_read?"read":"unread",i.is_audio_message?"audio":"",i.attachment_mime_type?.split("/")].join(" ").toLowerCase();return U(f,$)}).slice(0,50),isLoading:Ct,permissionView:ht,...yt}}var C=require("react/jsx-runtime");function ft(){let{data:t,isLoading:e,error:s}=ut(),a=(t?.filter(n=>!n.is_read)||[]).slice(0,50),r=!!(e&&a.length===0);return(0,gt.useEffect)(()=>{s&&s.message.includes("authorization")&&(0,lt.showFailureToast)(s,{title:"Raycast needs full disk access to read your messages."})},[s]),(0,C.jsxs)(p.MenuBarExtra,{icon:p.Icon.Message,title:a.length>0?a.length.toString():void 0,isLoading:r,children:[a.length>0?a.map(n=>{let c=H(n);return(0,C.jsx)(p.MenuBarExtra.Item,{title:n.senderName,subtitle:c?c.text:n.body,onAction:async()=>await(0,p.open)(W(n))},n.guid)}):(0,C.jsx)(p.MenuBarExtra.Item,{title:"No unread messages"}),(0,C.jsxs)(p.MenuBarExtra.Section,{children:[(0,C.jsx)(p.MenuBarExtra.Item,{title:"Open Messages",icon:p.Icon.Message,onAction:async()=>await(0,p.open)("/System/Applications/Messages.app"),shortcut:p.Keyboard.Shortcut.Common.Open}),(0,C.jsx)(p.MenuBarExtra.Item,{title:"Send Message",icon:p.Icon.SpeechBubbleActive,onAction:async()=>await(0,p.launchCommand)({name:"send-message",type:p.LaunchType.UserInitiated}),shortcut:p.Keyboard.Shortcut.Common.New}),(0,C.jsx)(p.MenuBarExtra.Item,{title:"Configure Command",icon:p.Icon.Gear,onAction:p.openCommandPreferences,shortcut:{modifiers:["cmd","shift"],key:","}})]})]})}
