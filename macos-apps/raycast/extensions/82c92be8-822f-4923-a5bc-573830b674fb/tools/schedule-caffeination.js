"use strict";var J=Object.defineProperty;var je=Object.getOwnPropertyDescriptor;var He=Object.getOwnPropertyNames;var Je=Object.prototype.hasOwnProperty;var Be=(e,t)=>{for(var n in t)J(e,n,{get:t[n],enumerable:!0})},We=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of He(t))!Je.call(e,r)&&r!==n&&J(e,r,{get:()=>t[r],enumerable:!(a=je(t,r))||a.enumerable});return e};var Ke=e=>We(J({},"__esModule",{value:!0}),e);var $t={};Be($t,{default:()=>Et});module.exports=Ke($t);var Ue=require("@raycast/api");var C=require("@raycast/api");async function ie(e){let t=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"],n=e.toLowerCase(),a=/(\d{2}:\d{2})/g,r=n.match(a);if(!r||r.length<2)return await(0,C.showToast)({style:C.Toast.Style.Failure,title:"Enter both a start and end time",message:"Example: Monday from 09:00 to 17:00"}),null;let[o,c]=r,u=t.filter(s=>n.includes(s));return n.includes("except")?u.length===0?(await(0,C.showToast)({style:C.Toast.Style.Failure,title:"Enter the days to exclude",message:"Example: Every day except Saturday and Sunday from 09:00 to 17:00"}),null):{days:t.filter(i=>!u.includes(i)),from:o,to:c}:{days:u.length>0?u:t,from:o,to:c}}var p=require("@raycast/api");var O=require("@raycast/api");async function D(){let e=(0,O.getPreferenceValues)(),t=await O.LocalStorage.allItems(),n=a=>t[`sleepOption.${a}`]??e[a];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var se=require("@raycast/api"),ce=require("path"),ue=require("fs/promises"),fe=require("child_process");async function g(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,ce.join)(se.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,ue.chmod)(n,"755"),new Promise((a,r)=>{let o=(0,fe.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),c=[],u=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",f=>{c.push(f)}),o.stderr?.on("data",f=>{u.push(f)}),o.on("exit",f=>{if(f===0)try{let s=c.join("").trim();s.length!=0?a(JSON.parse(s)):a(null)}catch(s){let i=new v("Failed to deserialize result from JSON: "+s.message);i.stdout=c.join("").trim(),i.stderr=u.join("").trim(),r(i)}else{let s=new v(u.join("").trim()||c.join("").trim()||"Could not get any data");s.stdout=c.join("").trim(),s.stderr=u.join("").trim(),r(s)}}),o.on("error",f=>{r(f)});try{let f=JSON.stringify(t);o.stdin.write(f),o.stdin.end()}catch(f){r(new v("Failed to serialize input to JSON: "+f.message))}})}var h={start_caffeinate:async e=>await g("start_caffeinate",e),start_caffeinate_worker:async e=>await g("start_caffeinate_worker",e),stop_caffeinate:async()=>await g("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await g("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await g("is_caffeinate_running"),get_caffeinate_state:async()=>await g("get_caffeinate_state"),list_processes:async()=>await g("list_processes")},de=h.start_caffeinate,Dt=h.start_caffeinate_worker,Ge=h.stop_caffeinate,le=h.stop_caffeinate_if_matches,At=h.is_caffeinate_running,pe=h.get_caffeinate_state,Ye=h.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function Ve(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function I(e){let t=null;for(let n=0;n<e.length;n++){let a=e[n];if(!a.startsWith("-")||!a.includes("t"))continue;if(a!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let r=e[++n];if(r===void 0||!/^\d+$/.test(r))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=Ve(Number(r))}return t}function qe(e){let t=I(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,a=null;if(e){let r=/-w\s+(\d+)/.exec(e);r&&(n=parseInt(r[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(a=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:a}}async function me(e,t){let{durationSeconds:n,pid:a,windowHandle:r}=qe(e),{preventDisplay:o,preventSystem:c}=await D();return{sessionId:await de({preventDisplay:o,preventSystem:c,durationSeconds:n,endsAt:t??null,pid:a,windowHandle:r}),prevention:{display:o,system:c,systemOnAC:!1}}}async function we(e){return await le(e)}async function ye(){let e=await pe();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var F=require("@raycast/api"),Oe=require("node:child_process");var w=require("@raycast/api"),T=require("node:child_process"),Ie=require("node:crypto"),l=require("node:fs/promises"),b=require("node:path"),K=require("node:timers/promises");var Se=require("node:child_process"),ge=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,ze=`ObjC.import("Foundation");
${ge}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Xe=`function activeAssertions(byPid) {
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
}`,Ze=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Qe=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${ge}
${Xe}
${Ze}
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
}`,et=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function he({pid:e,createdAt:t}){let n=a=>console.error("Cannot watch for the screen saver:",a);try{let a=(0,Se.spawn)("/bin/sh",["-c",et,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:ze,COFFEE_DECISION:Qe}});a.once("error",n),a.unref()}catch(a){n(a)}}var k="caffeinationSession",be="legacySessionCutoff",tt=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,E="/usr/bin/caffeinate",nt=5e3,at=5e3,rt=50,ot=500,it=40,Ce=40,st=25;function G(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,a=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...a&&{endsAt:n}}}}function Y(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function V(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:a}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof a!="boolean"))return{display:t,system:n,systemOnAC:a}}function ct(e,t){let n=new Set(e.filter(a=>/^-[dimsu]+$/.test(a)).flatMap(a=>[...a.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function Pe(e,t,n){return new Promise((a,r)=>{(0,T.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:nt,maxBuffer:8*1024*1024},(o,c,u)=>{o&&!(n&&o.code===1&&!c.trim()&&!u.trim())?r(o):!o&&!c.trim()?r(new Error(u.trim()||"Cannot read the macOS process table")):a(c)})})}async function xe(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await Pe([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let a=[];for(let r of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(r);if(!o)throw new Error("Cannot read the macOS process table");a.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return a}async function ut(e){return(await Pe(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function P(e){let t=await xe(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function q(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ve(){return Number(process.hrtime.bigint()/1000000n)}function ke({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return ve()-e}function W(e){return e.durationSeconds===null?!1:(ke(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function ft(e){let t=ke(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function A(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function B(e){return e.code==="ENOENT"}async function R(e){await(0,l.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,b.join)(w.environment.supportPath,"caffeination.lock"),n=await P(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let a=(0,Ie.randomUUID)(),r=(0,b.join)(w.environment.supportPath,`caffeination-${a}.lock`),o=`owner-${a}.json`,c=!1,u,f=0;await(0,l.mkdir)(r,{mode:448});try{await(0,l.writeFile)((0,b.join)(r,o),JSON.stringify(n),{mode:384});let s=Date.now()+at;for(;!c;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,l.rename)(r,t),c=!0}catch(m){if(!["EEXIST","ENOTEMPTY"].includes(m.code??""))throw m;try{let y=await(0,l.readdir)(t);if(y.length===0){await(0,l.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let H=(0,b.join)(t,y[0]),x=JSON.parse(await(0,l.readFile)(H,"utf8"));if(!x||!Number.isSafeInteger(x.pid)||x.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let oe=`${y[0]}:${(await(0,l.stat)(H)).mtimeMs}`;if(f=oe===u?f+1:0,u=oe,f>=it||!A(x,await P(x.pid))){await(0,l.unlink)(H),await(0,l.rmdir)(t);continue}}catch(y){if(!B(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,K.setTimeout)(rt)}}let i=(0,b.join)(t,o),d=setInterval(()=>{let m=new Date;(0,l.utimes)(i,m,m).catch(()=>{})},ot);try{return await e()}finally{clearInterval(d)}}finally{c?(await(0,l.unlink)((0,b.join)(t,o)).catch(s=>{if(!B(s))throw s}),await(0,l.rmdir)(t).catch(s=>{if(!B(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,l.rm)(r,{recursive:!0,force:!0})}}async function z(e){let t=await w.LocalStorage.getItem(k);if(!t)return;let n;try{let a=JSON.parse(t);a.version===1&&Number.isSafeInteger(a.pid)&&a.pid>0&&a.uid===process.getuid?.()&&a.executable===E&&typeof a.createdAt=="string"&&Number.isFinite(a.startedAt)&&(a.monotonicStartMs===void 0||Number.isFinite(a.monotonicStartMs))&&(a.durationSeconds===null||Number.isSafeInteger(a.durationSeconds)&&a.durationSeconds>0)&&(n={...a,reason:G(a.reason),prevention:V(a.prevention)})}catch{}if(n){let a=n.pid,r=e?e.find(({pid:o})=>o===a):await P(a);A(n,r)||(n=void 0)}return n||await w.LocalStorage.removeItem(k),n}async function dt(){let e=Number(await w.LocalStorage.getItem(be));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(be,String(t)),t}async function lt(e,t,{strict:n=!1}={}){let a=await dt(),r=[];for(let o of e){if(o.executable!==E||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let c=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(c)||c>=a)continue;let u=await ut(o.pid).catch(i=>{if(n)throw i;return null});if(u===null)return;let f=tt.exec(u??"");if(!f)continue;let s=f[1]==="t"?c+Number(f[2])*1e3:null;r.push({...o,endsAt:s})}return r.length===1?r[0]:void 0}function X(e,t,n){let a=e?ft(e):0,r=e?.reason;return{sessionId:e?q(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+a:null,reason:r?.kind==="for"&&a!==0?{...r,endsAt:new Date(Date.parse(r.endsAt)+a).toISOString()}:r,prevention:e?.prevention,...n&&{legacySession:n}}}async function $(){let e=await xe(),t=await z(e);if(t&&W(t))return await L(W),$();let n=await lt(e,t),a=e.filter(({executable:r,pid:o})=>(r===E||r==="caffeinate")&&o!==t?.pid).length;return X(t,a,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function Z(e,t=X(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function N(e,t){return{stopped:e,state:e?await Z(t):await t()}}async function L(e=()=>!0){let t=await z();if(!t||!e(t))return!1;let n=!1;if(A(t,await P(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(a){if(a.code!=="ESRCH")throw a}for(let a=0;a<Ce&&A(t,await P(t.pid));a++){if(a===Ce-1)throw new Error("Coffee's caffeinate process did not stop");await(0,K.setTimeout)(st)}}return await w.LocalStorage.removeItem(k),n}function Ee(){return R($)}function $e(e){return R(async()=>N(await L(t=>q(t)===e),$))}function _e(e){return R(async()=>N(await L(t=>q(t)===e&&t.reason?.kind==="schedule"),$))}async function Me(e,t,n){let a=I(e),r=a===null?void 0:Y(t);return R(async()=>{if(n?.onlyIfStopped){let d=await z();if(d&&!W(d))return}await L();let o=Date.now(),c=e,u=a;r!==void 0&&(u=Math.max(1,Math.ceil((r-o)/1e3)),c=e.map((d,m)=>e[m-1]==="-t"?String(u):d));let f=ve(),s=(0,T.spawn)(E,c,{detached:!0,stdio:"ignore"});await new Promise((d,m)=>{s.once("error",m),s.once("spawn",d)});let i;try{let d=s.pid===void 0?void 0:await P(s.pid);if(!d||d.executable!==E||d.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");i={...d,version:1,startedAt:o,monotonicStartMs:f,durationSeconds:u,reason:t,prevention:ct(e,u!==null)},await w.LocalStorage.setItem(k,JSON.stringify(i)),s.unref()}catch(d){throw s.kill("SIGTERM"),await w.LocalStorage.removeItem(k),d}return n?.allowScreenSaver&&he(i),Z($,X(i,null))})}var mt="/usr/bin/pmset",wt=5e3;function De(){if(process.platform==="win32")return null;let e=Number((0,F.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function yt(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function Ae(){return new Promise((e,t)=>{(0,Oe.execFile)(mt,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:wt},(n,a)=>{if(n)return t(n);try{e(yt(a))}catch(r){t(r)}})})}function St(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function Q(){let e=De();if(e===null)return;let t;try{t=await Ae()}catch(a){console.error("Cannot read the battery state:",a);return}let{ignoreBatteryLimitOnPower:n}=(0,F.getPreferenceValues)();return St(e,t,!!n)?e:void 0}function ee(e){return`Coffee stopped: battery below ${e}%`}function te(e){return`Coffee not started: battery below ${e}%`}var dn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],ln={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Re="caffeinationReason";async function gt(e,t){await p.LocalStorage.setItem(Re,JSON.stringify({sessionId:e,...t}))}async function ht(e){let t=await p.LocalStorage.getItem(Re);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?G(n.reason):void 0,prevention:"prevention"in n?V(n.prevention):void 0}}catch{return{}}}async function _(){if(process.platform!=="win32")return Ee();let e=await ye();return{...e,...e.isManaged?await ht(e.sessionId):{}}}async function Ne(e,t,n,a,r){let o=await Q();if(o!==void 0){if(r?.automatic)return{sessionId:null,batteryRefusal:te(o)};let d=await Ct(await _())?ee(o):te(o),m=ne(e);return t&&await(0,p.showHUD)(d),await m,{sessionId:null,batteryRefusal:d}}r?.pauseRunningSchedule&&await bt();let c=n?.split(/\s+/).filter(Boolean)??[],u=I(c),f;if(process.platform==="win32"){let i=await me(n,u===null?void 0:Y(a));await gt(i.sessionId,{reason:a,prevention:i.prevention}),f=i}else{let i=await D(),d=await Me(Pt(i,u!==null,c),a,{allowScreenSaver:i.preventDisplay&&i.allowScreenSaver,onlyIfStopped:r?.onlyIfStopped});if(!d)return{sessionId:null};f={sessionId:d.sessionId,prevention:d.prevention}}let s=ne(e);return t&&await(0,p.showHUD)(t),await s,f}async function bt(){let e=await re();if(!(!e||!vt(e)||!e.IsRunning))return await xt("decaffeinate",e),e}async function Ct(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await $e(e.sessionId);return t&&await It(e.reason?.kind==="schedule"?e.reason.day:M(new Date().getDay()).toLowerCase()),t}async function It(e){let t=U(await p.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await p.LocalStorage.setItem(e,JSON.stringify(t)))}async function ae(e,t){let n;if(process.platform==="win32"){let a=await _();if(a.sessionId!==t||a.reason?.kind!=="schedule")return{stopped:!1,state:a};let r=await we(t);n=await N(r,_)}else n=await _e(t);return n.stopped&&await ne(e),n}async function ne(e){let t=[];e.menubar&&t.push(Te("index",{})),e.status&&t.push(Te("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Te(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function Pt(e,t,n){let a=[];e.preventDisplay&&a.push("d"),e.preventDisk&&a.push("m"),e.preventSystem&&a.push("i"),e.preventSleepOnAC&&a.push("s");let r=[];return(t?e.preventDisplay:a.length===0)&&r.push("-u"),a.length>0&&r.push(`-${a.join("")}`),r.push(...n),r}function M(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function re(){let t=M(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return U(n)}function U(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}function Le(e,t){return e===void 0||t===void 0?e===t:e.day===t.day&&e.from===t.from&&e.to===t.to&&e.IsManuallyDecafed===t.IsManuallyDecafed&&e.IsRunning===t.IsRunning}async function xt(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function vt(e){let n=M(new Date().getDay()).toLowerCase();return e.day===n}var S=require("@raycast/api");var vn=120*1e3;async function j(e){let t=U(await S.LocalStorage.getItem(e.day));return Le(t&&{...t,IsRunning:e.IsRunning},e)}async function kt(e){if(!e||Object.keys(e).length===0)return!1;let t=new Date,[n,a]=e.from.split(":").map(Number),[r,o]=e.to.split(":").map(Number),c=t.getHours(),u=t.getMinutes(),f=(c>n||c===n&&u>=a)&&(c<r||c===r&&u<o),s=await _();if(f===!1&&e.IsRunning===!0){let i=s.reason;return s.sessionId&&i?.kind==="schedule"&&i.day===e.day&&(i.from===e.from&&i.to===e.to||await j(e))&&await ae({menubar:!0,status:!1},s.sessionId),await j(e)&&(e.IsRunning=!1,await S.LocalStorage.setItem(e.day,JSON.stringify(e))),!1}if(f===!0&&(!e.IsRunning||!s.isManaged)){let i=new Date(t);i.setHours(r,o,0,0);let d=Math.ceil((i.getTime()-t.getTime())/1e3);if(!await j(e))return!1;let{sessionId:m,batteryRefusal:y}=await Ne({menubar:!0,status:!0},void 0,`-t ${d}`,{kind:"schedule",day:e.day,from:e.from,to:e.to,endsAt:i.toISOString()},{automatic:!0});return y?!1:await j(e)?(e.IsRunning=!0,await S.LocalStorage.setItem(e.day,JSON.stringify(e)),!0):(m&&await ae({menubar:!0,status:!0},m),!1)}return f&&s.isManaged}async function Fe(){let e=await re();return e===void 0||e.IsManuallyDecafed?!1:await kt(e)}async function Et(e){let t=await ie(e.schedule);if(!t)throw new Error("Invalid schedule format. Please specify days and time range (HH:MM).");let{days:n,from:a,to:r}=t,o=n.map(i=>({day:i,from:a,to:r,IsManuallyDecafed:!1,IsRunning:!1})),u=M(new Date().getDay()).toLowerCase(),f=await Fe();for(let i of o)u===i.day&&(i.IsRunning=f),await Ue.LocalStorage.setItem(i.day,JSON.stringify(i));return`Caffeination scheduled for ${n.map(i=>i.charAt(0).toUpperCase()+i.slice(1)).join(", ")} from ${a} to ${r}`}
