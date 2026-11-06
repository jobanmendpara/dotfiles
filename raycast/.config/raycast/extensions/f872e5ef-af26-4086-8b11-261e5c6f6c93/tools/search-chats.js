"use strict";var N=Object.defineProperty;var gt=Object.getOwnPropertyDescriptor;var ft=Object.getOwnPropertyNames;var ht=Object.prototype.hasOwnProperty;var _t=(t,e)=>{for(var a in e)N(t,a,{get:e[a],enumerable:!0})},Ct=(t,e,a,n)=>{if(e&&typeof e=="object"||typeof e=="function")for(let s of ft(e))!ht.call(t,s)&&s!==a&&N(t,s,{get:()=>e[s],enumerable:!(n=gt(e,s))||n.enumerable});return t};var yt=t=>Ct(N({},"__esModule",{value:!0}),t);var Wt={};_t(Wt,{default:()=>Bt});module.exports=yt(Wt);var x=require("@raycast/api"),L=require("path"),v=require("fs/promises"),j=require("child_process");async function $(t,...e){if(process.platform==="win32")return Promise.reject(new Error("Swift functions are not supported on Windows"));let a=(0,L.join)(x.environment.assetsPath,"compiled_raycast_swift","contacts");return await(0,v.chmod)(a,"755"),new Promise((n,s)=>{let r=[t];for(let o of e)try{r.push(JSON.stringify(o,(u,l)=>l===void 0?null:l))}catch(u){s(new h("Failed to serialize input to JSON: "+u.message));return}let c=(0,j.spawn)(a,r),p=[],i=[];c.stdout?.on("data",o=>{p.push(o.toString())}),c.stderr?.on("data",o=>{i.push(o.toString())}),c.on("exit",o=>{if(o===0)try{let u=p.join("").trim();u.length!=0?n(JSON.parse(u)):n(null)}catch(u){let l=new h("Failed to deserialize result from JSON: "+u.message);l.stdout=p.join("").trim(),l.stderr=i.join("").trim(),s(l)}else{let u=new h(i.join("").trim()||p.join("").trim()||"Could not get any data");u.stdout=p.join("").trim(),u.stderr=i.join("").trim(),s(u)}}),c.on("error",o=>{s(o)})})}async function k(t){return await $("fetchContactsForChatIdentifiers",t)}async function B(){return await $("fetchAllContacts")}var h=class extends Error{constructor(e){super(e),this.name="SwiftError"}};function W(){return{version:1,updatedAtEpochMs:0,contacts:[]}}function Nt(t){return{id:t.id,givenName:t.givenName,familyName:t.familyName,displayName:t.displayName||`${t.givenName} ${t.familyName}`.trim(),phoneNumbers:t.phoneNumbers.map(({number:e,countryCode:a})=>({number:e,countryCode:a})),emailAddresses:t.emailAddresses.map(e=>e.toLowerCase())}}function U(t){return{version:1,updatedAtEpochMs:Date.now(),contacts:t.map(Nt)}}function It(t){let e=t.emailAddresses.map(n=>n.toLowerCase()),a=t.phoneNumbers.map(({number:n,countryCode:s})=>({number:n,countryCode:s}));return{id:t.id,givenName:t.givenName,familyName:t.familyName,displayName:t.displayName||`${t.givenName} ${t.familyName}`.trim(),phoneNumbers:a,emailAddresses:e,matchedChatIdentifiers:[...a.map(({number:n})=>n),...e],imageData:null}}function F(t){return t.contacts.map(It)}function St(t){if(!t||typeof t!="object")return!1;let e=t;return typeof e.id=="string"&&typeof e.givenName=="string"&&typeof e.familyName=="string"&&typeof e.displayName=="string"&&Array.isArray(e.phoneNumbers)&&Array.isArray(e.emailAddresses)}function H(t){if(t)try{let e=JSON.parse(t);return e?.version!==1||!Array.isArray(e.contacts)?void 0:{version:1,updatedAtEpochMs:typeof e.updatedAtEpochMs=="number"?e.updatedAtEpochMs:0,contacts:e.contacts.filter(St).map(a=>({id:a.id,givenName:a.givenName,familyName:a.familyName,displayName:a.displayName,phoneNumbers:a.phoneNumbers.filter(n=>n&&typeof n.number=="string").map(n=>({number:n.number,countryCode:typeof n.countryCode=="string"?n.countryCode:null})),emailAddresses:a.emailAddresses.filter(n=>typeof n=="string").map(n=>n.toLowerCase())}))}}catch{return}}function G(t){return JSON.stringify(t)}var J=require("os"),m=require("@raycast/api"),I=require("@raycast/utils");function S(t,e){return`${t.chat_identifier} ${e} ${t.group_participants||""}`.toLowerCase()}function C(t,e){let a=t.toLowerCase(),n=0;return e.every(s=>{let r=a.indexOf(s,n);return r<0?!1:(n=r+s.length,!0)})}function z(t){return t.is_group?t.group_participants?.split(",").map(e=>e.trim()).filter(Boolean)??[]:[t.chat_identifier]}function Et(t){if(!(typeof t!="string"||!t))return t.startsWith("iVBORw0KGgo")?`data:image/png;base64,${t}`:`data:image/jpeg;base64,${t}`}var Gt={audio:{icon:m.Icon.Play,text:"Audio",actionTitle:"Play Audio"},image:{icon:m.Icon.Image,text:"Image",actionTitle:"Open Image"},video:{icon:m.Icon.Video,text:"Video",actionTitle:"Play Video"},default:{icon:m.Icon.Document,text:"File",actionTitle:"Open File"}};function Q(t,e,a=!0){if(t.is_group){let s=t.group_photo_path?{source:t.group_photo_path.replace(/^~/,(0,J.homedir)()),mask:m.Image.Mask.Circle}:m.Icon.AddPerson,r=t.display_name||"Group Chat";return!t.display_name&&t.group_participants&&(r=t.group_participants.split(",").map(p=>{let i=p.trim(),o=e.get(i)||e.get(i.toLowerCase());return o?o.displayName||`${o.givenName} ${o.familyName}`.trim():p.trim()}).join(", ")),{displayName:r,avatar:s}}let n=e.get(t.chat_identifier)||e.get(t.chat_identifier.toLowerCase());if(n){let s=n.displayName||`${n.givenName} ${n.familyName}`.trim()||t.chat_identifier;if(t.is_from_me)return{displayName:s,avatar:{source:m.Icon.Reply,tintColor:m.Color.SecondaryText},contactId:n.id};let r=a?Et(n.imageData):void 0,c=r?{source:r,mask:m.Image.Mask.Circle}:(0,I.getAvatarIcon)(s);return{displayName:s,avatar:c,phoneNumber:n.phoneNumbers[0]?.number,contactId:n.id}}return{displayName:t.chat_identifier,avatar:m.Icon.Person}}var Y=require("@raycast/api");function Mt(t){return[...t.matchedChatIdentifiers,...t.phoneNumbers.map(({number:e})=>e),...t.emailAddresses]}function X(t){let e=new Map;for(let a of t)for(let n of new Set(Mt(a)))typeof n!="string"||!n||(e.set(n,a),n.includes("@")&&e.set(n.toLowerCase(),a));return e}var K="contact-catalog-v1";function q(){return new Y.Cache({namespace:"open-chat",capacity:50*1024*1024})}function V(t){return H(t.get(K))??W()}function Z(t,e){let a=U(e);return t.set(K,G(a)),a}var bt="contact:";function tt(t){if(typeof t!="string")return;let e=t.trim();if(e.includes("@"))return`email:${e.toLowerCase()}`;let a=e.replace(/\D/g,"");if(!(a.length<7))return`phone:${a.length>9?a.slice(-9):a}`}function et(t){return[...new Set([...t.matchedChatIdentifiers,...t.phoneNumbers.map(({number:e})=>e),...t.emailAddresses])]}function E(t){return t.phoneNumbers.find(({number:e})=>e.replace(/\D/g,"").length>=7)?.number??t.emailAddresses.find(e=>e.includes("@"))}function at(t,e=[]){let a=[t.displayName,t.chat_identifier,...e,...t.group_participants?.split(",")??[]];return[...new Set(a.map(n=>n?.trim()).filter(n=>!!n))]}function Tt(t){let e={kind:"recent",id:t.guid,chat_guid:t.guid,chat_identifier:t.chat_identifier,service_name:t.service_name,group_name:t.group_name,group_participants:t.group_participants,latest_message_guid:t.latest_message_guid,is_group:t.is_group,displayName:t.displayName,avatar:t.avatar,unread_count:t.unread_count,last_message_date:t.last_message_date};return{...e,keywords:at(e,t.phoneNumber?[t.phoneNumber]:[])}}function Rt(t,e,a){let n=t.displayName||`${t.givenName} ${t.familyName}`.trim()||e,s={kind:"contact",id:`${bt}${t.id}`,chat_guid:null,chat_identifier:e,service_name:e.includes("@")?"iMessage":"auto",group_name:null,group_participants:null,latest_message_guid:null,is_group:!1,displayName:n,imageData:a?t.imageData:null};return{...s,keywords:at(s,et(t))}}function Ot(t,e){let a=(n,s)=>n<s?-1:n>s?1:0;return a(t.displayName.trim().toLowerCase(),e.displayName.trim().toLowerCase())||a(t.id,e.id)||a(E(t)??"",E(e)??"")}function M(t,e,a=!0){let n=t.filter(i=>!i.is_group||!!i.group_name).map(Tt),s=t.filter(i=>!i.is_group),r=new Set(s.map(({contactId:i})=>i).filter(i=>!!i)),c=new Set(s.map(({chat_identifier:i})=>tt(i)).filter(i=>!!i)),p=[];for(let i of[...e].sort(Ot)){let o=E(i);if(!o)continue;let u=r.has(i.id);r.add(i.id);let l=et(i).map(tt).filter(f=>!!f),_=l.some(f=>c.has(f));l.forEach(f=>c.add(f)),!(u||_)&&p.push(Rt(i,o,a))}return{recents:n,contacts:p}}var it=require("os"),ot=require("path"),ct=require("@raycast/utils");var b=class{constructor(){this.parents=new Map}add(e){this.parents.has(e)||this.parents.set(e,e)}find(e){this.add(e);let a=this.parents.get(e);if(!a||a===e)return e;let n=this.find(a);return this.parents.set(e,n),n}union(e,a){let n=this.find(e),s=this.find(a);n!==s&&this.parents.set(s,n)}};function g(t){return t?.trim()||void 0}function T(t){return t.is_group===!0||t.is_group===1}function nt(t){let e=Number(t.last_message_timestamp);if(Number.isFinite(e))return e;let a=Date.parse(t.last_message_date??"");return Number.isFinite(a)?a:0}function st(t){let e=Number(t.chat_row_id);return Number.isFinite(e)?e:0}function R(t,e){let a=nt(e)-nt(t);return a!==0?a:st(e)-st(t)}function At(t){return[...t].sort(R)[0]}function wt(t){return[...t].sort(R).map(e=>g(e.display_name)).find(Boolean)}function Dt(t){let e=t.flatMap(n=>[g(n.searchableText),g(n.chat_identifier)]),a=[...new Set(e.filter(n=>!!n))];return a.length>0?a.join(" "):void 0}function Pt(t,e){let a=g(t.group_id),n=g(t.original_group_id),s=a||n;return s?e.find(s):void 0}function xt(t,e){if(!T(t)){let n=g(t.contactId);return n?`direct-contact:${n}`:`direct:${t.chat_identifier}`}let a=Pt(t,e);return a?`group-lineage:${a}`:`group-chat:${t.chat_identifier}`}function Lt(t){let e=At(t);if(!T(e)){let n=Dt(t);return n?{...e,searchableText:n}:e}let a=wt(t);return{...e,display_name:a??null,group_name:a??null}}function O(t){let e=new b;t.forEach(n=>{if(!T(n))return;let s=g(n.group_id),r=g(n.original_group_id);s&&e.add(s),r&&e.add(r),s&&r&&e.union(s,r)});let a=new Map;return t.forEach(n=>{let s=xt(n,e),r=a.get(s);r?r.push(n):a.set(s,[n])}),[...a.values()].map(Lt).sort(R)}var A={UNKNOWN_SENDER:1,SPAM:2};function rt({filterSpam:t=!1,filterUnknownSenders:e=!1,activityFromNanoseconds:a,activityToNanoseconds:n,limit:s=1e3}={}){let r="",c=[];if(t&&c.push(`(chat.is_filtered IS NULL OR chat.is_filtered != ${A.SPAM})`),e&&c.push(`(chat.is_filtered IS NULL OR chat.is_filtered != ${A.UNKNOWN_SENDER})`),a||n){let p=['activity_chat_message_join.chat_id = chat."ROWID"',...a?[`COALESCE(NULLIF(activity_chat_message_join.message_date, 0), activity_message.date) >= ${a}`]:[],...n?[`COALESCE(NULLIF(activity_chat_message_join.message_date, 0), activity_message.date) < ${n}`]:[]];c.push(`EXISTS (
      SELECT 1
      FROM chat_message_join activity_chat_message_join
      JOIN message activity_message ON activity_chat_message_join.message_id = activity_message."ROWID"
      WHERE ${p.join(`
        AND `)}
    )`)}return c.length>0&&(r=`AND (${c.join(" AND ")})`),`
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
      ${r}
    GROUP BY
      chat.ROWID
    ORDER BY
      MAX(chat_message_join.message_date) DESC
    LIMIT ${s};
  `}function w(t,e){let a=Date.parse(t);if(!Number.isFinite(a))throw new Error(`${e} must be an ISO 8601 date-time.`);return((BigInt(a)-978307200000n)*1000000n).toString()}var vt=(0,ot.resolve)((0,it.homedir)(),"Library/Messages/chat.db");async function dt(t="",e={}){let a=e.limit??50;if(!Number.isInteger(a)||a<1||a>100)throw new Error("limit must be an integer between 1 and 100.");let n=e.from?w(e.from,"from"):void 0,s=e.to?w(e.to,"to"):void 0;if(n&&s&&BigInt(n)>BigInt(s))throw new Error("from must not be later than to.");let r=await(0,ct.executeSQL)(vt,rt({activityFromNanoseconds:n,activityToNanoseconds:s}));if(!r)return[];let p=O(r).map(d=>({chat:d,info:{chat_identifier:d.chat_identifier,is_group:!!d.is_group,display_name:d.display_name,group_participants:d.group_participants,group_photo_path:d.group_photo_path}})),i=[...new Set(p.flatMap(({info:d})=>z(d)))],o=e.contacts??await k(i),u=X(o),l=p.map(({chat:d,info:y})=>{let{contactId:mt,displayName:P,phoneNumber:lt}=Q(y,u);return{...d,contactId:mt,displayName:P,phoneNumber:lt,is_group:!!d.is_group,searchableText:S(d,P)}}),_=O(l).filter(d=>!(e.unreadOnly&&!(Number(d.unread_count)>0)));if(!t)return _.slice(0,a);let f=t.toLowerCase().split(/\s+/).filter(d=>d.length>0);return _.filter(d=>{let y=d.searchableText??S(d,d.displayName);return C(y,f)}).slice(0,a)}var jt=300*1e3,D;function $t(t){return t.toLowerCase().split(/\s+/).filter(Boolean)}async function kt(){let t=q(),e=V(t);return e.updatedAtEpochMs>Date.now()-jt?F(e):(D??=(async()=>{let a=await B();return Z(t,a),a})().finally(()=>{D=void 0}),D)}function pt(t){return{kind:t.kind==="recent"?"chat":"contact",chatGuid:t.chat_guid??null,chatIdentifier:t.chat_identifier,displayName:t.displayName,service:t.service_name,isGroup:t.is_group,participants:t.group_participants?.split(",").map(e=>e.trim())??[],unreadCount:t.kind==="recent"?Number(t.unread_count??0):null,lastMessageDate:t.kind==="recent"?t.last_message_date??null:null}}async function ut(t="",e={}){let a=e.limit??50,n=!!(e.unreadOnly||e.from||e.to),s=$t(t),r=s.length&&!n?await kt():void 0,c=await dt(t,{...e,contacts:r});if(!s.length||n)return M(c,[],!1).recents.map(pt).slice(0,a);let p=M(c,r??[],!1),i=p.contacts.filter(o=>C(o.keywords.join(" "),s));return[...p.recents,...i].map(pt).slice(0,a)}async function Bt(t){try{let e=await ut(t.searchTerm,{unreadOnly:t.unreadOnly,from:t.from,to:t.to,limit:t.limit});return e.length===0?"No matching chats or contacts were found.":{recipients:e}}catch(e){return e instanceof Error&&e.message.includes("database")?"The user can't access the chat database":`Could not search chats: ${e instanceof Error?e.message:"Unknown error"}`}}
