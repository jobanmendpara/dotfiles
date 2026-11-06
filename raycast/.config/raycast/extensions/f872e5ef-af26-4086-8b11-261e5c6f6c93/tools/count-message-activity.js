"use strict";var l=Object.defineProperty;var M=Object.getOwnPropertyDescriptor;var B=Object.getOwnPropertyNames;var G=Object.prototype.hasOwnProperty;var $=(e,t)=>{for(var r in t)l(e,r,{get:t[r],enumerable:!0})},W=(e,t,r,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of B(t))!G.call(e,n)&&n!==r&&l(e,n,{get:()=>t[n],enumerable:!(i=M(t,n))||i.enumerable});return e};var U=e=>W(l({},"__esModule",{value:!0}),e);var Q={};$(Q,{default:()=>P});module.exports=U(Q);var O=require("crypto"),I=require("os"),w=require("path"),m=require("@raycast/utils");function h(e,t){let r=Date.parse(e);if(!Number.isFinite(r))throw new Error(`${t} must be an ISO 8601 date-time.`);return((BigInt(r)-978307200000n)*1000000n).toString()}var f=(0,w.resolve)((0,I.homedir)(),"Library/Messages/chat.db"),H=20,C=100,R=1,y="COALESCE(NULLIF(chat_message_join.message_date, 0), message.date)";function A(e){return`'${e.replace(/'/g,"''")}'`}function x(e){if(e===void 0)return H;if(!Number.isInteger(e)||e<1||e>C)throw new Error(`limit must be an integer between 1 and ${C}.`);return e}function F(e){let t=`datetime(${y} / 1000000000 + strftime('%s', '2001-01-01'), 'unixepoch', 'localtime')`;switch(e){case"day":return`strftime('%Y-%m-%d', ${t})`;case"week":return`strftime('%Y-W%W', ${t})`;case"month":return`strftime('%Y-%m', ${t})`;case"year":return`strftime('%Y', ${t})`;case"total":return"'total'"}}function j(e,t){return(0,O.createHash)("sha256").update(JSON.stringify({from:e.from||null,to:t,interval:e.interval??"total",chatGuids:[...e.chatGuids??[]].sort(),chatType:e.chatType||null,breakdown:e.breakdown??"overall",rankBy:e.rankBy??"total"})).digest("base64url")}function Y(e){try{let t=JSON.parse(Buffer.from(e,"base64url").toString("utf8"));if(!t||typeof t!="object")throw new Error;let r=t;if(r.version!==R||!Number.isInteger(r.offset)||Number(r.offset)<0||typeof r.to!="string"||typeof r.fingerprint!="string")throw new Error;return r}catch{throw new Error("The activity cursor is invalid.")}}function J(e){return Buffer.from(JSON.stringify({...e,version:R})).toString("base64url")}async function D(e){let t=e.interval??"total",r=e.breakdown??"overall",i=e.rankBy??"total",n=x(e.limit),c=e.cursor?Y(e.cursor):void 0;if(e.cursor&&r!=="chat")throw new Error("cursor is only supported for chat breakdowns.");if(e.chatGuids&&(e.chatGuids.length<1||e.chatGuids.length>20))throw new Error("chatGuids must contain between 1 and 20 values.");if(e.chatGuids?.some(s=>!s.trim()))throw new Error("chatGuids cannot contain empty values.");let o=c?.to??e.to??new Date().toISOString(),u=e.from?h(e.from,"from"):void 0,E=h(o,"to");if(u&&BigInt(u)>BigInt(E))throw new Error("from must not be later than to.");let p=j(e,o);if(c&&c.fingerprint!==p)throw new Error("The activity cursor belongs to a different query.");let T=[`${y} < ${E}`,u?`${y} >= ${u}`:"",e.chatGuids?.length?`chat.guid IN (${e.chatGuids.map(A).join(", ")})`:"",e.chatType==="group"?"chat.style = 43":e.chatType==="direct"?"chat.style != 43":"",`(message.associated_message_type IS NULL OR (
      message.associated_message_type != 1000
      AND message.associated_message_type NOT BETWEEN 2000 AND 2007
      AND message.associated_message_type NOT BETWEEN 3000 AND 3007
      AND message.associated_message_type != 4000
    ))`].filter(Boolean),N=F(t),d=`
    FROM message
    JOIN chat_message_join ON message.ROWID = chat_message_join.message_id
    JOIN chat ON chat_message_join.chat_id = chat.ROWID
    WHERE ${T.join(" AND ")}
  `;if(r==="overall"){let s=await(0,m.executeSQL)(f,`SELECT
          ${N} AS bucket,
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN message.is_from_me = 1 THEN 1 ELSE 0 END), 0) AS sent,
          COALESCE(SUM(CASE WHEN message.is_from_me = 0 THEN 1 ELSE 0 END), 0) AS received
        ${d}
        GROUP BY bucket
        ORDER BY bucket`)??[];return{breakdown:r,range:{from:e.from??null,to:o},interval:t,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,buckets:s,totals:s.reduce((a,g)=>({total:a.total+Number(g.total),sent:a.sent+Number(g.sent),received:a.received+Number(g.received)}),{total:0,sent:0,received:0})}}let S=c?.offset??0,_=await(0,m.executeSQL)(f,`SELECT
        chat.guid AS chat_guid,
        chat.chat_identifier,
        NULLIF(TRIM(chat.display_name), '') AS display_name,
        chat.service_name,
        CASE WHEN chat.style = 43 THEN 'group' ELSE 'direct' END AS chat_type,
        (
          SELECT GROUP_CONCAT(handle.id)
          FROM chat_handle_join
          JOIN handle ON chat_handle_join.handle_id = handle.ROWID
          WHERE chat_handle_join.chat_id = chat.ROWID
        ) AS participants,
        COUNT(*) AS total,
        COALESCE(SUM(CASE WHEN message.is_from_me = 1 THEN 1 ELSE 0 END), 0) AS sent,
        COALESCE(SUM(CASE WHEN message.is_from_me = 0 THEN 1 ELSE 0 END), 0) AS received
      ${d}
      GROUP BY chat.ROWID
      ORDER BY ${i==="sent"?"sent":i==="received"?"received":"total"} DESC, chat.ROWID DESC
      LIMIT ${n+1} OFFSET ${S}`)??[],k=_.length>n,b=_.slice(0,n),v=b.map(s=>s.chat_guid),L=v.length?await(0,m.executeSQL)(f,`SELECT
          chat.guid AS chat_guid,
          ${N} AS bucket,
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN message.is_from_me = 1 THEN 1 ELSE 0 END), 0) AS sent,
          COALESCE(SUM(CASE WHEN message.is_from_me = 0 THEN 1 ELSE 0 END), 0) AS received
        ${d}
          AND chat.guid IN (${v.map(A).join(", ")})
        GROUP BY chat.ROWID, bucket
        ORDER BY chat.ROWID, bucket`)??[]:[];return{breakdown:r,range:{from:e.from??null,to:o},interval:t,timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,chats:b.map(s=>({chatGuid:s.chat_guid,chatIdentifier:s.chat_identifier,displayName:s.display_name||s.chat_identifier,service:s.service_name,type:s.chat_type,participants:s.participants?.split(",")??[],total:Number(s.total),sent:Number(s.sent),received:Number(s.received),countsByBucket:L.filter(a=>a.chat_guid===s.chat_guid).map(a=>({bucket:a.bucket,total:Number(a.total),sent:Number(a.sent),received:Number(a.received)}))})),...k?{nextCursor:J({offset:S+n,to:o,fingerprint:p})}:{}}}async function P(e){try{return await D({...e,chatGuids:e.chatGuids?.split(",").map(t=>t.trim()).filter(Boolean)})}catch(t){if(t instanceof Error&&t.message.includes("database"))return"Cannot access the Messages database. Grant Raycast Full Disk Access in System Settings \u2192 Privacy & Security \u2192 Full Disk Access.";throw t}}
