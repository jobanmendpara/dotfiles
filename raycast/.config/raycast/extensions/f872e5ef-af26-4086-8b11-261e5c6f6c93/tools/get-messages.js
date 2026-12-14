"use strict";var x=Object.defineProperty;var ue=Object.getOwnPropertyDescriptor;var ge=Object.getOwnPropertyNames;var le=Object.prototype.hasOwnProperty;var pe=(e,t)=>{for(var s in t)x(e,s,{get:t[s],enumerable:!0})},fe=(e,t,s,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of ge(t))!le.call(e,a)&&a!==s&&x(e,a,{get:()=>t[a],enumerable:!(r=ue(t,a))||r.enumerable});return e};var _e=e=>fe(x({},"__esModule",{value:!0}),e);var We={};pe(We,{default:()=>de});module.exports=_e(We);var D=require("node:crypto"),J=require("node:os"),Y=require("node:path"),G=require("@raycast/utils");var W=require("@raycast/api"),k=require("path"),B=require("fs/promises"),F=require("child_process");async function he(e,...t){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let s=(0,k.join)(W.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,B.chmod)(s,"755"),new Promise((r,a)=>{let n=[e];for(let i of t)try{n.push(JSON.stringify(i,(u,g)=>g===void 0?null:g))}catch(u){a(new S("Failed to serialize input to JSON: "+u.message));return}let m=(0,F.spawn)(s,n),o=[],c=[];m.stdout?.setEncoding("utf8"),m.stderr?.setEncoding("utf8"),m.stdout?.on("data",i=>{o.push(i)}),m.stderr?.on("data",i=>{c.push(i)}),m.on("exit",i=>{if(i===0)try{let u=o.join("").trim();u.length!=0?r(JSON.parse(u)):r(null)}catch(u){let g=new S("Failed to deserialize result from JSON: "+u.message);g.stdout=o.join("").trim(),g.stderr=c.join("").trim(),a(g)}else{let u=new S(c.join("").trim()||o.join("").trim()||"Could not get any data");u.stdout=o.join("").trim(),u.stderr=c.join("").trim(),a(u)}}),m.on("error",i=>{a(i)})})}async function U(e){return await he("fetchContactsForChatIdentifiers",e)}var S=class extends Error{constructor(t){super(t),this.name="SwiftError"}};function ye(e){return[...e.matchedChatIdentifiers,...e.phoneNumbers.map(({number:t})=>t),...e.emailAddresses]}function H(e){let t=new Map;for(let s of e)for(let r of new Set(ye(s)))typeof r!="string"||!r||(t.set(r,s),r.includes("@")&&t.set(r.toLowerCase(),s));return t}var Ce=require("@raycast/api");var Ne=(0,Y.resolve)((0,J.homedir)(),"Library/Messages/chat.db"),h="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)",E="(message.associated_message_type IS NULL OR (message.associated_message_type != 1000 AND message.associated_message_type NOT BETWEEN 2000 AND 2007 AND message.associated_message_type NOT BETWEEN 3000 AND 3007 AND message.associated_message_type != 4000))",q=9783072e5;function w(e){return`'${e.replace(/'/g,"''")}'`}async function C(e){return await(0,G.executeSQL)(Ne,e)??[]}function y(e){return e.normalize("NFD").replace(new RegExp("\\p{Diacritic}","gu"),"").toLowerCase()}function P(e){return e.replace(/\D/g,"")}function v(e,t){if(!e)return;let s=e.trim(),r=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s),a;if(r){let[,n,m,o]=r;a=new Date(Number(n),Number(m)-1,Number(o)+(t==="to"?1:0)).getTime()}else a=Date.parse(s);if(Number.isNaN(a))throw new Error(`${t} must be an ISO 8601 date or date-time.`);return a}function M(e){return(BigInt(Math.trunc(e-q))*1000000n).toString()}function T(e){return Number(BigInt(e)/1000000n)+q}var Ae=new Intl.DateTimeFormat("en-US",{weekday:"short"});function b(e){return String(e).padStart(2,"0")}function I(e){let t=new Date(e);return`${Ae.format(t)} ${t.getFullYear()}-${b(t.getMonth()+1)}-${b(t.getDate())} ${b(t.getHours())}:${b(t.getMinutes())}`}function z(){return{now:I(Date.now()),timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone}}function K(e){return e instanceof Error&&/database|authorization|permission/i.test(e.message)}var X="The Messages database could not be read. Ask the user to grant Raycast Full Disk Access in System Settings > Privacy & Security.";async function R(e){let t=[...new Set([...e].filter(a=>!!a))],s=new Map;if(t.length>0)try{let a=await U(t);s=H(a)}catch{s=new Map}let r=a=>s.get(a)??s.get(a.toLowerCase());return{name(a){if(!a)return"Unknown";let n=r(a),m=n?[n.givenName,n.familyName].filter(Boolean).join(" "):"";return n?.displayName||m||a},contactId(a){return a?r(a)?.id:void 0}}}var ft=300*1e3;function Q(e,t){let s=(0,D.createHash)("sha256").update(JSON.stringify(t)).digest("hex").slice(0,16);return Buffer.from(JSON.stringify({...e,fingerprint:s})).toString("base64url")}function V(e,t){let s;try{s=JSON.parse(Buffer.from(e,"base64url").toString("utf8"))}catch{s=void 0}let r=(0,D.createHash)("sha256").update(JSON.stringify(t)).digest("hex").slice(0,16);if(!s||s.fingerprint!==r)throw new Error("Invalid cursor. Use the nextCursor from a previous call with the same filters.");return s}var Se=2e3,L=6;async function Z(){let e=await C(`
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
        WHERE chat_message_join.chat_id = chat.ROWID AND message.is_from_me = 0 AND message.is_read = 0 AND message.item_type = 0 AND ${E}) AS unread_count
    FROM chat
    WHERE chat.chat_identifier IS NOT NULL AND chat.chat_identifier != ''
    ORDER BY last_date DESC
    LIMIT ${Se}
  `),t=e.flatMap(n=>[...n.handles?.split("")??[],...n.style===43?[]:[n.chat_identifier]]),s=await R(t),r=[],a=new Map;for(let n of e){let m=n.style===43,o=n.handles?.split("").filter(Boolean)??[],c=n.last_date&&n.last_date!=="0"?T(n.last_date):0,i=n.service_name??"iMessage";if(m){let f=o.map(A=>s.name(A)),_=f.slice(0,L).join(", "),p=f.length>L?` +${f.length-L}`:"";r.push({rowIds:[n.row_id],guids:[n.guid],guid:n.guid,identifier:n.chat_identifier,type:"group",service:i,name:n.display_name??(_?`${_}${p}`:n.chat_identifier),participants:f,handles:o,lastDateMs:c,unreadCount:n.unread_count});continue}let u=s.contactId(n.chat_identifier),g=u??`handle:${n.chat_identifier}`,d=a.get(g);if(d){d.rowIds.push(n.row_id),d.guids.push(n.guid),d.handles.push(n.chat_identifier),d.unreadCount+=n.unread_count;continue}let l={rowIds:[n.row_id],guids:[n.guid],guid:n.guid,identifier:n.chat_identifier,type:"direct",service:i,name:s.name(n.chat_identifier),participants:[],handles:[n.chat_identifier],contactId:u,lastDateMs:c,unreadCount:n.unread_count};a.set(g,l),r.push(l)}return r}function Ie(e){return y([e.name,e.identifier,...e.participants,...e.handles,...e.guids].join(" "))}function Oe(e,t,s,r){if(e.guids.includes(t.trim()))return 4;let a=P(t);if(a.length>=7&&e.handles.some(o=>P(o).endsWith(a.slice(-9))))return 3;let n=y(e.name);if(n===s||e.handles.some(o=>y(o)===s))return 3;if(n.startsWith(s))return 2;let m=Ie(e);return r.every(o=>m.includes(o))?1:0}function be(e,t){let s=y(t.trim()),r=s.split(/\s+/).filter(Boolean);return r.length===0?e.map(a=>({chat:a,score:1})):e.map(a=>({chat:a,score:Oe(a,t,s,r)})).filter(a=>a.score>0).sort((a,n)=>n.score-a.score||n.chat.lastDateMs-a.chat.lastDateMs)}function ee(e,t){let s=be(e,t);if(s.length===0)return{kind:"none"};let r=s[0].score,a=s.filter(n=>n.score===r).map(n=>n.chat);return a.length===1?{kind:"match",chat:a[0]}:{kind:"ambiguous",candidates:a.slice(0,10)}}var N=require("@raycast/api"),te=require("@raycast/utils");function Ee(e){let t=[1,43],s=[134,132],r=e?.match(/.{1,2}/g)?.map(c=>parseInt(c,16))||[],a=-1;for(let c=0;c<r.length-1;c++)if(r[c]===t[0]&&r[c+1]===t[1]){a=c+2;break}if(a===-1)return"";let n=-1;for(let c=a;c<r.length-1;c++)if(r[c]===s[0]&&r[c+1]===s[1]){n=c;break}if(n===-1)return"";let m=r.slice(a,n),o;try{o=new TextDecoder().decode(new Uint8Array(m))}catch{o=new TextDecoder("utf-8",{fatal:!1}).decode(new Uint8Array(m))}return o.charCodeAt(0)<128?o=o.slice(1):o=o.slice(3),o}function se(e,t){return Ee(e)||t||""}function ae(e){try{let t=JSON.parse(e);return Array.isArray(t)?t.flatMap(s=>{if(!s||typeof s!="object")return[];let r=s;return typeof r.id!="number"&&typeof r.id!="string"?[]:[{id:String(r.id),filename:typeof r.filename=="string"?r.filename:null,name:typeof r.name=="string"?r.name:null,mimeType:typeof r.mimeType=="string"?r.mimeType:null,sizeBytes:typeof r.sizeBytes=="number"?r.sizeBytes:null}]}):[]}catch{return[]}}var Ct={audio:{icon:N.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:N.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:N.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:N.Icon.Document,text:"File",actionTitle:"Open File"}};var ne=200,re=2e3,Me=2e4;function Te(e){return{chats:e.chats?.flatMap(t=>t.rowIds).sort(),from:e.fromMs,to:e.toMs,unreadOnly:!!e.unreadOnly,query:e.query?y(e.query.trim()):void 0}}function ie(e,t){let s=[E];if(e.chats){let r=e.chats.flatMap(a=>a.rowIds);s.push(`chat_message_join.chat_id IN (${r.length?r.join(","):"-1"})`)}return e.fromMs!==void 0&&s.push(`${h} >= ${M(e.fromMs)}`),e.toMs!==void 0&&s.push(`${h} < ${M(e.toMs)}`),e.unreadOnly&&s.push("message.is_from_me = 0 AND message.is_read = 0"),t&&s.push(`(${h} < ${BigInt(t.dateNs)} OR (${h} = ${BigInt(t.dateNs)} AND message.ROWID < ${Number(t.rowId)}))`),s.join(" AND ")}var Re="(message.item_type != 0 OR message.text IS NOT NULL OR message.attributedBody IS NOT NULL OR message.cache_has_attachments = 1)";async function xe(e,t,s){return C(`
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
    WHERE ${ie(e,t)} AND ${Re}
    ORDER BY ${h} DESC, message.ROWID DESC
    LIMIT ${s}
  `)}async function De(e){return e.length===0?[]:C(`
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
  `)}async function we(e){if(e.length===0)return[];let t=e.flatMap(s=>[`p:0/${s}`,`p:1/${s}`,`p:2/${s}`,`p:3/${s}`,`bp:${s}`]);return C(`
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
  `)}var Pe={0:"\u2764\uFE0F",1:"\u{1F44D}",2:"\u{1F44E}",3:"\u{1F602}",4:"\u203C\uFE0F",5:"\u2753"};function ve(e){let t=e.indexOf("/");return e.startsWith("bp:")?e.slice(3):t>=0?e.slice(t+1):e}function Le(e){return e.replace(/\uFFFC/g,"").replace(/\uFFFD/g,"").trim()}function $e(e){return e?.startsWith("image/")?"image":e?.startsWith("video/")?"video":e?.startsWith("audio/")?"audio":"file"}function $(e){return Le(se(e.body??"",e.plain_text??"")??"")}async function je(e,t,s){let r=await we(e.map(i=>i.guid)),a=await R([...e.flatMap(i=>[i.sender_handle,i.other_handle,i.reply_handle]),...r.map(i=>i.handle)]),n=new Map;for(let i of r){let u=ve(i.target),g=i.is_from_me?"You":a.name(i.handle),d=i.type>=3e3,l=i.type%1e3,f=l===6?i.emoji??"\u2764\uFE0F":Pe[l]??"?",_=n.get(u)??new Map,p=`${g}|${l===6?f:l}`;d?_.delete(p):_.set(p,`${f} ${g}`),n.set(u,_)}let m=(i,u)=>i.is_from_me?"You":i.sender_handle?a.name(i.sender_handle):u?.type==="direct"?u.name:"Unknown",o=[],c=null;for(let i of e){let u=t.get(i.chat_row_id),g=m(i,u),d={sender:g,date:I(T(i.date_ns))};if(s&&u&&(d.chat=u.name),i.item_type!==0){let p=a.name(i.other_handle);switch(i.item_type){case 1:d.event=i.group_action_type===1?`${g} removed ${p}`:`${g} added ${p}`;break;case 2:d.event=`${g} renamed the group to "${i.group_title??""}"`;break;case 3:d.event=i.group_action_type===1?`${g} left the conversation`:`${g} kept an audio message`;break;case 4:d.event=`${g} started sharing location`;break;default:d.event="system event"}}let l=$(i);if(l&&(d.text=l),i.reply_guid&&i.reply_guid!==c){let p=$({body:i.reply_body,plain_text:i.reply_plain_text});d.replyTo={sender:i.reply_is_from_me?"You":a.name(i.reply_handle),text:p.length>ne?`${p.slice(0,ne)}\u2026`:p}}c=i.reply_guid;let f=n.get(i.guid);f&&f.size>0&&(d.reactions=[...f.values()]),i.date_edited>0&&(d.edited=!0),i.date_retracted>0&&(d.unsent=!0),!i.is_from_me&&!i.is_read&&i.item_type===0&&(d.unread=!0);let _=ae(i.attachments_json??"");_.length>0&&(d.attachments=_.map(p=>({kind:i.is_audio_message?"audio":$e(p.mimeType),name:p.name??p.filename??"attachment"}))),o.push(d)}return o}async function oe(e,t){let s=Te(e),r=e.cursor?V(e.cursor,s):void 0,a=new Map;for(let d of t)for(let l of d.rowIds)a.set(l,d);let n,m,o,c=e.query?y(e.query).split(/\s+/).filter(Boolean):[];if(c.length===0){let d=await xe(e,r,e.limit+1);if(n=d.slice(0,e.limit),d.length>e.limit){let l=n[n.length-1];m={dateNs:l.date_ns,rowId:l.row_id}}}else{let d=[],l=r,f=0,_=!1,p,A;e:for(;f<Me;){let j=await C(`
        SELECT message.ROWID AS row_id, CAST(${h} AS TEXT) AS date_ns, hex(message.attributedBody) AS body, message.text AS plain_text
        FROM chat_message_join
        JOIN message ON message.ROWID = chat_message_join.message_id
        WHERE ${ie(e,l)} AND message.item_type = 0 AND (message.text IS NOT NULL OR message.attributedBody IS NOT NULL)
        ORDER BY ${h} DESC, message.ROWID DESC
        LIMIT ${re}
      `);for(let O of j){f+=1,A={dateNs:O.date_ns,rowId:O.row_id};let ce=y($(O));if(c.every(me=>ce.includes(me))&&(d.push(O.row_id),p=A,d.length>=e.limit))break e}if(j.length<re){_=!0;break}l=A}o=f,n=await De(d),d.length>=e.limit?m=p:_||(m=A)}let i=new Set(n.map(d=>d.chat_row_id)),u=[...new Set([...i].map(d=>a.get(d)).filter(Boolean))],g=await je([...n].reverse(),a,u.length>1);return{chats:u,messages:g,nextCursor:m?Q({...m},s):void 0,scanned:o}}async function de(e){try{let t=Math.min(Math.max(Math.trunc(e.limit??50),1),100),s=v(e.from,"from"),r=v(e.to,"to"),a=await Z(),n;if(e.chat?.trim()){let o=ee(a,e.chat);if(o.kind==="none")return`No chat matched "${e.chat}".`;if(o.kind==="ambiguous")return{ambiguous:o.candidates.map(c=>({chatGuid:c.guid,name:c.name,type:c.type,lastMessage:c.lastDateMs?I(c.lastDateMs):void 0})),hint:"Several chats match. Ask the user which one they mean, then call again with its chatGuid."};n=[o.chat]}let m=await oe({chats:n,query:e.query,fromMs:s,toMs:r,unreadOnly:e.unreadOnly,limit:t,cursor:e.cursor},a);return m.messages.length===0&&!m.nextCursor?"No messages were found.":{...z(),chats:m.chats.map(o=>({chatGuid:o.guid,name:o.name,type:o.type,service:o.service,participants:o.type==="group"?o.participants:void 0})),messages:m.messages,nextCursor:m.nextCursor,scanned:m.scanned}}catch(t){if(K(t))return X;throw t}}
