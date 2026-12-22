"use strict";var T=Object.defineProperty;var _e=Object.getOwnPropertyDescriptor;var Ee=Object.getOwnPropertyNames;var Oe=Object.prototype.hasOwnProperty;var Ae=(e,t)=>{for(var n in t)T(e,n,{get:t[n],enumerable:!0})},Me=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Ee(t))!Oe.call(e,o)&&o!==n&&T(e,o,{get:()=>t[o],enumerable:!(i=_e(t,o))||i.enumerable});return e};var Te=e=>Me(T({},"__esModule",{value:!0}),e);var bt={};Ae(bt,{default:()=>ht});module.exports=Te(bt);var p=require("@raycast/api");var k=require("@raycast/api");async function $(){let e=(0,k.getPreferenceValues)(),t=await k.LocalStorage.allItems(),n=i=>t[`sleepOption.${i}`]??e[i];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var V=require("@raycast/api"),z=require("path"),q=require("fs/promises"),X=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,z.join)(V.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,q.chmod)(n,"755"),new Promise((i,o)=>{let r=(0,X.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),a=[],c=[];r.stdout?.setEncoding("utf8"),r.stderr?.setEncoding("utf8"),r.stdout?.on("data",u=>{a.push(u)}),r.stderr?.on("data",u=>{c.push(u)}),r.on("exit",u=>{if(u===0)try{let s=a.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let l=new I("Failed to deserialize result from JSON: "+s.message);l.stdout=a.join("").trim(),l.stderr=c.join("").trim(),o(l)}else{let s=new I(c.join("").trim()||a.join("").trim()||"Could not get any data");s.stdout=a.join("").trim(),s.stderr=c.join("").trim(),o(s)}}),r.on("error",u=>{o(u)});try{let u=JSON.stringify(t);r.stdin.write(u),r.stdin.end()}catch(u){o(new I("Failed to serialize input to JSON: "+u.message))}})}var g={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},Z=g.start_caffeinate,It=g.start_caffeinate_worker,De=g.stop_caffeinate,Re=g.stop_caffeinate_if_matches,vt=g.is_caffeinate_running,Q=g.get_caffeinate_state,Ne=g.list_processes;var I=class extends Error{constructor(t){super(t),this.name="RustError"}};function ee(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function te({hours:e=0,minutes:t=0,seconds:n=0},i=Date.now()){if(![e,t,n].every(o=>Number.isSafeInteger(o)&&o>=0))throw new Error("Please ensure all arguments are non-negative whole numbers within the supported range");return ee(e*3600+t*60+n,i)}function b(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let o=e[++n];if(o===void 0||!/^\d+$/.test(o))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=ee(Number(o))}return t}function Le(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let o=/-w\s+(\d+)/.exec(e);o&&(n=parseInt(o[1],10));let r=/-wh\s+(\d+)/.exec(e);r&&(i=parseInt(r[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function ne(e,t){let{durationSeconds:n,pid:i,windowHandle:o}=Le(e),{preventDisplay:r,preventSystem:a}=await $();return{sessionId:await Z({preventDisplay:r,preventSystem:a,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:o}),prevention:{display:r,system:a,systemOnAC:!1}}}async function ie(){let e=await Q();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var A=require("@raycast/api"),he=require("node:child_process");var m=require("@raycast/api"),E=require("node:child_process"),ue=require("node:crypto"),f=require("node:fs/promises"),h=require("node:path"),N=require("node:timers/promises");var oe=require("node:child_process"),re=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Fe=`ObjC.import("Foundation");
${re}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,je=`function activeAssertions(byPid) {
  const assertions = [];
  const pids = byPid.allKeys;
  for (let i = 0; i < pids.count; i++) {
    const pid = Number(ObjC.unwrap(pids.objectAtIndex(i)));
    const list = byPid.objectForKey(pids.objectAtIndex(i));
    for (let j = 0; j < list.count; j++) {
      const assertion = list.objectAtIndex(j);
      if (ObjC.unwrap(assertion.objectForKey("AssertLevel")) === 0) continue;
      if (ObjC.unwrap(assertion.objectForKey("AssertionIsStateSuspended")) === true) continue;
      assertions.push({ pid, type: ObjC.unwrap(assertion.objectForKey("AssertType")) });
    }
  }
  return assertions;
}`,Ue=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Je=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${re}
${je}
${Ue}
function run(argv) {
  const session = ObjC.castRefToObject($.CGSessionCopyCurrentDictionary());
  const flag = (key) => !session.isNil() && Boolean(ObjC.unwrap(session.objectForKey(key)));
  const displays = Ref();
  if ($.CGGetActiveDisplayList(0, null, displays) !== 0) throw new Error("Cannot list displays");
  const byPid = Ref();
  if ($.IOPMCopyAssertionsByProcess(byPid) !== 0) throw new Error("Cannot read power assertions");
  const state = {
    onConsole: flag("kCGSSessionOnConsoleKey"),
    locked: flag("CGSSessionScreenIsLocked"),
    displays: displays[0],
    assertions: activeAssertions(ObjC.castRefToObject(byPid[0])),
    delay: lockScreenDelay(argv[0]),
    // loginwindow's session clock: kCGEventSourceStateCombinedSessionState, kCGAnyInputEventType (not bridged).
    idle: $.CGEventSourceSecondsSinceLastEventType(0, 0xffffffff),
  };
  return launchVerdict(Number(argv[1]), state) + " " + state.delay;
}`,Be=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
# ps exits 0 without output when it can't read the process table, and 1 both once the PID is gone and when it fails.
owner() {
  lstart=$(ps -p "$pid" -o lstart= 2>/dev/null) || { kill -0 "$pid" 2>/dev/null && return 1; return 2; }
  [ -n "$lstart" ] || return 1
  [ "$(echo $lstart)" = "$started" ] || return 2
}
read_limit() {
  fresh=0
  value=$(osascript -l JavaScript -e "$COFFEE_IDLE_TIME" com.apple.screensaver 2>/dev/null) || return
  case $value in "" | *[!0-9]*) return 1 ;; esac
  limit=$value
}
sample_idle() {
  value=$(ioreg -c IOHIDSystem -d 4 | awk '/HIDIdleTime/ { printf "%d", $NF / 1000000; exit }')
  case $value in "" | *[!0-9]*) return 1 ;; esac
  idle=$value
}
# HIDIdleTime only falls on input, and otherwise grows at least as much as each requested sleep.
# A sleep that overran by a whole delay could hide input, so that counts too.
had_input() {
  [ $((idle + 1)) -lt $((last + slept * 1000)) ] || [ "$overran" -ge $((limit * 1000)) ]
}
wake_in() {
  [ $((($1 + 999) / 1000)) -lt $delay ] && delay=$((($1 + 999) / 1000))
}
decide() {
  set -- $(osascript -l JavaScript -e "$COFFEE_DECISION" com.apple.screensaver "$pid" 2>/dev/null)
  [ $# = 2 ] || return
  case $2 in *[!0-9]*) return 1 ;; esac
  verdict=$1 limit=$2 fresh=0
}
start_screen_saver() {
  pgrep -q -x -u "$uid" ScreenSaverEngine
  case $? in
    0) armed=0 ;;
    # A Touch ID unlock resets only this HID clock, so sample it last; kill -0 then catches caffeinate exiting meanwhile.
    1) owner && sample_idle && [ "$idle" -ge $((limit * 1000)) ] && kill -0 "$pid" 2>/dev/null &&
      open -b com.apple.ScreenSaver.Engine && armed=0 ;;
  esac
}
# /usr/bin/time times the sleep on CLOCK_MONOTONIC, which setting the clock doesn't move.
# That only matters while input would change something.
pause() {
  measured=$((delay * 1000))
  if [ $armed = 1 ] && [ -z "$blocked" ]; then
    sleep "$delay"
  else
    timed=$(command time -p sleep "$delay" 2>&1 >/dev/null |
      awk '$1 == "real" && $2 ~ /^[0-9]+[.][0-9]+$/ { printf "%d", $2 * 1000 + 0.5; exit }')
    case $timed in "" | *[!0-9]*) ;; *) measured=$timed ;; esac
  fi
  slept=$((slept + delay)) overran=$((overran + measured - delay * 1000)) fresh=$((fresh + delay))
}
while :; do
  owner
  case $? in 0) unknown=0 ;; 1) unknown=$((unknown + 1)) ;; *) break ;; esac
  [ $unknown -ge 20 ] && break
  delay=15
  if [ $unknown = 0 ]; then
    # Idle time means nothing without a delay, so read it before sampling.
    [ $fresh -ge 60 ] && [ "\${limit:-0}" = 0 ] && read_limit
    if [ "\${limit:-0}" -gt 0 ] && sample_idle; then
      had_input && armed=1 blocked=
      # A block whose own sample failed waits from this one.
      [ "$blocked" = next ] && blocked=$idle
      last=$idle slept=0 overran=0
      # Wait out the delay in force when the blocker was seen, unless the delay has since shortened.
      held=0
      [ -n "$blocked" ] && held=$((blocked + (blocked_for < limit ? blocked_for : limit) * 1000))
      if [ "$idle" -lt $((limit * 1000)) ]; then
        wake_in $((limit * 1000 - idle))
      elif [ $armed = 1 ] && [ "$idle" -lt $held ]; then
        wake_in $((held - idle))
      elif [ $armed = 1 ] && decide; then
        case $verdict in
          launch) start_screen_saver ;;
          # The wait starts after the decision, which can be slow.
          blocked)
            blocked_for=$limit blocked=next
            sample_idle && blocked=$idle last=$idle
            ;;
        esac
      fi
    fi
    if [ $fresh -ge 60 ] && [ "\${limit:-0}" != 0 ]; then
      previous=$limit
      read_limit
      # Act on a changed delay now rather than after another sleep.
      [ "$limit" = "$previous" ] || continue
    fi
  fi
  pause
done`;function ae({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,oe.spawn)("/bin/sh",["-c",Be,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Fe,COFFEE_DECISION:Je}});i.once("error",n),i.unref()}catch(i){n(i)}}var v="caffeinationSession",se="legacySessionCutoff",He=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,x="/usr/bin/caffeinate",Ke=5e3,We=5e3,Ge=50,Ye=500,Ve=40,ce=40,ze=25;function L(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function F(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function j(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function qe(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function fe(e,t,n){return new Promise((i,o)=>{(0,E.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ke,maxBuffer:8*1024*1024},(r,a,c)=>{r&&!(n&&r.code===1&&!a.trim()&&!c.trim())?o(r):!r&&!a.trim()?o(new Error(c.trim()||"Cannot read the macOS process table")):i(a)})})}async function de(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await fe([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let o of n.trim().split(`
`)){let r=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(o);if(!r)throw new Error("Cannot read the macOS process table");i.push({pid:Number(r[1]),uid:Number(r[2]),createdAt:r[3].replace(/\s+/g," "),executable:r[4]})}return i}async function Xe(e){return(await fe(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let t=await de(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function le(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function pe(){return Number(process.hrtime.bigint()/1000000n)}function me({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return pe()-e}function R(e){return e.durationSeconds===null?!1:(me(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function Ze(e){let t=me(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function _(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function D(e){return e.code==="ENOENT"}async function U(e){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,h.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,ue.randomUUID)(),o=(0,h.join)(m.environment.supportPath,`caffeination-${i}.lock`),r=`owner-${i}.json`,a=!1,c,u=0;await(0,f.mkdir)(o,{mode:448});try{await(0,f.writeFile)((0,h.join)(o,r),JSON.stringify(n),{mode:384});let s=Date.now()+We;for(;!a;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(o,t),a=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(t);if(y.length===0){await(0,f.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let M=(0,h.join)(t,y[0]),P=JSON.parse(await(0,f.readFile)(M,"utf8"));if(!P||!Number.isSafeInteger(P.pid)||P.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let Y=`${y[0]}:${(await(0,f.stat)(M)).mtimeMs}`;if(u=Y===c?u+1:0,c=Y,u>=Ve||!_(P,await C(P.pid))){await(0,f.unlink)(M),await(0,f.rmdir)(t);continue}}catch(y){if(!D(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,N.setTimeout)(Ge)}}let l=(0,h.join)(t,r),d=setInterval(()=>{let w=new Date;(0,f.utimes)(l,w,w).catch(()=>{})},Ye);try{return await e()}finally{clearInterval(d)}}finally{a?(await(0,f.unlink)((0,h.join)(t,r)).catch(s=>{if(!D(s))throw s}),await(0,f.rmdir)(t).catch(s=>{if(!D(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,f.rm)(o,{recursive:!0,force:!0})}}async function J(e){let t=await m.LocalStorage.getItem(v);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===x&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:L(i.reason),prevention:j(i.prevention)})}catch{}if(n){let i=n.pid,o=e?e.find(({pid:r})=>r===i):await C(i);_(n,o)||(n=void 0)}return n||await m.LocalStorage.removeItem(v),n}async function Qe(){let e=Number(await m.LocalStorage.getItem(se));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(se,String(t)),t}async function et(e,t,{strict:n=!1}={}){let i=await Qe(),o=[];for(let r of e){if(r.executable!==x||r.uid!==process.getuid?.()||r.pid===t?.pid)continue;let a=Date.parse(`${r.createdAt} UTC`);if(!Number.isFinite(a)||a>=i)continue;let c=await Xe(r.pid).catch(l=>{if(n)throw l;return null});if(c===null)return;let u=He.exec(c??"");if(!u)continue;let s=u[1]==="t"?a+Number(u[2])*1e3:null;o.push({...r,endsAt:s})}return o.length===1?o[0]:void 0}function B(e,t,n){let i=e?Ze(e):0,o=e?.reason;return{sessionId:e?le(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:o?.kind==="for"&&i!==0?{...o,endsAt:new Date(Date.parse(o.endsAt)+i).toISOString()}:o,prevention:e?.prevention,...n&&{legacySession:n}}}async function O(){let e=await de(),t=await J(e);if(t&&R(t))return await K(R),O();let n=await et(e,t),i=e.filter(({executable:o,pid:r})=>(o===x||o==="caffeinate")&&r!==t?.pid).length;return B(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function H(e,t=B(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function we(e,t){return{stopped:e,state:e?await H(t):await t()}}async function K(e=()=>!0){let t=await J();if(!t||!e(t))return!1;let n=!1;if(_(t,await C(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<ce&&_(t,await C(t.pid));i++){if(i===ce-1)throw new Error("Coffee's caffeinate process did not stop");await(0,N.setTimeout)(ze)}}return await m.LocalStorage.removeItem(v),n}function ye(){return U(O)}function Se(e){return U(async()=>we(await K(t=>le(t)===e),O))}async function ge(e,t,n){let i=b(e),o=i===null?void 0:F(t);return U(async()=>{if(n?.onlyIfStopped){let d=await J();if(d&&!R(d))return}await K();let r=Date.now(),a=e,c=i;o!==void 0&&(c=Math.max(1,Math.ceil((o-r)/1e3)),a=e.map((d,w)=>e[w-1]==="-t"?String(c):d));let u=pe(),s=(0,E.spawn)(x,a,{detached:!0,stdio:"ignore"});await new Promise((d,w)=>{s.once("error",w),s.once("spawn",d)});let l;try{let d=s.pid===void 0?void 0:await C(s.pid);if(!d||d.executable!==x||d.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...d,version:1,startedAt:r,monotonicStartMs:u,durationSeconds:c,reason:t,prevention:qe(e,c!==null)},await m.LocalStorage.setItem(v,JSON.stringify(l)),s.unref()}catch(d){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(v),d}return n?.allowScreenSaver&&ae(l),H(O,B(l,null))})}var tt="/usr/bin/pmset",nt=5e3;function it(){if(process.platform==="win32")return null;let e=Number((0,A.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function ot(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function rt(){return new Promise((e,t)=>{(0,he.execFile)(tt,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:nt},(n,i)=>{if(n)return t(n);try{e(ot(i))}catch(o){t(o)}})})}function at(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function be(){let e=it();if(e===null)return;let t;try{t=await rt()}catch(i){console.error("Cannot read the battery state:",i);return}let{ignoreBatteryLimitOnPower:n}=(0,A.getPreferenceValues)();return at(e,t,!!n)?e:void 0}function Ce(e){return`Coffee stopped: battery below ${e}%`}function W(e){return`Coffee not started: battery below ${e}%`}var rn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],an={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},ve="caffeinationReason";async function st(e,t){await p.LocalStorage.setItem(ve,JSON.stringify({sessionId:e,...t}))}async function ct(e){let t=await p.LocalStorage.getItem(ve);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?L(n.reason):void 0,prevention:"prevention"in n?j(n.prevention):void 0}}catch{return{}}}async function ut(){if(process.platform!=="win32")return ye();let e=await ie();return{...e,...e.isManaged?await ct(e.sessionId):{}}}async function xe(e,t,n,i,o){let r=await be();if(r!==void 0){if(o?.automatic)return{sessionId:null,batteryRefusal:W(r)};let d=await dt(await ut())?Ce(r):W(r),w=Pe(e);return t&&await(0,p.showHUD)(d),await w,{sessionId:null,batteryRefusal:d}}o?.pauseRunningSchedule&&await ft();let a=n?.split(/\s+/).filter(Boolean)??[],c=b(a),u;if(process.platform==="win32"){let l=await ne(n,c===null?void 0:F(i));await st(l.sessionId,{reason:i,prevention:l.prevention}),u=l}else{let l=await $(),d=await ge(pt(l,c!==null,a),i,{allowScreenSaver:l.preventDisplay&&l.allowScreenSaver,onlyIfStopped:o?.onlyIfStopped});if(!d)return{sessionId:null};u={sessionId:d.sessionId,prevention:d.prevention}}let s=Pe(e);return t&&await(0,p.showHUD)(t),await s,u}async function ft(){let e=await yt();if(!(!e||!gt(e)||!e.IsRunning))return await St("decaffeinate",e),e}async function dt(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await Se(e.sessionId);return t&&await lt(e.reason?.kind==="schedule"?e.reason.day:G(new Date().getDay()).toLowerCase()),t}async function lt(e){let t=$e(await p.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await p.LocalStorage.setItem(e,JSON.stringify(t)))}async function Pe(e){let t=[];e.menubar&&t.push(Ie("index",{})),e.status&&t.push(Ie("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Ie(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function pt(e,t,n){let i=[];e.preventDisplay&&i.push("d"),e.preventDisk&&i.push("m"),e.preventSystem&&i.push("i"),e.preventSleepOnAC&&i.push("s");let o=[];return(t?e.preventDisplay:i.length===0)&&o.push("-u"),i.length>0&&o.push(`-${i.join("")}`),o.push(...n),o}function mt(){return process.platform==="win32"?"PC":"Mac"}function wt({display:e,system:t,systemOnAC:n}){let i="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return t?void 0:`it isn't keeping your PC awake ${e?"because Prevent system sleep is off for this session":i}`;if(!(e||t))return n?`it keeps your Mac awake only on AC power ${i}`:`it isn't keeping your Mac awake ${i}`}function ke(e,t){let n=t&&wt(t);return n?`Coffee is active ${e}, but ${n}`:t?`${mt()} will stay awake ${e}`:`Coffee is active ${e}`}function G(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function yt(){let t=G(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return $e(n)}function $e(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function St(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function gt(e){let n=G(new Date().getDay()).toLowerCase();return e.day===n}async function ht(e){let{hours:t=0,minutes:n=0,seconds:i=0}=e;if(t===0&&n===0&&i===0)throw new Error("Please specify a duration");let o=te({hours:t,minutes:n,seconds:i}),r=`${t?`${t}h`:""}${n?`${n}m`:""}${i?`${i}s`:""}`,{prevention:a,batteryRefusal:c}=await xe({menubar:!0,status:!0},void 0,`-t ${o}`,{kind:"for",endsAt:new Date(Date.now()+o*1e3).toISOString()});return c||ke(`for ${r}`,a)}
