"use strict";var N=Object.defineProperty;var Te=Object.getOwnPropertyDescriptor;var Ae=Object.getOwnPropertyNames;var Me=Object.prototype.hasOwnProperty;var Re=(e,t)=>{for(var n in t)N(e,n,{get:t[n],enumerable:!0})},Ne=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let o of Ae(t))!Me.call(e,o)&&o!==n&&N(e,o,{get:()=>t[o],enumerable:!(i=Te(t,o))||i.enumerable});return e};var Le=e=>Ne(N({},"__esModule",{value:!0}),e);var It={};Re(It,{default:()=>Oe});module.exports=Le(It);var p=require("@raycast/api"),M=require("react");var m=require("@raycast/api");var $=require("@raycast/api");async function E(){let e=(0,$.getPreferenceValues)(),t=await $.LocalStorage.allItems(),n=i=>t[`sleepOption.${i}`]??e[i];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var X=require("@raycast/api"),Z=require("path"),Q=require("fs/promises"),ee=require("child_process");async function g(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,Z.join)(X.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,Q.chmod)(n,"755"),new Promise((i,o)=>{let r=(0,ee.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),s=[],u=[];r.stdout?.setEncoding("utf8"),r.stderr?.setEncoding("utf8"),r.stdout?.on("data",c=>{s.push(c)}),r.stderr?.on("data",c=>{u.push(c)}),r.on("exit",c=>{if(c===0)try{let a=s.join("").trim();a.length!=0?i(JSON.parse(a)):i(null)}catch(a){let d=new v("Failed to deserialize result from JSON: "+a.message);d.stdout=s.join("").trim(),d.stderr=u.join("").trim(),o(d)}else{let a=new v(u.join("").trim()||s.join("").trim()||"Could not get any data");a.stdout=s.join("").trim(),a.stderr=u.join("").trim(),o(a)}}),r.on("error",c=>{o(c)});try{let c=JSON.stringify(t);r.stdin.write(c),r.stdin.end()}catch(c){o(new v("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await g("start_caffeinate",e),start_caffeinate_worker:async e=>await g("start_caffeinate_worker",e),stop_caffeinate:async()=>await g("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await g("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await g("is_caffeinate_running"),get_caffeinate_state:async()=>await g("get_caffeinate_state"),list_processes:async()=>await g("list_processes")},te=h.start_caffeinate,kt=h.start_caffeinate_worker,Fe=h.stop_caffeinate,je=h.stop_caffeinate_if_matches,_t=h.is_caffeinate_running,ne=h.get_caffeinate_state,Ue=h.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function He(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function C(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let o=e[++n];if(o===void 0||!/^\d+$/.test(o))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=He(Number(o))}return t}function Je(e){let t=C(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let o=/-w\s+(\d+)/.exec(e);o&&(n=parseInt(o[1],10));let r=/-wh\s+(\d+)/.exec(e);r&&(i=parseInt(r[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function ie(e,t){let{durationSeconds:n,pid:i,windowHandle:o}=Je(e),{preventDisplay:r,preventSystem:s}=await E();return{sessionId:await te({preventDisplay:r,preventSystem:s,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:o}),prevention:{display:r,system:s,systemOnAC:!1}}}async function oe(){let e=await ne();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var A=require("@raycast/api"),be=require("node:child_process");var w=require("@raycast/api"),O=require("node:child_process"),fe=require("node:crypto"),f=require("node:fs/promises"),b=require("node:path"),j=require("node:timers/promises");var re=require("node:child_process"),ae=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Be=`ObjC.import("Foundation");
${ae}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,We=`function activeAssertions(byPid) {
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
}`,Ke=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Ge=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${ae}
${We}
${Ke}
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
}`,Ye=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function se({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,re.spawn)("/bin/sh",["-c",Ye,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Be,COFFEE_DECISION:Ge}});i.once("error",n),i.unref()}catch(i){n(i)}}var x="caffeinationSession",ce="legacySessionCutoff",Ve=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,k="/usr/bin/caffeinate",ze=5e3,qe=5e3,Xe=50,Ze=500,Qe=40,ue=40,et=25;function U(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function H(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function J(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function tt(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function de(e,t,n){return new Promise((i,o)=>{(0,O.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:ze,maxBuffer:8*1024*1024},(r,s,u)=>{r&&!(n&&r.code===1&&!s.trim()&&!u.trim())?o(r):!r&&!s.trim()?o(new Error(u.trim()||"Cannot read the macOS process table")):i(s)})})}async function le(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await de([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let o of n.trim().split(`
`)){let r=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(o);if(!r)throw new Error("Cannot read the macOS process table");i.push({pid:Number(r[1]),uid:Number(r[2]),createdAt:r[3].replace(/\s+/g," "),executable:r[4]})}return i}async function nt(e){return(await de(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function P(e){let t=await le(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function pe(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function me(){return Number(process.hrtime.bigint()/1000000n)}function we({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return me()-e}function F(e){return e.durationSeconds===null?!1:(we(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function it(e){let t=we(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function D(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function L(e){return e.code==="ENOENT"}async function B(e){await(0,f.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,b.join)(w.environment.supportPath,"caffeination.lock"),n=await P(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,fe.randomUUID)(),o=(0,b.join)(w.environment.supportPath,`caffeination-${i}.lock`),r=`owner-${i}.json`,s=!1,u,c=0;await(0,f.mkdir)(o,{mode:448});try{await(0,f.writeFile)((0,b.join)(o,r),JSON.stringify(n),{mode:384});let a=Date.now()+qe;for(;!s;){if(Date.now()>=a)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(o,t),s=!0}catch(y){if(!["EEXIST","ENOTEMPTY"].includes(y.code??""))throw y;try{let S=await(0,f.readdir)(t);if(S.length===0){await(0,f.rmdir)(t);continue}if(S.length!==1||!/^owner-[\w-]+\.json$/.test(S[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let R=(0,b.join)(t,S[0]),I=JSON.parse(await(0,f.readFile)(R,"utf8"));if(!I||!Number.isSafeInteger(I.pid)||I.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let q=`${S[0]}:${(await(0,f.stat)(R)).mtimeMs}`;if(c=q===u?c+1:0,u=q,c>=Qe||!D(I,await P(I.pid))){await(0,f.unlink)(R),await(0,f.rmdir)(t);continue}}catch(S){if(!L(S)&&S.code!=="ENOTEMPTY")throw S;continue}await(0,j.setTimeout)(Xe)}}let d=(0,b.join)(t,r),l=setInterval(()=>{let y=new Date;(0,f.utimes)(d,y,y).catch(()=>{})},Ze);try{return await e()}finally{clearInterval(l)}}finally{s?(await(0,f.unlink)((0,b.join)(t,r)).catch(a=>{if(!L(a))throw a}),await(0,f.rmdir)(t).catch(a=>{if(!L(a)&&a.code!=="ENOTEMPTY")throw a})):await(0,f.rm)(o,{recursive:!0,force:!0})}}async function W(e){let t=await w.LocalStorage.getItem(x);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===k&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:U(i.reason),prevention:J(i.prevention)})}catch{}if(n){let i=n.pid,o=e?e.find(({pid:r})=>r===i):await P(i);D(n,o)||(n=void 0)}return n||await w.LocalStorage.removeItem(x),n}async function ot(){let e=Number(await w.LocalStorage.getItem(ce));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(ce,String(t)),t}async function rt(e,t,{strict:n=!1}={}){let i=await ot(),o=[];for(let r of e){if(r.executable!==k||r.uid!==process.getuid?.()||r.pid===t?.pid)continue;let s=Date.parse(`${r.createdAt} UTC`);if(!Number.isFinite(s)||s>=i)continue;let u=await nt(r.pid).catch(d=>{if(n)throw d;return null});if(u===null)return;let c=Ve.exec(u??"");if(!c)continue;let a=c[1]==="t"?s+Number(c[2])*1e3:null;o.push({...r,endsAt:a})}return o.length===1?o[0]:void 0}function K(e,t,n){let i=e?it(e):0,o=e?.reason;return{sessionId:e?pe(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:o?.kind==="for"&&i!==0?{...o,endsAt:new Date(Date.parse(o.endsAt)+i).toISOString()}:o,prevention:e?.prevention,...n&&{legacySession:n}}}async function T(){let e=await le(),t=await W(e);if(t&&F(t))return await Y(F),T();let n=await rt(e,t),i=e.filter(({executable:o,pid:r})=>(o===k||o==="caffeinate")&&r!==t?.pid).length;return K(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function G(e,t=K(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function ye(e,t){return{stopped:e,state:e?await G(t):await t()}}async function Y(e=()=>!0){let t=await W();if(!t||!e(t))return!1;let n=!1;if(D(t,await P(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<ue&&D(t,await P(t.pid));i++){if(i===ue-1)throw new Error("Coffee's caffeinate process did not stop");await(0,j.setTimeout)(et)}}return await w.LocalStorage.removeItem(x),n}function Se(){return B(T)}function ge(e){return B(async()=>ye(await Y(t=>pe(t)===e),T))}async function he(e,t,n){let i=C(e),o=i===null?void 0:H(t);return B(async()=>{if(n?.onlyIfStopped){let l=await W();if(l&&!F(l))return}await Y();let r=Date.now(),s=e,u=i;o!==void 0&&(u=Math.max(1,Math.ceil((o-r)/1e3)),s=e.map((l,y)=>e[y-1]==="-t"?String(u):l));let c=me(),a=(0,O.spawn)(k,s,{detached:!0,stdio:"ignore"});await new Promise((l,y)=>{a.once("error",y),a.once("spawn",l)});let d;try{let l=a.pid===void 0?void 0:await P(a.pid);if(!l||l.executable!==k||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:r,monotonicStartMs:c,durationSeconds:u,reason:t,prevention:tt(e,u!==null)},await w.LocalStorage.setItem(x,JSON.stringify(d)),a.unref()}catch(l){throw a.kill("SIGTERM"),await w.LocalStorage.removeItem(x),l}return n?.allowScreenSaver&&se(d),G(T,K(d,null))})}var at="/usr/bin/pmset",st=5e3;function ct(){if(process.platform==="win32")return null;let e=Number((0,A.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function ut(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function ft(){return new Promise((e,t)=>{(0,be.execFile)(at,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:st},(n,i)=>{if(n)return t(n);try{e(ut(i))}catch(o){t(o)}})})}function dt(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function Ce(){let e=ct();if(e===null)return;let t;try{t=await ft()}catch(i){console.error("Cannot read the battery state:",i);return}let{ignoreBatteryLimitOnPower:n}=(0,A.getPreferenceValues)();return dt(e,t,!!n)?e:void 0}function Pe(e){return`Coffee stopped: battery below ${e}%`}function V(e){return`Coffee not started: battery below ${e}%`}var cn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],un={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},xe="caffeinationReason";async function lt(e,t){await m.LocalStorage.setItem(xe,JSON.stringify({sessionId:e,...t}))}async function pt(e){let t=await m.LocalStorage.getItem(xe);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?U(n.reason):void 0,prevention:"prevention"in n?J(n.prevention):void 0}}catch{return{}}}async function mt(){if(process.platform!=="win32")return Se();let e=await oe();return{...e,...e.isManaged?await pt(e.sessionId):{}}}async function ke(e,t,n,i,o){let r=await Ce();if(r!==void 0){if(o?.automatic)return{sessionId:null,batteryRefusal:V(r)};let l=await yt(await mt())?Pe(r):V(r),y=Ie(e);return t&&await(0,m.showHUD)(l),await y,{sessionId:null,batteryRefusal:l}}o?.pauseRunningSchedule&&await wt();let s=n?.split(/\s+/).filter(Boolean)??[],u=C(s),c;if(process.platform==="win32"){let d=await ie(n,u===null?void 0:H(i));await lt(d.sessionId,{reason:i,prevention:d.prevention}),c=d}else{let d=await E(),l=await he(gt(d,u!==null,s),i,{allowScreenSaver:d.preventDisplay&&d.allowScreenSaver,onlyIfStopped:o?.onlyIfStopped});if(!l)return{sessionId:null};c={sessionId:l.sessionId,prevention:l.prevention}}let a=Ie(e);return t&&await(0,m.showHUD)(t),await a,c}async function wt(){let e=await ht();if(!(!e||!Ct(e)||!e.IsRunning))return await bt("decaffeinate",e),e}async function yt(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await ge(e.sessionId);return t&&await St(e.reason?.kind==="schedule"?e.reason.day:z(new Date().getDay()).toLowerCase()),t}async function St(e){let t=$e(await m.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await m.LocalStorage.setItem(e,JSON.stringify(t)))}async function Ie(e){let t=[];e.menubar&&t.push(ve("index",{})),e.status&&t.push(ve("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function ve(e,t){try{await(0,m.launchCommand)({name:e,type:m.LaunchType.Background,context:t})}catch{}}function gt(e,t,n){let i=[];e.preventDisplay&&i.push("d"),e.preventDisk&&i.push("m"),e.preventSystem&&i.push("i"),e.preventSleepOnAC&&i.push("s");let o=[];return(t?e.preventDisplay:i.length===0)&&o.push("-u"),i.length>0&&o.push(`-${i.join("")}`),o.push(...n),o}function _e(){return process.platform==="win32"?"PC":"Mac"}function z(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function ht(){let t=z(new Date().getDay()).toLowerCase(),n=await m.LocalStorage.getItem(t);return $e(n)}function $e(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function bt(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await m.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await m.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function Ct(e){let n=z(new Date().getDay()).toLowerCase();return e.day===n}var _=require("react/jsx-runtime");function Ee(e){let t=/^(\d{1,2})(?::(\d\d))? *(am|pm)?$/i;if(!t.test(e))return null;let[,n,i,o]=t.exec(e)??[],r=Number(n),s=r;o?.toLowerCase()=="pm"&&r<12&&(s+=12),o?.toLowerCase()=="am"&&r==12&&(s=0);let u=i?Number(i):0;if(s<0||s>24||u<0||u>59)return null;let c=new Date,a=new Date;a.setHours(s),a.setMinutes(u),a.setSeconds(0);let d=o||s>12||n.startsWith("0");for(;a<=c;)a.setHours(a.getHours()+(d?24:12));return a}async function De(e){let t=new Date,n=Math.ceil((e.getTime()-t.getTime())/1e3);if(n<=0)return await(0,p.showToast)(p.Toast.Style.Failure,"Selected time is in the past"),!1;let i=e.toLocaleTimeString([],{timeStyle:"short"}),o=new Date(t);o.setDate(o.getDate()+1);let r=e.toDateString()===t.toDateString()?"":e.toDateString()===o.toDateString()?"tomorrow at ":`${e.toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})} at `;return await ke({menubar:!0,status:!0},`Caffeinating your ${_e()} until ${r}${i}`,`-t ${n}`,{kind:"until",until:e.toISOString()}),!0}function Pt(){let e=new Date;return e.setHours(e.getHours()+1,0,0,0),e}function Oe(e){let t=e.arguments.time,n=t?Ee(t)!==null:!1,[i,o]=(0,M.useState)(!1);return(0,M.useEffect)(()=>{if(!t||i)return;o(!0);let r=Ee(t);if(!r){(0,p.showToast)(p.Toast.Style.Failure,"Unrecognized time format");return}De(r).then(()=>(0,p.popToRoot)())},[t,i]),n?null:(0,_.jsx)(p.Form,{actions:(0,_.jsx)(p.ActionPanel,{children:(0,_.jsx)(p.Action.SubmitForm,{title:"Caffeinate",onSubmit:async r=>{if(!r.target){(0,p.showToast)(p.Toast.Style.Failure,"Please select a time");return}await De(r.target)&&(0,p.popToRoot)()}})}),children:(0,_.jsx)(p.Form.DatePicker,{id:"target",title:"Caffeinate Until",type:p.Form.DatePicker.Type.DateTime,defaultValue:Pt(),min:new Date(Date.now()+6e4)})})}
