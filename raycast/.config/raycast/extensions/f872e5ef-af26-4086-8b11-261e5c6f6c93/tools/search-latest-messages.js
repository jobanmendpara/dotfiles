"use strict";var S=Object.defineProperty;var de=Object.getOwnPropertyDescriptor;var ue=Object.getOwnPropertyNames;var ge=Object.prototype.hasOwnProperty;var me=(e,t)=>{for(var r in t)S(e,r,{get:t[r],enumerable:!0})},pe=(e,t,r,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of ue(t))!ge.call(e,s)&&s!==r&&S(e,s,{get:()=>t[s],enumerable:!(n=de(t,s))||n.enumerable});return e};var le=e=>pe(S({},"__esModule",{value:!0}),e);var Oe={};me(Oe,{default:()=>xe});module.exports=le(Oe);var re=require("os"),ae=require("path"),R=require("@raycast/utils");var $=require("os"),g=require("@raycast/api"),x=require("@raycast/utils");function v(e,t){let r=e.toLowerCase(),n=0;return t.every(s=>{let o=r.indexOf(s,n);return o<0?!1:(n=o+s.length,!0)})}function fe(e){if(!(typeof e!="string"||!e))return e.startsWith("iVBORw0KGgo")?`data:image/png;base64,${e}`:`data:image/jpeg;base64,${e}`}function he(e){let t=[1,43],r=[134,132],n=e?.match(/.{1,2}/g)?.map(a=>parseInt(a,16))||[],s=-1;for(let a=0;a<n.length-1;a++)if(n[a]===t[0]&&n[a+1]===t[1]){s=a+2;break}if(s===-1)return"";let o=-1;for(let a=s;a<n.length-1;a++)if(n[a]===r[0]&&n[a+1]===r[1]){o=a;break}if(o===-1)return"";let d=n.slice(s,o),i;try{i=new TextDecoder().decode(new Uint8Array(d))}catch{i=new TextDecoder("utf-8",{fatal:!1}).decode(new Uint8Array(d))}return i.charCodeAt(0)<128?i=i.slice(1):i=i.slice(3),i}function O(e,t){return he(e)||t||""}function B(e){try{let t=JSON.parse(e);return Array.isArray(t)?t.flatMap(r=>{if(!r||typeof r!="object")return[];let n=r;return typeof n.id!="number"&&typeof n.id!="string"?[]:[{id:String(n.id),filename:typeof n.filename=="string"?n.filename:null,name:typeof n.name=="string"?n.name:null,mimeType:typeof n.mimeType=="string"?n.mimeType:null,sizeBytes:typeof n.sizeBytes=="number"?n.sizeBytes:null}]}):[]}catch{return[]}}var Ee={audio:{icon:g.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:g.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:g.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:g.Icon.Document,text:"File",actionTitle:"Open File"}};function D({filterClause:e="",spamFilters:t="",chatIdentifierClause:r="",chatGuidClause:n="",beforeClause:s="",cursorClause:o="",snapshotClause:d="",fromClause:i="",toClause:a="",limit:c="50"}){let u="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)";return`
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
      ${r}
      ${n}
      ${s}
      ${o}
      ${d}
      ${i}
      ${a}
    GROUP BY
      message.ROWID,
      chat.ROWID
    ORDER BY
      ${u} DESC,
      message.ROWID DESC,
      chat.ROWID DESC
    LIMIT ${c}
  `}function j(e,t,r=!0){if(e.is_group){let s=e.group_photo_path?{source:e.group_photo_path.replace(/^~/,(0,$.homedir)()),mask:g.Image.Mask.Circle}:g.Icon.AddPerson,o=e.display_name||"Group Chat";return!e.display_name&&e.group_participants&&(o=e.group_participants.split(",").map(i=>{let a=i.trim(),c=t.get(a)||t.get(a.toLowerCase());return c?c.displayName||`${c.givenName} ${c.familyName}`.trim():i.trim()}).join(", ")),{displayName:o,avatar:s}}let n=t.get(e.chat_identifier)||t.get(e.chat_identifier.toLowerCase());if(n){let s=n.displayName||`${n.givenName} ${n.familyName}`.trim()||e.chat_identifier;if(e.is_from_me)return{displayName:s,avatar:{source:g.Icon.Reply,tintColor:g.Color.SecondaryText},contactId:n.id};let o=r?fe(n.imageData):void 0,d=o?{source:o,mask:g.Image.Mask.Circle}:(0,x.getAvatarIcon)(s);return{displayName:s,avatar:d,phoneNumber:n.phoneNumbers[0]?.number,contactId:n.id}}return{displayName:e.chat_identifier,avatar:g.Icon.Person}}var k=require("crypto"),W=1,F="message-page";function U(e){return(0,k.createHash)("sha256").update(JSON.stringify({chatGuid:e.chatGuid||null,chatIdentifier:e.chatIdentifier||null,from:e.from||null,to:e.to||null,unreadOnly:e.unreadOnly,searchText:e.searchText?.trim().toLowerCase()||null})).digest("base64url")}function H(e){return Buffer.from(JSON.stringify({...e,version:W,type:F})).toString("base64url")}function Q(e,t){try{let r=JSON.parse(Buffer.from(e,"base64url").toString("utf8"));if(!r||typeof r!="object")throw new Error;let n=r,s=n.key;if(n.version!==W||n.type!==F||n.fingerprint!==t||!Number.isInteger(n.snapshotRowID)||Number(n.snapshotRowID)<0||!s||!/^-?\d+$/.test(s.dateNanoseconds)||!Number.isInteger(s.rowID)||s.rowID<0||!Number.isInteger(s.chatRowID)||s.chatRowID<0)throw new Error;return n}catch{throw new Error("The pagination cursor is invalid or belongs to a different message search.")}}function A(e,t){let r=Date.parse(e);if(!Number.isFinite(r))throw new Error(`${t} must be an ISO 8601 date-time.`);return((BigInt(r)-978307200000n)*1000000n).toString()}var V=require("os"),q=require("path"),Ce=require("@raycast/utils");var G=require("@raycast/api"),J=require("path"),z=require("fs/promises"),K=require("child_process");async function ye(e,...t){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let r=(0,J.join)(G.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,z.chmod)(r,"755"),new Promise((n,s)=>{let o=[e];for(let c of t)try{o.push(JSON.stringify(c,(u,p)=>p===void 0?null:p))}catch(u){s(new I("Failed to serialize input to JSON: "+u.message));return}let d=(0,K.spawn)(r,o),i=[],a=[];d.stdout?.on("data",c=>{i.push(c.toString())}),d.stderr?.on("data",c=>{a.push(c.toString())}),d.on("exit",c=>{if(c===0)try{let u=i.join("").trim();u.length!=0?n(JSON.parse(u)):n(null)}catch(u){let p=new I("Failed to deserialize result from JSON: "+u.message);p.stdout=i.join("").trim(),p.stderr=a.join("").trim(),s(p)}else{let u=new I(a.join("").trim()||i.join("").trim()||"Could not get any data");u.stdout=i.join("").trim(),u.stderr=a.join("").trim(),s(u)}}),d.on("error",c=>{s(c)})})}async function X(e){return await ye("fetchContactsForChatIdentifiers",e)}var I=class extends Error{constructor(t){super(t),this.name="SwiftError"}};function _e(e){return[...e.matchedChatIdentifiers,...e.phoneNumbers.map(({number:t})=>t),...e.emailAddresses]}function Y(e){let t=new Map;for(let r of e)for(let n of new Set(_e(r)))typeof n!="string"||!n||(t.set(n,r),n.includes("@")&&t.set(n.toLowerCase(),r));return t}var je=(0,q.resolve)((0,V.homedir)(),"Library/Messages/chat.db");async function E(e){let t=[...new Set(e.flatMap(s=>Ie(s)))],r=await X(t),n=Y(r);return e.map(s=>{let o=O(s.body,s.plain_text),d=O(s.reply_body,s.reply_plain_text)||null,i={chat_identifier:s.chat_identifier,is_from_me:!!s.is_from_me,is_group:!!s.is_group,display_name:s.group_name,group_participants:s.group_participants},{displayName:a}=j(i,n);return{...s,body:o,sender:s.chat_identifier,senderName:a,is_from_me:!!s.is_from_me,is_audio_message:!!s.is_audio_message,is_sent:!!s.is_sent,is_read:s.is_sent?!0:!!s.is_read,attachments:B(s.attachments_json),replyingTo:d||null}})}function Z(e){let t=null;return e.map(r=>{let n=r.replyingTo??null,s=n&&n===t?null:r.replyingTo;return t=n,{...r,replyingTo:s}})}function ee(e,t){let r=t.toLowerCase().split(/\s+/).filter(s=>s.length>0),n=[e.body,e.senderName,e.sender,e.is_from_me?"me":"",e.is_read?"read":"unread",e.is_audio_message?"audio":"",e.attachment_mime_type?.split("/"),...e.attachments.flatMap(s=>[s.name,s.mimeType])].join(" ").toLowerCase();return v(n,r)}function Ie(e){return e.is_group&&e.group_participants?e.group_participants.split(",").map(t=>t.trim()).filter(Boolean):[e.chat_identifier]}var ie=(0,ae.resolve)((0,re.homedir)(),"Library/Messages/chat.db"),Me=50,te=100,Ne=250,T=5e3,b="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)";function ne(e){return`'${e.replace(/'/g,"''")}'`}function M(e){return e?.trim()||void 0}function be(e){if(e===void 0)return Me;if(!Number.isInteger(e)||e<1||e>te)throw new Error(`limit must be an integer between 1 and ${te}.`);return e}function we(e){return e?`AND (
    ${b} < ${e.dateNanoseconds}
    OR (
      ${b} = ${e.dateNanoseconds}
      AND (
        message.ROWID < ${e.rowID}
        OR (message.ROWID = ${e.rowID} AND chat.ROWID < ${e.chatRowID})
      )
    )
  )`:""}function se(e){return{dateNanoseconds:e.date_nanoseconds,rowID:Number(e.row_id),chatRowID:Number(e.chat_row_id)}}async function Se(){let e=await(0,R.executeSQL)(ie,"SELECT COALESCE(MAX(ROWID), 0) AS max_row_id FROM message"),t=Number(e?.[0]?.max_row_id??0);if(!Number.isSafeInteger(t)||t<0)throw new Error("Could not establish a message snapshot.");return t}async function oe(e){let t=be(e.limit),r=M(e.chatGuid),n=M(e.chatIdentifier),s=M(e.searchText),o=M(e.from),d=M(e.to),i=e.unreadOnly??!1;if(r&&n)throw new Error("Provide chatGuid or chatIdentifier, not both.");let a=o?A(o,"from"):void 0,c=d?A(d,"to"):void 0;if(a&&c&&BigInt(a)>BigInt(c))throw new Error("from must not be later than to.");let p=U({chatGuid:r,chatIdentifier:n,from:o,to:d,unreadOnly:i,searchText:s}),L=e.cursor?Q(e.cursor,p):void 0,P=L?.snapshotRowID??await Se(),h=L?.key,f=0,y=[],_,C=!1;for(;f<T;){let w=s?Math.min(Ne,T-f):t+1,l=await(0,R.executeSQL)(ie,D({chatGuidClause:r?`AND chat.guid = ${ne(r)}`:"",chatIdentifierClause:n?`AND chat.chat_identifier = ${ne(n)}`:"",filterClause:i?"AND message.is_read = 0 AND message.is_from_me = 0":"",fromClause:a?`AND ${b} >= ${a}`:"",toClause:c?`AND ${b} < ${c}`:"",cursorClause:we(h),snapshotClause:`AND message.ROWID <= ${P}`,limit:String(w)}))??[];if(!s){let m=l.slice(0,t),ce=await E(m);y.push(...ce),f+=m.length,C=l.length>t,_=C&&m.length?se(m[m.length-1]):void 0;break}if(!l.length)break;let N=await E(l);for(let m=0;m<N.length;m++)if(f+=1,h=se(l[m]),ee(N[m],s)&&y.push(N[m]),y.length===t){_=h,C=m<N.length-1||l.length===w;break}if(y.length===t||l.length<w)break}return s&&f>=T&&h&&(_=h,C=!0),{messages:Z([...y].reverse()),scannedMessageCount:f,...C&&_?{nextCursor:H({key:_,snapshotRowID:P,fingerprint:p})}:{}}}async function xe(e){try{let t=await oe(e);return t.messages.length===0?t.nextCursor?{messages:[],nextCursor:t.nextCursor,scannedMessageCount:t.scannedMessageCount}:"No messages were found.":{messages:t.messages.map(r=>({sender:r.is_from_me?"You":r.senderName,date:r.date,text:r.body,...r.group_name?{group:r.group_name}:{},...r.replyingTo?{replyingTo:r.replyingTo}:{},...r.attachments.length?{attachments:r.attachments.map(n=>({name:n.name,mimeType:n.mimeType,sizeBytes:n.sizeBytes}))}:{}})),...t.nextCursor?{nextCursor:t.nextCursor}:{},scannedMessageCount:t.scannedMessageCount}}catch(t){return t instanceof Error&&t.message.includes("database")?"Cannot access iMessage database. Please grant Full Disk Access to Raycast in System Settings \u2192 Privacy & Security \u2192 Full Disk Access.":`Could not search messages: ${t instanceof Error?t.message:"Unknown error"}`}}
