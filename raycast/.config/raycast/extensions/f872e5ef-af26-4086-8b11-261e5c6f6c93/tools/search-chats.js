"use strict";var C=Object.defineProperty;var lt=Object.getOwnPropertyDescriptor;var mt=Object.getOwnPropertyNames;var gt=Object.prototype.hasOwnProperty;var ft=(t,e)=>{for(var n in e)C(t,n,{get:e[n],enumerable:!0})},ht=(t,e,n,a)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of mt(e))!gt.call(t,s)&&s!==n&&C(t,s,{get:()=>e[s],enumerable:!(a=lt(e,s))||a.enumerable});return t};var _t=t=>ht(C({},"__esModule",{value:!0}),t);var Ut={};ft(Ut,{default:()=>Wt});module.exports=_t(Ut);var P=require("@raycast/api"),x=require("path"),L=require("fs/promises"),v=require("child_process");async function j(t,...e){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let n=(0,x.join)(P.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,L.chmod)(n,"755"),new Promise((a,s)=>{let i=[t];for(let o of e)try{i.push(JSON.stringify(o,(u,m)=>m===void 0?null:m))}catch(u){s(new f("Failed to serialize input to JSON: "+u.message));return}let c=(0,v.spawn)(n,i),r=[],p=[];c.stdout?.on("data",o=>{r.push(o.toString())}),c.stderr?.on("data",o=>{p.push(o.toString())}),c.on("exit",o=>{if(o===0)try{let u=r.join("").trim();u.length!=0?a(JSON.parse(u)):a(null)}catch(u){let m=new f("Failed to deserialize result from JSON: "+u.message);m.stdout=r.join("").trim(),m.stderr=p.join("").trim(),s(m)}else{let u=new f(p.join("").trim()||r.join("").trim()||"Could not get any data");u.stdout=r.join("").trim(),u.stderr=p.join("").trim(),s(u)}}),c.on("error",o=>{s(o)})})}async function $(t){return await j("fetchContactsForChatIdentifiers",t)}async function k(){return await j("fetchAllContacts")}var f=class extends Error{constructor(e){super(e),this.name="SwiftError"}};function W(){return{version:1,updatedAtEpochMs:0,contacts:[]}}function Ct(t){return{id:t.id,givenName:t.givenName,familyName:t.familyName,displayName:t.displayName||`${t.givenName} ${t.familyName}`.trim(),phoneNumbers:t.phoneNumbers.map(({number:e,countryCode:n})=>({number:e,countryCode:n})),emailAddresses:t.emailAddresses.map(e=>e.toLowerCase())}}function U(t){return{version:1,updatedAtEpochMs:Date.now(),contacts:t.map(Ct)}}function yt(t){let e=t.emailAddresses.map(a=>a.toLowerCase()),n=t.phoneNumbers.map(({number:a,countryCode:s})=>({number:a,countryCode:s}));return{id:t.id,givenName:t.givenName,familyName:t.familyName,displayName:t.displayName||`${t.givenName} ${t.familyName}`.trim(),phoneNumbers:n,emailAddresses:e,matchedChatIdentifiers:[...n.map(({number:a})=>a),...e],imageData:null}}function B(t){return t.contacts.map(yt)}function Nt(t){if(!t||typeof t!="object")return!1;let e=t;return typeof e.id=="string"&&typeof e.givenName=="string"&&typeof e.familyName=="string"&&typeof e.displayName=="string"&&Array.isArray(e.phoneNumbers)&&Array.isArray(e.emailAddresses)}function F(t){if(t)try{let e=JSON.parse(t);return e?.version!==1||!Array.isArray(e.contacts)?void 0:{version:1,updatedAtEpochMs:typeof e.updatedAtEpochMs=="number"?e.updatedAtEpochMs:0,contacts:e.contacts.filter(Nt).map(n=>({id:n.id,givenName:n.givenName,familyName:n.familyName,displayName:n.displayName,phoneNumbers:n.phoneNumbers.filter(a=>a&&typeof a.number=="string").map(a=>({number:a.number,countryCode:typeof a.countryCode=="string"?a.countryCode:null})),emailAddresses:n.emailAddresses.filter(a=>typeof a=="string").map(a=>a.toLowerCase())}))}}catch{return}}function H(t){return JSON.stringify(t)}var G=require("os"),l=require("@raycast/api"),y=require("@raycast/utils");function N(t,e){return`${t.chat_identifier} ${e} ${t.group_participants||""}`.toLowerCase()}function h(t,e){let n=t.toLowerCase(),a=0;return e.every(s=>{let i=n.indexOf(s,a);return i<0?!1:(a=i+s.length,!0)})}function J(t){return t.is_group?t.group_participants?.split(",").map(e=>e.trim()).filter(Boolean)??[]:[t.chat_identifier]}function It(t){if(!(typeof t!="string"||!t))return t.startsWith("iVBORw0KGgo")?`data:image/png;base64,${t}`:`data:image/jpeg;base64,${t}`}var Gt={audio:{icon:l.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:l.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:l.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:l.Icon.Document,text:"File",actionTitle:"Open File"}};function z(t,e,n=!0){if(t.is_group){let s=t.group_photo_path?{source:t.group_photo_path.replace(/^~/,(0,G.homedir)()),mask:l.Image.Mask.Circle}:l.Icon.AddPerson,i=t.display_name||"Group Chat";return!t.display_name&&t.group_participants&&(i=t.group_participants.split(",").map(r=>{let p=r.trim(),o=e.get(p)||e.get(p.toLowerCase());return o?o.displayName||`${o.givenName} ${o.familyName}`.trim():r.trim()}).join(", ")),{displayName:i,avatar:s}}let a=e.get(t.chat_identifier)||e.get(t.chat_identifier.toLowerCase());if(a){let s=a.displayName||`${a.givenName} ${a.familyName}`.trim()||t.chat_identifier;if(t.is_from_me)return{displayName:s,avatar:{source:l.Icon.Reply,tintColor:l.Color.SecondaryText},contactId:a.id};let i=n?It(a.imageData):void 0,c=i?{source:i,mask:l.Image.Mask.Circle}:(0,y.getAvatarIcon)(s);return{displayName:s,avatar:c,phoneNumber:a.phoneNumbers[0]?.number,contactId:a.id}}return{displayName:t.chat_identifier,avatar:l.Icon.Person}}var X=require("@raycast/api");function St(t){return[...t.matchedChatIdentifiers,...t.phoneNumbers.map(({number:e})=>e),...t.emailAddresses]}function Q(t){let e=new Map;for(let n of t)for(let a of new Set(St(n)))typeof a!="string"||!a||(e.set(a,n),a.includes("@")&&e.set(a.toLowerCase(),n));return e}var Y="contact-catalog-v1";function K(){return new X.Cache({namespace:"open-chat",capacity:50*1024*1024})}function q(t){return F(t.get(Y))??W()}function V(t,e){let n=U(e);return t.set(Y,H(n)),n}var bt="contact:";function Et(t){if(typeof t!="string")return;let e=t.trim();if(e.includes("@"))return`email:${e.toLowerCase()}`;let n=e.replace(/\D/g,"");if(!(n.length<7))return`phone:${n}`}function Mt(t){return[...new Set([...t.matchedChatIdentifiers,...t.phoneNumbers.map(({number:e})=>e),...t.emailAddresses])]}function I(t){return t.phoneNumbers.find(({number:e})=>e.replace(/\D/g,"").length>=7)?.number??t.emailAddresses.find(e=>e.includes("@"))}function Z(t,e=[]){let n=[t.displayName,t.chat_identifier,...e,...t.group_participants?.split(",")??[]];return[...new Set(n.map(a=>a?.trim()).filter(a=>!!a))]}function Rt(t){let e={kind:"recent",id:t.guid,contactId:t.contactId,chat_guid:t.guid,chat_identifier:t.chat_identifier,service_name:t.service_name,group_name:t.group_name,group_participants:t.group_participants,latest_message_guid:t.latest_message_guid,is_group:t.is_group,displayName:t.displayName,avatar:t.avatar,unread_count:t.unread_count,last_message_date:t.last_message_date};return{...e,keywords:Z(e,t.phoneNumber?[t.phoneNumber]:[])}}function Tt(t,e,n){let a=t.displayName||`${t.givenName} ${t.familyName}`.trim()||e,s={kind:"contact",id:`${bt}${t.id}`,chat_guid:null,chat_identifier:e,service_name:e.includes("@")?"iMessage":"auto",group_name:null,group_participants:null,latest_message_guid:null,is_group:!1,displayName:a,imageData:n?t.imageData:null};return{...s,keywords:Z(s,Mt(t))}}function Ot(t,e){let n=(a,s)=>a<s?-1:a>s?1:0;return n(t.displayName.trim().toLowerCase(),e.displayName.trim().toLowerCase())||n(t.id,e.id)||n(I(t)??"",I(e)??"")}function S(t,e,n=!0){let a=t.filter(r=>!r.is_group||!!r.group_name).map(Rt),s=new Set(a.map(({contactId:r})=>r)),i=new Set,c=[];for(let r of[...e].sort(Ot)){let p=I(r),o=Et(p);!p||!o||s.has(r.id)||i.has(o)||(s.add(r.id),i.add(o),c.push(Tt(r,p,n)))}return{recents:a,contacts:c}}var nt=require("os"),st=require("path"),it=require("@raycast/utils");var b=class{constructor(){this.parents=new Map}add(e){this.parents.has(e)||this.parents.set(e,e)}find(e){this.add(e);let n=this.parents.get(e);if(!n||n===e)return e;let a=this.find(n);return this.parents.set(e,a),a}union(e,n){let a=this.find(e),s=this.find(n);a!==s&&this.parents.set(s,a)}};function g(t){return t?.trim()||void 0}function E(t){return t.is_group===!0||t.is_group===1}function tt(t){let e=Number(t.last_message_timestamp);if(Number.isFinite(e))return e;let n=Date.parse(t.last_message_date??"");return Number.isFinite(n)?n:0}function et(t){let e=Number(t.chat_row_id);return Number.isFinite(e)?e:0}function M(t,e){let n=tt(e)-tt(t);return n!==0?n:et(e)-et(t)}function At(t){return[...t].sort(M)[0]}function wt(t){return[...t].sort(M).map(e=>g(e.display_name)).find(Boolean)}function Dt(t){let e=t.flatMap(a=>[g(a.searchableText),g(a.chat_identifier)]),n=[...new Set(e.filter(a=>!!a))];return n.length>0?n.join(" "):void 0}function Pt(t,e){let n=g(t.group_id),a=g(t.original_group_id),s=n||a;return s?e.find(s):void 0}function xt(t,e){if(!E(t)){let a=g(t.contactId);return a?`direct-contact:${a}`:`direct:${t.chat_identifier}`}let n=Pt(t,e);return n?`group-lineage:${n}`:`group-chat:${t.chat_identifier}`}function Lt(t){let e=At(t);if(!E(e)){let a=Dt(t);return a?{...e,searchableText:a}:e}let n=wt(t);return{...e,display_name:n??null,group_name:n??null}}function R(t){let e=new b;t.forEach(a=>{if(!E(a))return;let s=g(a.group_id),i=g(a.original_group_id);s&&e.add(s),i&&e.add(i),s&&i&&e.union(s,i)});let n=new Map;return t.forEach(a=>{let s=xt(a,e),i=n.get(s);i?i.push(a):n.set(s,[a])}),[...n.values()].map(Lt).sort(M)}var T={UNKNOWN_SENDER:1,SPAM:2};function at({filterSpam:t=!1,filterUnknownSenders:e=!1,activityFromNanoseconds:n,activityToNanoseconds:a,limit:s=1e3}={}){let i="",c=[];if(t&&c.push(`(chat.is_filtered IS NULL OR chat.is_filtered != ${T.SPAM})`),e&&c.push(`(chat.is_filtered IS NULL OR chat.is_filtered != ${T.UNKNOWN_SENDER})`),n||a){let r=['activity_chat_message_join.chat_id = chat."ROWID"',...n?[`COALESCE(NULLIF(activity_chat_message_join.message_date, 0), activity_message.date) >= ${n}`]:[],...a?[`COALESCE(NULLIF(activity_chat_message_join.message_date, 0), activity_message.date) < ${a}`]:[]];c.push(`EXISTS (
      SELECT 1
      FROM chat_message_join activity_chat_message_join
      JOIN message activity_message ON activity_chat_message_join.message_id = activity_message."ROWID"
      WHERE ${r.join(`
        AND `)}
    )`)}return c.length>0&&(i=`AND (${c.join(" AND ")})`),`
    SELECT
      chat.ROWID AS chat_row_id,
      chat.guid,
      chat.chat_identifier,
      NULLIF(TRIM(chat.display_name), '') AS display_name,
      chat.service_name,
      chat.group_id,
      chat.original_group_id,
      (
        SELECT latest_message.guid
        FROM chat_message_join latest_chat_message_join
        JOIN message latest_message ON latest_chat_message_join.message_id = latest_message."ROWID"
        WHERE latest_chat_message_join.chat_id = chat."ROWID"
        ORDER BY latest_chat_message_join.message_date DESC, latest_chat_message_join.message_id DESC
        LIMIT 1
      ) AS latest_message_guid,
      CASE
        WHEN chat.style = 43
          AND chat.properties IS NOT NULL
          AND instr(CAST(chat.properties AS TEXT), 'groupPhotoGuid') > 0
          AND instr(CAST(chat.properties AS TEXT), 'at_') > 0
        THEN (
          SELECT group_photo_attachment.filename
          FROM attachment group_photo_attachment
          WHERE group_photo_attachment.guid = CAST(substr(chat.properties, ((instr(hex(chat.properties), hex('at_')) + 1) / 2), 41) AS TEXT)
          LIMIT 1
        )
        ELSE NULL
      END AS group_photo_path,
      (
        SELECT COUNT(*)
        FROM chat_message_join unread_chat_message_join
        JOIN message unread_message ON unread_chat_message_join.message_id = unread_message.ROWID
        WHERE unread_chat_message_join.chat_id = chat.ROWID
          AND unread_message.is_from_me = 0
          AND unread_message.is_read = 0
      ) AS unread_count,
      CASE
        WHEN EXISTS(SELECT 1 FROM pragma_table_info('chat') WHERE name='is_filtered')
        THEN chat.is_filtered
        ELSE NULL
      END AS is_filtered,
      CASE
        WHEN chat.style = 43 AND NULLIF(TRIM(chat.display_name), '') IS NOT NULL
        THEN NULLIF(TRIM(chat.display_name), '')
        ELSE NULL
      END AS group_name,
      CASE WHEN chat.style = 43 THEN 1 ELSE 0 END AS is_group,
      CAST(MAX(chat_message_join.message_date) AS TEXT) AS last_message_timestamp,
      strftime('%Y-%m-%dT%H:%M:%fZ', datetime(
        MAX(chat_message_join.message_date) / 1000000000 + strftime('%s', '2001-01-01'),
        'unixepoch'
      )) AS last_message_date,
      CASE
        WHEN chat.style = 43 THEN (
          SELECT GROUP_CONCAT(DISTINCT group_handle.id)
          FROM chat_handle_join group_chat_handle_join
          JOIN handle group_handle ON group_chat_handle_join.handle_id = group_handle."ROWID"
          WHERE group_chat_handle_join.chat_id = chat."ROWID"
        )
        ELSE (
          SELECT direct_handle.id
          FROM chat_handle_join direct_chat_handle_join
          JOIN handle direct_handle ON direct_chat_handle_join.handle_id = direct_handle."ROWID"
          WHERE direct_chat_handle_join.chat_id = chat."ROWID"
          LIMIT 1
        )
      END AS group_participants
    FROM
      chat
      JOIN chat_message_join ON chat."ROWID" = chat_message_join.chat_id
    WHERE
      chat.chat_identifier IS NOT NULL
      AND chat.chat_identifier != ''
      ${i}
    GROUP BY
      chat.ROWID
    ORDER BY
      MAX(chat_message_join.message_date) DESC
    LIMIT ${s};
  `}function O(t,e){let n=Date.parse(t);if(!Number.isFinite(n))throw new Error(`${e} must be an ISO 8601 date-time.`);return((BigInt(n)-978307200000n)*1000000n).toString()}var vt=(0,st.resolve)((0,nt.homedir)(),"Library/Messages/chat.db");async function rt(t="",e={}){let n=e.limit??50;if(!Number.isInteger(n)||n<1||n>100)throw new Error("limit must be an integer between 1 and 100.");let a=e.from?O(e.from,"from"):void 0,s=e.to?O(e.to,"to"):void 0;if(a&&s&&BigInt(a)>BigInt(s))throw new Error("from must not be later than to.");let i=await(0,it.executeSQL)(vt,at({activityFromNanoseconds:a,activityToNanoseconds:s}));if(!i)return[];let r=R(i).map(d=>({chat:d,info:{chat_identifier:d.chat_identifier,is_group:!!d.is_group,display_name:d.display_name,group_participants:d.group_participants,group_photo_path:d.group_photo_path}})),p=[...new Set(r.flatMap(({info:d})=>J(d)))],o=e.contacts??await $(p),u=Q(o),m=r.map(({chat:d,info:_})=>{let{contactId:pt,displayName:D,phoneNumber:ut}=z(_,u);return{...d,contactId:pt,displayName:D,phoneNumber:ut,is_group:!!d.is_group,searchableText:N(d,D)}}),w=R(m).filter(d=>!(e.unreadOnly&&!(Number(d.unread_count)>0)));if(!t)return w.slice(0,n);let dt=t.toLowerCase().split(/\s+/).filter(d=>d.length>0);return w.filter(d=>{let _=d.searchableText??N(d,d.displayName);return h(_,dt)}).slice(0,n)}var jt=300*1e3,A;function $t(t){return t.toLowerCase().split(/\s+/).filter(Boolean)}async function kt(){let t=K(),e=q(t);return e.updatedAtEpochMs>Date.now()-jt?B(e):(A??=(async()=>{let n=await k();return V(t,n),n})().finally(()=>{A=void 0}),A)}function ot(t){return{kind:t.kind==="recent"?"chat":"contact",chatGuid:t.chat_guid??null,chatIdentifier:t.chat_identifier,displayName:t.displayName,service:t.service_name,isGroup:t.is_group,participants:t.group_participants?.split(",").map(e=>e.trim())??[],unreadCount:t.kind==="recent"?Number(t.unread_count??0):null,lastMessageDate:t.kind==="recent"?t.last_message_date??null:null}}async function ct(t="",e={}){let n=e.limit??50,a=!!(e.unreadOnly||e.from||e.to),s=$t(t),i=s.length&&!a?await kt():void 0,c=await rt(t,{...e,contacts:i});if(!s.length||a)return S(c,[],!1).recents.map(ot).slice(0,n);let r=S(c,i??[],!1),p=r.contacts.filter(o=>h(o.keywords.join(" "),s));return[...r.recents,...p].map(ot).slice(0,n)}async function Wt(t){try{let e=await ct(t.searchTerm,{unreadOnly:t.unreadOnly,from:t.from,to:t.to,limit:t.limit});return e.length===0?"No matching chats or contacts were found.":{recipients:e}}catch(e){return e instanceof Error&&e.message.includes("database")?"The user can't access the chat database":`Could not search chats: ${e instanceof Error?e.message:"Unknown error"}`}}
