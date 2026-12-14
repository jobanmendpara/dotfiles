"use strict";var D=Object.defineProperty;var Oe=Object.getOwnPropertyDescriptor;var Re=Object.getOwnPropertyNames;var Le=Object.prototype.hasOwnProperty;var Fe=(e,t)=>{for(var n in t)D(e,n,{get:t[n],enumerable:!0})},je=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Re(t))!Le.call(e,i)&&i!==n&&D(e,i,{get:()=>t[i],enumerable:!(a=Oe(t,i))||a.enumerable});return e};var Ue=e=>je(D({},"__esModule",{value:!0}),e);var gt={};Fe(gt,{activateScheduleMonitor:()=>pt,checkSchedule:()=>V,default:()=>Ne,isScheduleMonitorActivated:()=>mt,maybeAutoCaffeinate:()=>De});module.exports=Ue(gt);var l=require("@raycast/api"),Y=require("node:child_process");var m=require("@raycast/api");var ae=require("@raycast/api");var z=require("@raycast/api"),X=require("path"),Z=require("fs/promises"),Q=require("child_process");async function g(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,X.join)(z.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,Z.chmod)(n,"755"),new Promise((a,i)=>{let o=(0,Q.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),s=[],u=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{s.push(c)}),o.stderr?.on("data",c=>{u.push(c)}),o.on("exit",c=>{if(c===0)try{let r=s.join("").trim();r.length!=0?a(JSON.parse(r)):a(null)}catch(r){let d=new $("Failed to deserialize result from JSON: "+r.message);d.stdout=s.join("").trim(),d.stderr=u.join("").trim(),i(d)}else{let r=new $(u.join("").trim()||s.join("").trim()||"Could not get any data");r.stdout=s.join("").trim(),r.stderr=u.join("").trim(),i(r)}}),o.on("error",c=>{i(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){i(new $("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await g("start_caffeinate",e),start_caffeinate_worker:async e=>await g("start_caffeinate_worker",e),stop_caffeinate:async()=>await g("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await g("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await g("is_caffeinate_running"),get_caffeinate_state:async()=>await g("get_caffeinate_state"),list_processes:async()=>await g("list_processes")},ee=h.start_caffeinate,bt=h.start_caffeinate_worker,He=h.stop_caffeinate,te=h.stop_caffeinate_if_matches,Ct=h.is_caffeinate_running,ne=h.get_caffeinate_state,Je=h.list_processes;var $=class extends Error{constructor(t){super(t),this.name="RustError"}};function We(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function C(e){let t=null;for(let n=0;n<e.length;n++){let a=e[n];if(!a.startsWith("-")||!a.includes("t"))continue;if(a!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let i=e[++n];if(i===void 0||!/^\d+$/.test(i))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=We(Number(i))}return t}function Ge(e){let t=C(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,a=null;if(e){let i=/-w\s+(\d+)/.exec(e);i&&(n=parseInt(i[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(a=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:a}}async function ie(e,t){let{durationSeconds:n,pid:a,windowHandle:i}=Ge(e),{preventDisplay:o,preventSystem:s}=(0,ae.getPreferenceValues)();return{sessionId:await ee({preventDisplay:o,preventSystem:s,durationSeconds:n,endsAt:t??null,pid:a,windowHandle:i}),prevention:{display:o,system:s,systemOnAC:!1}}}async function oe(e){return await te(e)}async function se(){let e=await ne();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var y=require("@raycast/api"),E=require("node:child_process"),pe=require("node:crypto"),f=require("node:fs/promises"),b=require("node:path"),O=require("node:timers/promises");var re=require("node:child_process"),ce=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ke=`ObjC.import("Foundation");
${ce}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Be=`function activeAssertions(byPid) {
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
}`,Ye=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Ve=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${ce}
${Be}
${Ye}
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
}`,qe=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function ue({pid:e,createdAt:t}){let n=a=>console.error("Cannot watch for the screen saver:",a);try{let a=(0,re.spawn)("/bin/sh",["-c",qe,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ke,COFFEE_DECISION:Ve}});a.once("error",n),a.unref()}catch(a){n(a)}}var _="caffeinationSession",fe="legacySessionCutoff",ze=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,k="/usr/bin/caffeinate",Xe=5e3,Ze=5e3,Qe=50,et=500,tt=40,de=40,nt=25;function R(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,a=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...a&&{endsAt:n}}}}function L(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function F(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:a}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof a!="boolean"))return{display:t,system:n,systemOnAC:a}}function at(e,t){let n=new Set(e.filter(a=>/^-[dimsu]+$/.test(a)).flatMap(a=>[...a.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function me(e,t,n){return new Promise((a,i)=>{(0,E.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Xe,maxBuffer:8*1024*1024},(o,s,u)=>{o&&!(n&&o.code===1&&!s.trim()&&!u.trim())?i(o):!o&&!s.trim()?i(new Error(u.trim()||"Cannot read the macOS process table")):a(s)})})}async function we(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await me([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let a=[];for(let i of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(i);if(!o)throw new Error("Cannot read the macOS process table");a.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return a}async function it(e){return(await me(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function I(e){let t=await we(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function ye(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Se(){return Number(process.hrtime.bigint()/1000000n)}function ge({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return Se()-e}function le(e){return e.durationSeconds===null?!1:(ge(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function ot(e){let t=ge(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function x(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function N(e){return e.code==="ENOENT"}async function j(e){await(0,f.mkdir)(y.environment.supportPath,{recursive:!0});let t=(0,b.join)(y.environment.supportPath,"caffeination.lock"),n=await I(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let a=(0,pe.randomUUID)(),i=(0,b.join)(y.environment.supportPath,`caffeination-${a}.lock`),o=`owner-${a}.json`,s=!1,u,c=0;await(0,f.mkdir)(i,{mode:448});try{await(0,f.writeFile)((0,b.join)(i,o),JSON.stringify(n),{mode:384});let r=Date.now()+Ze;for(;!s;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(i,t),s=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let S=await(0,f.readdir)(t);if(S.length===0){await(0,f.rmdir)(t);continue}if(S.length!==1||!/^owner-[\w-]+\.json$/.test(S[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let T=(0,b.join)(t,S[0]),P=JSON.parse(await(0,f.readFile)(T,"utf8"));if(!P||!Number.isSafeInteger(P.pid)||P.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let q=`${S[0]}:${(await(0,f.stat)(T)).mtimeMs}`;if(c=q===u?c+1:0,u=q,c>=tt||!x(P,await I(P.pid))){await(0,f.unlink)(T),await(0,f.rmdir)(t);continue}}catch(S){if(!N(S)&&S.code!=="ENOTEMPTY")throw S;continue}await(0,O.setTimeout)(Qe)}}let d=(0,b.join)(t,o),p=setInterval(()=>{let w=new Date;(0,f.utimes)(d,w,w).catch(()=>{})},et);try{return await e()}finally{clearInterval(p)}}finally{s?(await(0,f.unlink)((0,b.join)(t,o)).catch(r=>{if(!N(r))throw r}),await(0,f.rmdir)(t).catch(r=>{if(!N(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,f.rm)(i,{recursive:!0,force:!0})}}async function he(e){let t=await y.LocalStorage.getItem(_);if(!t)return;let n;try{let a=JSON.parse(t);a.version===1&&Number.isSafeInteger(a.pid)&&a.pid>0&&a.uid===process.getuid?.()&&a.executable===k&&typeof a.createdAt=="string"&&Number.isFinite(a.startedAt)&&(a.monotonicStartMs===void 0||Number.isFinite(a.monotonicStartMs))&&(a.durationSeconds===null||Number.isSafeInteger(a.durationSeconds)&&a.durationSeconds>0)&&(n={...a,reason:R(a.reason),prevention:F(a.prevention)})}catch{}if(n){let a=n.pid,i=e?e.find(({pid:o})=>o===a):await I(a);x(n,i)||(n=void 0)}return n||await y.LocalStorage.removeItem(_),n}async function st(){let e=Number(await y.LocalStorage.getItem(fe));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await y.LocalStorage.setItem(fe,String(t)),t}async function rt(e,t,{strict:n=!1}={}){let a=await st(),i=[];for(let o of e){if(o.executable!==k||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=a)continue;let u=await it(o.pid).catch(d=>{if(n)throw d;return null});if(u===null)return;let c=ze.exec(u??"");if(!c)continue;let r=c[1]==="t"?s+Number(c[2])*1e3:null;i.push({...o,endsAt:r})}return i.length===1?i[0]:void 0}function U(e,t,n){let a=e?ot(e):0,i=e?.reason;return{sessionId:e?ye(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+a:null,reason:i?.kind==="for"&&a!==0?{...i,endsAt:new Date(Date.parse(i.endsAt)+a).toISOString()}:i,prevention:e?.prevention,...n&&{legacySession:n}}}async function A(){let e=await we(),t=await he(e);if(t&&le(t))return await W(le),A();let n=await rt(e,t),a=e.filter(({executable:i,pid:o})=>(i===k||i==="caffeinate")&&o!==t?.pid).length;return U(t,a,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function H(e,t=U(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function J(e,t){return{stopped:e,state:e?await H(t):await t()}}async function W(e=()=>!0){let t=await he();if(!t||!e(t))return!1;let n=!1;if(x(t,await I(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(a){if(a.code!=="ESRCH")throw a}for(let a=0;a<de&&x(t,await I(t.pid));a++){if(a===de-1)throw new Error("Coffee's caffeinate process did not stop");await(0,O.setTimeout)(nt)}}return await y.LocalStorage.removeItem(_),n}function be(){return j(A)}function Ce(e){return j(async()=>J(await W(t=>ye(t)===e&&t.reason?.kind==="schedule"),A))}async function Ie(e,t,n){let a=C(e),i=a===null?void 0:L(t);return j(async()=>{await W();let o=Date.now(),s=e,u=a;i!==void 0&&(u=Math.max(1,Math.ceil((i-o)/1e3)),s=e.map((p,w)=>e[w-1]==="-t"?String(u):p));let c=Se(),r=(0,E.spawn)(k,s,{detached:!0,stdio:"ignore"});await new Promise((p,w)=>{r.once("error",w),r.once("spawn",p)});let d;try{let p=r.pid===void 0?void 0:await I(r.pid);if(!p||p.executable!==k||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...p,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:t,prevention:at(e,u!==null)},await y.LocalStorage.setItem(_,JSON.stringify(d)),r.unref()}catch(p){throw r.kill("SIGTERM"),await y.LocalStorage.removeItem(_),p}return n?.allowScreenSaver&&ue(d),H(A,U(d,null))})}var Kt=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],Bt={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Pe="caffeinationReason";async function ct(e,t){await m.LocalStorage.setItem(Pe,JSON.stringify({sessionId:e,...t}))}async function ut(e){let t=await m.LocalStorage.getItem(Pe);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?R(n.reason):void 0,prevention:"prevention"in n?F(n.prevention):void 0}}catch{return{}}}async function v(){if(process.platform!=="win32")return be();let e=await se();return{...e,...e.isManaged?await ut(e.sessionId):{}}}async function G(e,t,n,a){let i=n?.split(/\s+/).filter(Boolean)??[],o=C(i),s;if(process.platform==="win32"){let c=await ie(n,o===null?void 0:L(a));await ct(c.sessionId,{reason:a,prevention:c.prevention}),s=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,m.getPreferenceValues)(),{sessionId:d,prevention:p}=await Ie(ft(o!==null,i),a,{allowScreenSaver:c&&r});s={sessionId:d,prevention:p}}let u=$e(e);return t&&await(0,m.showHUD)(t),await u,s}async function K(e,t){let n;if(process.platform==="win32"){let a=await v();if(a.sessionId!==t||a.reason?.kind!=="schedule")return{stopped:!1,state:a};let i=await oe(t);n=await J(i,v)}else n=await Ce(t);return n.stopped&&await $e(e),n}async function $e(e){let t=[];e.menubar&&t.push(ve("index",{})),e.status&&t.push(ve("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function ve(e,t){try{await(0,m.launchCommand)({name:e,type:m.LaunchType.Background,context:t})}catch{}}function ft(e,t){let n=(0,m.getPreferenceValues)(),a=[];n.preventDisplay&&a.push("d"),n.preventDisk&&a.push("m"),n.preventSystem&&a.push("i"),n.preventSleepOnAC&&a.push("s");let i=[];return(e?n.preventDisplay:a.length===0)&&i.push("-u"),a.length>0&&i.push(`-${a.join("")}`),i.push(...t),i}function _e(){return process.platform==="win32"?"PC":"Mac"}async function ke(){return(await v()).isManaged}function dt(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function xe(){let t=dt(new Date().getDay()).toLowerCase(),n=await m.LocalStorage.getItem(t);return B(n)}function B(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}function Ee(e,t){return e===void 0||t===void 0?e===t:e.day===t.day&&e.from===t.from&&e.to===t.to&&e.IsManuallyDecafed===t.IsManuallyDecafed&&e.IsRunning===t.IsRunning}function Ae(e){let t=[{label:"d",value:86400},{label:"h",value:3600},{label:"m",value:60},{label:"s",value:1}],n=[];for(let a of t){let i=Math.floor(e/a.value);e%=a.value,i>0&&n.push(`${i}${a.label}`)}return n.join(" ")}var Me="autoCaffeinateRaycastPid",Te="scheduleMonitorLastRun",lt=120*1e3;async function pt(e=!1){try{return await(0,l.launchCommand)({name:"status",type:l.LaunchType.UserInitiated,context:{returnToSchedule:e}}),!0}catch(t){return console.error("Failed to launch the caffeination schedule monitor:",t),!1}}async function mt(){let e=await l.LocalStorage.getItem(Te);return typeof e=="number"&&Date.now()-e<=lt}function wt(){if(process.platform==="win32")try{let t=(0,Y.execFileSync)("tasklist",["/FI","IMAGENAME eq Raycast.exe","/FO","CSV","/NH"],{encoding:"utf8"}).trim().match(/"Raycast\.exe","(\d+)"/);if(t?.[1])return`pid:${t[1]}`}catch{}else try{let e=(0,Y.execFileSync)("/usr/bin/lsappinfo",["info","-app","com.raycast.macos"],{encoding:"utf8"}).trim(),t=e.match(/pid\s*=\s*(\d+)/);if(t?.[1])return`pid:${t[1]}`;let n=e.match(/\d{4}\/\d{2}\/\d{2}\s+\d{2}:\d{2}:\d{2}/);if(n?.[0])return`launch:${n[0]}`}catch{}return`ppid:${process.ppid}`}async function M(e){let t=B(await l.LocalStorage.getItem(e.day));return Ee(t&&{...t,IsRunning:e.IsRunning},e)}async function yt(e){if(!e||Object.keys(e).length===0)return!1;let t=new Date,[n,a]=e.from.split(":").map(Number),[i,o]=e.to.split(":").map(Number),s=t.getHours(),u=t.getMinutes(),c=(s>n||s===n&&u>=a)&&(s<i||s===i&&u<o),r=await v();if(c===!1&&e.IsRunning===!0){let d=r.reason;return r.sessionId&&d?.kind==="schedule"&&d.day===e.day&&(d.from===e.from&&d.to===e.to||await M(e))&&await K({menubar:!0,status:!1},r.sessionId),await M(e)&&(e.IsRunning=!1,await l.LocalStorage.setItem(e.day,JSON.stringify(e))),!1}if(c===!0&&(!e.IsRunning||!r.isManaged)){let d=new Date(t);d.setHours(i,o,0,0);let p=Math.ceil((d.getTime()-t.getTime())/1e3);if(!await M(e))return!1;let{sessionId:w}=await G({menubar:!0,status:!0},void 0,`-t ${p}`,{kind:"schedule",day:e.day,from:e.from,to:e.to,endsAt:d.toISOString()});return await M(e)?(e.IsRunning=!0,await l.LocalStorage.setItem(e.day,JSON.stringify(e)),!0):(w&&await K({menubar:!0,status:!0},w),!1)}return c&&r.isManaged}async function V(){let e=await xe();return e===void 0||e.IsManuallyDecafed?!1:await yt(e)}async function De(e){let t=wt(),n=await l.LocalStorage.getItem(Me);return await l.LocalStorage.setItem(Me,t),!(0,l.getPreferenceValues)().startCaffeinateOnLaunch||await ke()||(e??await V())||t===n?!1:(await G({menubar:!0,status:!0},`Auto-caffeinating your ${_e()}`),!0)}async function Ne(e){e.launchContext?.skipScheduleMonitorHeartbeat||await l.LocalStorage.setItem(Te,Date.now());let t="\u2716 Coffee inactive";try{let n=await V();await De(n);let a=await v();if(a.isManaged){t="\u2713 Caffeinated by Coffee";let i=a.reason;if(i?.kind==="while")t=`\u2713 Caffeinated (while ${i.appName} is running)`;else if(i?.kind==="for"){let o=new Date(i.endsAt),s=Math.floor((o.getTime()-Date.now())/1e3);!Number.isNaN(o.getTime())&&s>0&&(t=`\u2713 Caffeinated (${Ae(s)} left)`)}else if(i?.kind==="until"){let o=new Date(i.until);if(!Number.isNaN(o.getTime())&&o.getTime()>Date.now()){let s=o.toLocaleTimeString([],{timeStyle:"short"});t=`\u2713 Caffeinated (until ${o.toDateString()===new Date().toDateString()?s:`${o.toLocaleDateString([],{weekday:"short"})} ${s}`})`}}else i?.kind==="schedule"&&(t=`\u2713 Caffeinated (schedule: ${St(i.day)} from ${i.from} to ${i.to})`)}if(a.externalCount){let i=`External caffeination (${a.externalCount} ${a.externalCount===1?"process":"processes"})`;t=a.isManaged?`${t} \xB7 ${i}`:`\u2713 ${i}`}}catch(n){console.error("Cannot determine caffeination status:",n),t="Caffeination status unavailable"}await(0,l.updateCommandMetadata)({subtitle:t}),e.launchContext?.returnToSchedule&&await(0,l.launchCommand)({name:"addSchedule",type:l.LaunchType.UserInitiated})}function St(e){let t=e.charAt(0).toUpperCase()+e.slice(1).toLowerCase();return t.endsWith("s")?t:`${t}s`}0&&(module.exports={activateScheduleMonitor,checkSchedule,isScheduleMonitorActivated,maybeAutoCaffeinate});
