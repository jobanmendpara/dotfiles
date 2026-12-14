"use strict";var R=Object.defineProperty;var de=Object.getOwnPropertyDescriptor;var ce=Object.getOwnPropertyNames;var me=Object.prototype.hasOwnProperty;var ue=(e,t)=>{for(var a in t)R(e,a,{get:t[a],enumerable:!0})},ge=(e,t,a,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of ce(t))!me.call(e,n)&&n!==a&&R(e,n,{get:()=>t[n],enumerable:!(i=de(t,n))||i.enumerable});return e};var le=e=>ge(R({},"__esModule",{value:!0}),e);var ve={};ue(ve,{default:()=>re});module.exports=le(ve);var x=require("node:crypto"),J=require("node:os"),H=require("node:path"),Y=require("@raycast/utils");var j=require("@raycast/api"),W=require("path"),k=require("fs/promises"),B=require("child_process");async function pe(e,...t){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let a=(0,W.join)(j.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,k.chmod)(a,"755"),new Promise((i,n)=>{let r=[e];for(let s of t)try{r.push(JSON.stringify(s,(d,g)=>g===void 0?null:g))}catch(d){n(new S("Failed to serialize input to JSON: "+d.message));return}let u=(0,B.spawn)(a,r),c=[],m=[];u.stdout?.setEncoding("utf8"),u.stderr?.setEncoding("utf8"),u.stdout?.on("data",s=>{c.push(s)}),u.stderr?.on("data",s=>{m.push(s)}),u.on("exit",s=>{if(s===0)try{let d=c.join("").trim();d.length!=0?i(JSON.parse(d)):i(null)}catch(d){let g=new S("Failed to deserialize result from JSON: "+d.message);g.stdout=c.join("").trim(),g.stderr=m.join("").trim(),n(g)}else{let d=new S(m.join("").trim()||c.join("").trim()||"Could not get any data");d.stdout=c.join("").trim(),d.stderr=m.join("").trim(),n(d)}}),u.on("error",s=>{n(s)})})}async function F(e){return await pe("fetchContactsForChatIdentifiers",e)}var S=class extends Error{constructor(t){super(t),this.name="SwiftError"}};function fe(e){return[...e.matchedChatIdentifiers,...e.phoneNumbers.map(({number:t})=>t),...e.emailAddresses]}function U(e){let t=new Map;for(let a of e)for(let i of new Set(fe(a)))typeof i!="string"||!i||(t.set(i,a),i.includes("@")&&t.set(i.toLowerCase(),a));return t}var _e=require("@raycast/api");var he=(0,H.resolve)((0,J.homedir)(),"Library/Messages/chat.db"),h="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)",b="(message.associated_message_type IS NULL OR (message.associated_message_type != 1000 AND message.associated_message_type NOT BETWEEN 2000 AND 2007 AND message.associated_message_type NOT BETWEEN 3000 AND 3007 AND message.associated_message_type != 4000))",z=9783072e5;function w(e){return`'${e.replace(/'/g,"''")}'`}async function C(e){return await(0,Y.executeSQL)(he,e)??[]}function y(e){return e.normalize("NFD").replace(new RegExp("\\p{Diacritic}","gu"),"").toLowerCase()}function D(e){return e.replace(/\D/g,"")}function E(e){return(BigInt(Math.trunc(e-z))*1000000n).toString()}function T(e){return Number(BigInt(e)/1000000n)+z}var ye=new Intl.DateTimeFormat("en-US",{weekday:"short"});function O(e){return String(e).padStart(2,"0")}function P(e){let t=new Date(e);return`${ye.format(t)} ${t.getFullYear()}-${O(t.getMonth()+1)}-${O(t.getDate())} ${O(t.getHours())}:${O(t.getMinutes())}`}function G(){return{now:P(Date.now()),timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}}async function M(e){let t=[...new Set([...e].filter(n=>!!n))],a=new Map;if(t.length>0)try{let n=await F(t);a=U(n)}catch{a=new Map}let i=n=>a.get(n)??a.get(n.toLowerCase());return{name(n){if(!n)return"Unknown";let r=i(n),u=r?[r.givenName,r.familyName].filter(Boolean).join(" "):"";return r?.displayName||u||n},contactId(n){return n?i(n)?.id:void 0}}}var gt=300*1e3;function q(e,t){let a=(0,x.createHash)("sha256").update(JSON.stringify(t)).digest("hex").slice(0,16);return Buffer.from(JSON.stringify({...e,fingerprint:a})).toString("base64url")}function K(e,t){let a;try{a=JSON.parse(Buffer.from(e,"base64url").toString("utf8"))}catch{a=void 0}let i=(0,x.createHash)("sha256").update(JSON.stringify(t)).digest("hex").slice(0,16);if(!a||a.fingerprint!==i)throw new Error("Invalid cursor. Use the nextCursor from a previous call with the same filters.");return a}var Ce=2e3,$=6;async function X(){let e=await C(`
    SELECT
      chat.ROWID AS row_id,
      chat.guid AS guid,
      chat.chat_identifier AS chat_identifier,
      NULLIF(chat.display_name, '') AS display_name,
      chat.style AS style,
      chat.service_name AS service_name,
      (SELECT GROUP_CONCAT(handle.id, char(31)) FROM chat_handle_join JOIN handle ON handle.ROWID = chat_handle_join.handle_id WHERE chat_handle_join.chat_id = chat.ROWID) AS handles,
      CAST((SELECT MAX(cmj.message_date) FROM chat_message_join cmj WHERE cmj.chat_id = chat.ROWID) AS TEXT) AS last_date,
      (SELECT COUNT(*) FROM chat_message_join JOIN message ON message.ROWID = chat_message_join.message_id
        WHERE chat_message_join.chat_id = chat.ROWID AND message.is_from_me = 0 AND message.is_read = 0 AND message.item_type = 0 AND ${b}) AS unread_count
    FROM chat
    WHERE chat.chat_identifier IS NOT NULL AND chat.chat_identifier != ''
    ORDER BY last_date DESC
    LIMIT ${Ce}
  `),t=e.flatMap(r=>[...r.handles?.split("")??[],...r.style===43?[]:[r.chat_identifier]]),a=await M(t),i=[],n=new Map;for(let r of e){let u=r.style===43,c=r.handles?.split("").filter(Boolean)??[],m=r.last_date&&r.last_date!=="0"?T(r.last_date):0,s=r.service_name??"iMessage";if(u){let f=c.map(A=>a.name(A)),_=f.slice(0,$).join(", "),p=f.length>$?` +${f.length-$}`:"";i.push({rowIds:[r.row_id],guids:[r.guid],guid:r.guid,identifier:r.chat_identifier,type:"group",service:s,name:r.display_name??(_?`${_}${p}`:r.chat_identifier),participants:f,handles:c,lastDateMs:m,unreadCount:r.unread_count});continue}let d=a.contactId(r.chat_identifier),g=d??`handle:${r.chat_identifier}`,o=n.get(g);if(o){o.rowIds.push(r.row_id),o.guids.push(r.guid),o.handles.push(r.chat_identifier),o.unreadCount+=r.unread_count;continue}let l={rowIds:[r.row_id],guids:[r.guid],guid:r.guid,identifier:r.chat_identifier,type:"direct",service:s,name:a.name(r.chat_identifier),participants:[],handles:[r.chat_identifier],contactId:d,lastDateMs:m,unreadCount:r.unread_count};n.set(g,l),i.push(l)}return i}function Ne(e){return y([e.name,e.identifier,...e.participants,...e.handles,...e.guids].join(" "))}function Ae(e,t,a,i){if(e.guids.includes(t.trim()))return 4;let n=D(t);if(n.length>=7&&e.handles.some(c=>D(c).endsWith(n.slice(-9))))return 3;let r=y(e.name);if(r===a||e.handles.some(c=>y(c)===a))return 3;if(r.startsWith(a))return 2;let u=Ne(e);return i.every(c=>u.includes(c))?1:0}function Se(e,t){let a=y(t.trim()),i=a.split(/\s+/).filter(Boolean);return i.length===0?e.map(n=>({chat:n,score:1})):e.map(n=>({chat:n,score:Ae(n,t,a,i)})).filter(n=>n.score>0).sort((n,r)=>r.score-n.score||r.chat.lastDateMs-n.chat.lastDateMs)}function Q(e,t){let a=Se(e,t);if(a.length===0)return{kind:"none"};let i=a[0].score,n=a.filter(r=>r.score===i).map(r=>r.chat);return n.length===1?{kind:"match",chat:n[0]}:{kind:"ambiguous",candidates:n.slice(0,10)}}var N=require("@raycast/api"),Z=require("@raycast/utils");function Ie(e){let t=[1,43],a=[134,132],i=e?.match(/.{1,2}/g)?.map(m=>parseInt(m,16))||[],n=-1;for(let m=0;m<i.length-1;m++)if(i[m]===t[0]&&i[m+1]===t[1]){n=m+2;break}if(n===-1)return"";let r=-1;for(let m=n;m<i.length-1;m++)if(i[m]===a[0]&&i[m+1]===a[1]){r=m;break}if(r===-1)return"";let u=i.slice(n,r),c;try{c=new TextDecoder().decode(new Uint8Array(u))}catch{c=new TextDecoder("utf-8",{fatal:!1}).decode(new Uint8Array(u))}return c.charCodeAt(0)<128?c=c.slice(1):c=c.slice(3),c}function V(e,t){return Ie(e)||t||""}function ee(e){try{let t=JSON.parse(e);return Array.isArray(t)?t.flatMap(a=>{if(!a||typeof a!="object")return[];let i=a;return typeof i.id!="number"&&typeof i.id!="string"?[]:[{id:String(i.id),filename:typeof i.filename=="string"?i.filename:null,name:typeof i.name=="string"?i.name:null,mimeType:typeof i.mimeType=="string"?i.mimeType:null,sizeBytes:typeof i.sizeBytes=="number"?i.sizeBytes:null}]}):[]}catch{return[]}}var _t={audio:{icon:N.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:N.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:N.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:N.Icon.Document,text:"File",actionTitle:"Open File"}};var te=200,se=2e3,Oe=2e4;function be(e){return{chats:e.chats?.flatMap(t=>t.rowIds).sort(),from:e.fromMs,to:e.toMs,unreadOnly:!!e.unreadOnly,query:e.query?y(e.query.trim()):void 0}}function ae(e,t){let a=[b];if(e.chats){let i=e.chats.flatMap(n=>n.rowIds);a.push(`chat_message_join.chat_id IN (${i.length?i.join(","):"-1"})`)}return e.fromMs!==void 0&&a.push(`${h} >= ${E(e.fromMs)}`),e.toMs!==void 0&&a.push(`${h} < ${E(e.toMs)}`),e.unreadOnly&&a.push("message.is_from_me = 0 AND message.is_read = 0"),t&&a.push(`(${h} < ${BigInt(t.dateNs)} OR (${h} = ${BigInt(t.dateNs)} AND message.ROWID < ${Number(t.rowId)}))`),a.join(" AND ")}var Ee="(message.item_type != 0 OR message.text IS NOT NULL OR message.attributedBody IS NOT NULL OR message.cache_has_attachments = 1)";async function Te(e,t,a){return C(`
    SELECT
      message.ROWID AS row_id,
      chat_message_join.chat_id AS chat_row_id,
      message.guid AS guid,
      CAST(${h} AS TEXT) AS date_ns,
      message.is_from_me AS is_from_me,
      message.is_read AS is_read,
      message.item_type AS item_type,
      message.group_action_type AS group_action_type,
      message.group_title AS group_title,
      message.date_edited AS date_edited,
      message.date_retracted AS date_retracted,
      message.is_audio_message AS is_audio_message,
      hex(message.attributedBody) AS body,
      message.text AS plain_text,
      sender.id AS sender_handle,
      other_h.id AS other_handle,
      message.thread_originator_guid AS thread_originator_guid,
      orig.guid AS reply_guid,
      hex(orig.attributedBody) AS reply_body,
      orig.text AS reply_plain_text,
      orig.is_from_me AS reply_is_from_me,
      orig_h.id AS reply_handle,
      (SELECT json_group_array(json_object('id', a.ROWID, 'filename', a.filename, 'name', a.transfer_name, 'mimeType', a.mime_type, 'sizeBytes', a.total_bytes))
        FROM message_attachment_join maj JOIN attachment a ON a.ROWID = maj.attachment_id
        WHERE maj.message_id = message.ROWID AND a.filename IS NOT NULL AND a.filename NOT LIKE '%.pluginPayloadAttachment') AS attachments_json
    FROM chat_message_join
    JOIN message ON message.ROWID = chat_message_join.message_id
    LEFT JOIN handle sender ON sender.ROWID = message.handle_id
    LEFT JOIN message orig ON orig.guid = message.thread_originator_guid
    LEFT JOIN handle orig_h ON orig_h.ROWID = orig.handle_id
    LEFT JOIN handle other_h ON other_h.ROWID = message.other_handle
    WHERE ${ae(e,t)} AND ${Ee}
    ORDER BY ${h} DESC, message.ROWID DESC
    LIMIT ${a}
  `)}async function Me(e){return e.length===0?[]:C(`
    SELECT
      message.ROWID AS row_id,
      chat_message_join.chat_id AS chat_row_id,
      message.guid AS guid,
      CAST(${h} AS TEXT) AS date_ns,
      message.is_from_me AS is_from_me,
      message.is_read AS is_read,
      message.item_type AS item_type,
      message.group_action_type AS group_action_type,
      message.group_title AS group_title,
      message.date_edited AS date_edited,
      message.date_retracted AS date_retracted,
      message.is_audio_message AS is_audio_message,
      hex(message.attributedBody) AS body,
      message.text AS plain_text,
      sender.id AS sender_handle,
      other_h.id AS other_handle,
      message.thread_originator_guid AS thread_originator_guid,
      orig.guid AS reply_guid,
      hex(orig.attributedBody) AS reply_body,
      orig.text AS reply_plain_text,
      orig.is_from_me AS reply_is_from_me,
      orig_h.id AS reply_handle,
      (SELECT json_group_array(json_object('id', a.ROWID, 'filename', a.filename, 'name', a.transfer_name, 'mimeType', a.mime_type, 'sizeBytes', a.total_bytes))
        FROM message_attachment_join maj JOIN attachment a ON a.ROWID = maj.attachment_id
        WHERE maj.message_id = message.ROWID AND a.filename IS NOT NULL AND a.filename NOT LIKE '%.pluginPayloadAttachment') AS attachments_json
    FROM chat_message_join
    JOIN message ON message.ROWID = chat_message_join.message_id
    LEFT JOIN handle sender ON sender.ROWID = message.handle_id
    LEFT JOIN message orig ON orig.guid = message.thread_originator_guid
    LEFT JOIN handle orig_h ON orig_h.ROWID = orig.handle_id
    LEFT JOIN handle other_h ON other_h.ROWID = message.other_handle
    WHERE message.ROWID IN (${e.join(",")})
    ORDER BY ${h} DESC, message.ROWID DESC
  `)}async function Re(e){if(e.length===0)return[];let t=e.flatMap(a=>[`p:0/${a}`,`p:1/${a}`,`p:2/${a}`,`p:3/${a}`,`bp:${a}`]);return C(`
    SELECT
      message.associated_message_guid AS target,
      message.associated_message_type AS type,
      message.associated_message_emoji AS emoji,
      message.is_from_me AS is_from_me,
      handle.id AS handle,
      CAST(message.date AS TEXT) AS date_ns
    FROM message
    LEFT JOIN handle ON handle.ROWID = message.handle_id
    WHERE message.associated_message_guid IN (${t.map(w).join(",")})
      AND message.associated_message_type BETWEEN 2000 AND 3007
    ORDER BY message.date ASC, message.ROWID ASC
  `)}var xe={0:"\u2764\uFE0F",1:"\u{1F44D}",2:"\u{1F44E}",3:"\u{1F602}",4:"\u203C\uFE0F",5:"\u2753"};function we(e){let t=e.indexOf("/");return e.startsWith("bp:")?e.slice(3):t>=0?e.slice(t+1):e}function De(e){return e.replace(/\uFFFC/g,"").replace(/\uFFFD/g,"").trim()}function Pe(e){return e?.startsWith("image/")?"image":e?.startsWith("video/")?"video":e?.startsWith("audio/")?"audio":"file"}function v(e){return De(V(e.body??"",e.plain_text??"")??"")}async function $e(e,t,a){let i=await Re(e.map(s=>s.guid)),n=await M([...e.flatMap(s=>[s.sender_handle,s.other_handle,s.reply_handle]),...i.map(s=>s.handle)]),r=new Map;for(let s of i){let d=we(s.target),g=s.is_from_me?"You":n.name(s.handle),o=s.type>=3e3,l=s.type%1e3,f=l===6?s.emoji??"\u2764\uFE0F":xe[l]??"?",_=r.get(d)??new Map,p=`${g}|${l===6?f:l}`;o?_.delete(p):_.set(p,`${f} ${g}`),r.set(d,_)}let u=(s,d)=>s.is_from_me?"You":s.sender_handle?n.name(s.sender_handle):d?.type==="direct"?d.name:"Unknown",c=[],m=null;for(let s of e){let d=t.get(s.chat_row_id),g=u(s,d),o={sender:g,date:P(T(s.date_ns))};if(a&&d&&(o.chat=d.name),s.item_type!==0){let p=n.name(s.other_handle);switch(s.item_type){case 1:o.event=s.group_action_type===1?`${g} removed ${p}`:`${g} added ${p}`;break;case 2:o.event=`${g} renamed the group to "${s.group_title??""}"`;break;case 3:o.event=s.group_action_type===1?`${g} left the conversation`:`${g} kept an audio message`;break;case 4:o.event=`${g} started sharing location`;break;default:o.event="system event"}}let l=v(s);if(l&&(o.text=l),s.reply_guid&&s.reply_guid!==m){let p=v({body:s.reply_body,plain_text:s.reply_plain_text});o.replyTo={sender:s.reply_is_from_me?"You":n.name(s.reply_handle),text:p.length>te?`${p.slice(0,te)}\u2026`:p}}m=s.reply_guid;let f=r.get(s.guid);f&&f.size>0&&(o.reactions=[...f.values()]),s.date_edited>0&&(o.edited=!0),s.date_retracted>0&&(o.unsent=!0),!s.is_from_me&&!s.is_read&&s.item_type===0&&(o.unread=!0);let _=ee(s.attachments_json??"");_.length>0&&(o.attachments=_.map(p=>({kind:s.is_audio_message?"audio":Pe(p.mimeType),name:p.name??p.filename??"attachment"}))),c.push(o)}return c}async function ne(e,t){let a=be(e),i=e.cursor?K(e.cursor,a):void 0,n=new Map;for(let o of t)for(let l of o.rowIds)n.set(l,o);let r,u,c,m=e.query?y(e.query).split(/\s+/).filter(Boolean):[];if(m.length===0){let o=await Te(e,i,e.limit+1);if(r=o.slice(0,e.limit),o.length>e.limit){let l=r[r.length-1];u={dateNs:l.date_ns,rowId:l.row_id}}}else{let o=[],l=i,f=0,_=!1,p,A;e:for(;f<Oe;){let L=await C(`
        SELECT message.ROWID AS row_id, CAST(${h} AS TEXT) AS date_ns, hex(message.attributedBody) AS body, message.text AS plain_text
        FROM chat_message_join
        JOIN message ON message.ROWID = chat_message_join.message_id
        WHERE ${ae(e,l)} AND message.item_type = 0 AND (message.text IS NOT NULL OR message.attributedBody IS NOT NULL)
        ORDER BY ${h} DESC, message.ROWID DESC
        LIMIT ${se}
      `);for(let I of L){f+=1,A={dateNs:I.date_ns,rowId:I.row_id};let ie=y(v(I));if(m.every(oe=>ie.includes(oe))&&(o.push(I.row_id),p=A,o.length>=e.limit))break e}if(L.length<se){_=!0;break}l=A}c=f,r=await Me(o),o.length>=e.limit?u=p:_||(u=A)}let s=new Set(r.map(o=>o.chat_row_id)),d=[...new Set([...s].map(o=>n.get(o)).filter(Boolean))],g=await $e([...r].reverse(),n,d.length>1);return{chats:d,messages:g,nextCursor:u?q({...u},a):void 0,scanned:c}}async function re(e){let t=decodeURIComponent(e.uri.replace("messages://chat/","")),a=await X(),i=Q(a,t);if(i.kind!=="match")return`Chat ${t} was not found.`;let n=i.chat,{messages:r}=await ne({chats:[n],limit:50},a),{now:u,timeZone:c}=G(),m=r.map(s=>{let d=[s.event?`_${s.event}_`:void 0,s.text];return s.replyTo&&d.unshift(`(reply to ${s.replyTo.sender}: "${s.replyTo.text}")`),s.attachments&&d.push(s.attachments.map(g=>`[${g.kind}: ${g.name}]`).join(" ")),s.reactions&&d.push(`(${s.reactions.join(", ")})`),`- ${s.date} **${s.sender}**: ${d.filter(Boolean).join(" ")}`});return[`# ${n.name}`,`chatGuid: ${n.guid}`,`type: ${n.type}${n.type==="group"?`, participants: ${n.participants.join(", ")}`:""}`,`now: ${u} (${c})`,"","Latest messages, oldest first:",...m].join(`
`)}
