"use strict";var W=Object.defineProperty;var qe=Object.getOwnPropertyDescriptor;var Xe=Object.getOwnPropertyNames;var Ze=Object.prototype.hasOwnProperty;var Qe=(e,t)=>{for(var n in t)W(e,n,{get:t[n],enumerable:!0})},et=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Xe(t))!Ze.call(e,i)&&i!==n&&W(e,i,{get:()=>t[i],enumerable:!(a=qe(t,i))||a.enumerable});return e};var tt=e=>et(W({},"__esModule",{value:!0}),e);var Ft={};Qe(Ft,{confirmation:()=>Tt,default:()=>ze});module.exports=tt(Ft);var g=require("@raycast/api");var S=require("@raycast/api");var p=require("@raycast/api");var T=require("@raycast/api");async function N(){let e=(0,T.getPreferenceValues)(),t=await T.LocalStorage.allItems(),n=a=>t[`sleepOption.${a}`]??e[a];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var pe=require("@raycast/api"),me=require("path"),we=require("fs/promises"),ye=require("child_process");async function h(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,me.join)(pe.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,we.chmod)(n,"755"),new Promise((a,i)=>{let r=(0,ye.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),s=[],f=[];r.stdout?.setEncoding("utf8"),r.stderr?.setEncoding("utf8"),r.stdout?.on("data",u=>{s.push(u)}),r.stderr?.on("data",u=>{f.push(u)}),r.on("exit",u=>{if(u===0)try{let o=s.join("").trim();o.length!=0?a(JSON.parse(o)):a(null)}catch(o){let c=new M("Failed to deserialize result from JSON: "+o.message);c.stdout=s.join("").trim(),c.stderr=f.join("").trim(),i(c)}else{let o=new M(f.join("").trim()||s.join("").trim()||"Could not get any data");o.stdout=s.join("").trim(),o.stderr=f.join("").trim(),i(o)}}),r.on("error",u=>{i(u)});try{let u=JSON.stringify(t);r.stdin.write(u),r.stdin.end()}catch(u){i(new M("Failed to serialize input to JSON: "+u.message))}})}var b={start_caffeinate:async e=>await h("start_caffeinate",e),start_caffeinate_worker:async e=>await h("start_caffeinate_worker",e),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await h("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},Se=b.start_caffeinate,Jt=b.start_caffeinate_worker,ge=b.stop_caffeinate,he=b.stop_caffeinate_if_matches,Ht=b.is_caffeinate_running,be=b.get_caffeinate_state,nt=b.list_processes;var M=class extends Error{constructor(t){super(t),this.name="RustError"}};function at(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function P(e){let t=null;for(let n=0;n<e.length;n++){let a=e[n];if(!a.startsWith("-")||!a.includes("t"))continue;if(a!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let i=e[++n];if(i===void 0||!/^\d+$/.test(i))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=at(Number(i))}return t}function it(e){let t=P(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,a=null;if(e){let i=/-w\s+(\d+)/.exec(e);i&&(n=parseInt(i[1],10));let r=/-wh\s+(\d+)/.exec(e);r&&(a=parseInt(r[1],10))}return{durationSeconds:t,pid:n,windowHandle:a}}async function Ce(e,t){let{durationSeconds:n,pid:a,windowHandle:i}=it(e),{preventDisplay:r,preventSystem:s}=await N();return{sessionId:await Se({preventDisplay:r,preventSystem:s,durationSeconds:n,endsAt:t??null,pid:a,windowHandle:i}),prevention:{display:r,system:s,systemOnAC:!1}}}async function Ie(){return await ge()}async function Pe(e){return await he(e)}async function ve(){let e=await be();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var I=require("@raycast/api"),je=require("node:child_process");var w=require("@raycast/api"),F=require("node:child_process"),Me=require("node:crypto"),l=require("node:fs/promises"),C=require("node:path"),V=require("node:timers/promises");var xe=require("node:child_process"),ke=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,rt=`ObjC.import("Foundation");
${ke}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,ot=`function activeAssertions(byPid) {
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
}`,st=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,ct=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${ke}
${ot}
${st}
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
}`,ut=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function $e({pid:e,createdAt:t}){let n=a=>console.error("Cannot watch for the screen saver:",a);try{let a=(0,xe.spawn)("/bin/sh",["-c",ut,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:rt,COFFEE_DECISION:ct}});a.once("error",n),a.unref()}catch(a){n(a)}}var O="caffeinationSession",Ee="legacySessionCutoff",ft=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,A="/usr/bin/caffeinate",dt=5e3,lt=5e3,pt=50,mt=500,wt=40,_e=40,yt=25;function z(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,a=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...a&&{endsAt:n}}}}function q(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function X(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:a}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof a!="boolean"))return{display:t,system:n,systemOnAC:a}}function St(e,t){let n=new Set(e.filter(a=>/^-[dimsu]+$/.test(a)).flatMap(a=>[...a.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function Oe(e,t,n){return new Promise((a,i)=>{(0,F.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:dt,maxBuffer:8*1024*1024},(r,s,f)=>{r&&!(n&&r.code===1&&!s.trim()&&!f.trim())?i(r):!r&&!s.trim()?i(new Error(f.trim()||"Cannot read the macOS process table")):a(s)})})}async function Ae(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await Oe([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let a=[];for(let i of n.trim().split(`
`)){let r=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(i);if(!r)throw new Error("Cannot read the macOS process table");a.push({pid:Number(r[1]),uid:Number(r[2]),createdAt:r[3].replace(/\s+/g," "),executable:r[4]})}return a}async function gt(e){return(await Oe(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function v(e){let t=await Ae(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function Z(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Re(){return Number(process.hrtime.bigint()/1000000n)}function De({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return Re()-e}function Y(e){return e.durationSeconds===null?!1:(De(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function ht(e){let t=De(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function L(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function G(e){return e.code==="ENOENT"}async function x(e){await(0,l.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,C.join)(w.environment.supportPath,"caffeination.lock"),n=await v(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let a=(0,Me.randomUUID)(),i=(0,C.join)(w.environment.supportPath,`caffeination-${a}.lock`),r=`owner-${a}.json`,s=!1,f,u=0;await(0,l.mkdir)(i,{mode:448});try{await(0,l.writeFile)((0,C.join)(i,r),JSON.stringify(n),{mode:384});let o=Date.now()+lt;for(;!s;){if(Date.now()>=o)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,l.rename)(i,t),s=!0}catch(m){if(!["EEXIST","ENOTEMPTY"].includes(m.code??""))throw m;try{let y=await(0,l.readdir)(t);if(y.length===0){await(0,l.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let K=(0,C.join)(t,y[0]),_=JSON.parse(await(0,l.readFile)(K,"utf8"));if(!_||!Number.isSafeInteger(_.pid)||_.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let le=`${y[0]}:${(await(0,l.stat)(K)).mtimeMs}`;if(u=le===f?u+1:0,f=le,u>=wt||!L(_,await v(_.pid))){await(0,l.unlink)(K),await(0,l.rmdir)(t);continue}}catch(y){if(!G(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,V.setTimeout)(pt)}}let c=(0,C.join)(t,r),d=setInterval(()=>{let m=new Date;(0,l.utimes)(c,m,m).catch(()=>{})},mt);try{return await e()}finally{clearInterval(d)}}finally{s?(await(0,l.unlink)((0,C.join)(t,r)).catch(o=>{if(!G(o))throw o}),await(0,l.rmdir)(t).catch(o=>{if(!G(o)&&o.code!=="ENOTEMPTY")throw o})):await(0,l.rm)(i,{recursive:!0,force:!0})}}async function Q(e){let t=await w.LocalStorage.getItem(O);if(!t)return;let n;try{let a=JSON.parse(t);a.version===1&&Number.isSafeInteger(a.pid)&&a.pid>0&&a.uid===process.getuid?.()&&a.executable===A&&typeof a.createdAt=="string"&&Number.isFinite(a.startedAt)&&(a.monotonicStartMs===void 0||Number.isFinite(a.monotonicStartMs))&&(a.durationSeconds===null||Number.isSafeInteger(a.durationSeconds)&&a.durationSeconds>0)&&(n={...a,reason:z(a.reason),prevention:X(a.prevention)})}catch{}if(n){let a=n.pid,i=e?e.find(({pid:r})=>r===a):await v(a);L(n,i)||(n=void 0)}return n||await w.LocalStorage.removeItem(O),n}async function bt(){let e=Number(await w.LocalStorage.getItem(Ee));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(Ee,String(t)),t}async function Ct(e,t,{strict:n=!1}={}){let a=await bt(),i=[];for(let r of e){if(r.executable!==A||r.uid!==process.getuid?.()||r.pid===t?.pid)continue;let s=Date.parse(`${r.createdAt} UTC`);if(!Number.isFinite(s)||s>=a)continue;let f=await gt(r.pid).catch(c=>{if(n)throw c;return null});if(f===null)return;let u=ft.exec(f??"");if(!u)continue;let o=u[1]==="t"?s+Number(u[2])*1e3:null;i.push({...r,endsAt:o})}return i.length===1?i[0]:void 0}function ee(e,t,n){let a=e?ht(e):0,i=e?.reason;return{sessionId:e?Z(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+a:null,reason:i?.kind==="for"&&a!==0?{...i,endsAt:new Date(Date.parse(i.endsAt)+a).toISOString()}:i,prevention:e?.prevention,...n&&{legacySession:n}}}async function k(){let e=await Ae(),t=await Q(e);if(t&&Y(t))return await D(Y),k();let n=await Ct(e,t),a=e.filter(({executable:i,pid:r})=>(i===A||i==="caffeinate")&&r!==t?.pid).length;return ee(t,a,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function R(e,t=ee(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function U(e,t){return{stopped:e,state:e?await R(t):await t()}}async function D(e=()=>!0){let t=await Q();if(!t||!e(t))return!1;let n=!1;if(L(t,await v(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(a){if(a.code!=="ESRCH")throw a}for(let a=0;a<_e&&L(t,await v(t.pid));a++){if(a===_e-1)throw new Error("Coffee's caffeinate process did not stop");await(0,V.setTimeout)(yt)}}return await w.LocalStorage.removeItem(O),n}function Te(){return x(k)}function Ne(){return x(async()=>(await D(),R(k)))}function Le(e){return x(async()=>U(await D(t=>Z(t)===e),k))}function te(e){return x(e)}function Fe(e){return x(async()=>U(await D(t=>Z(t)===e&&t.reason?.kind==="schedule"),k))}async function Ue(e,t,n){let a=P(e),i=a===null?void 0:q(t);return x(async()=>{if(n?.onlyIfStopped){let d=await Q();if(d&&!Y(d))return}await D();let r=Date.now(),s=e,f=a;i!==void 0&&(f=Math.max(1,Math.ceil((i-r)/1e3)),s=e.map((d,m)=>e[m-1]==="-t"?String(f):d));let u=Re(),o=(0,F.spawn)(A,s,{detached:!0,stdio:"ignore"});await new Promise((d,m)=>{o.once("error",m),o.once("spawn",d)});let c;try{let d=o.pid===void 0?void 0:await v(o.pid);if(!d||d.executable!==A||d.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");c={...d,version:1,startedAt:r,monotonicStartMs:u,durationSeconds:f,reason:t,prevention:St(e,f!==null)},await w.LocalStorage.setItem(O,JSON.stringify(c)),o.unref()}catch(d){throw o.kill("SIGTERM"),await w.LocalStorage.removeItem(O),d}return n?.allowScreenSaver&&$e(c),R(k,ee(c,null))})}var ne="powerSource",It="/usr/bin/pmset",Pt=5e3;function Je(){if(process.platform==="win32")return null;let e=Number((0,I.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function vt(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function ae(){return new Promise((e,t)=>{(0,je.execFile)(It,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:Pt},(n,a)=>{if(n)return t(n);try{e(vt(a))}catch(i){t(i)}})})}function He(e){if(typeof e=="string")try{let t=JSON.parse(e);return typeof t.source!="string"||typeof t.raycast!="string"?void 0:{source:t.source,raycast:t.raycast}}catch{return}}async function Be(){if(!(process.platform==="win32"||!(0,I.getPreferenceValues)().startOnPowerConnected))try{let{onPower:e}=await ae();await te(async()=>{let t=He(await I.LocalStorage.getItem(ne));t&&await I.LocalStorage.setItem(ne,JSON.stringify({...t,source:e?"power":"battery"}))})}catch(e){console.error("Cannot record the power source:",e)}}function xt(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function ie(){let e=Je();if(e===null)return;let t;try{t=await ae()}catch(a){console.error("Cannot read the battery state:",a);return}let{ignoreBatteryLimitOnPower:n}=(0,I.getPreferenceValues)();return xt(e,t,!!n)?e:void 0}function re(e){return`Coffee stopped: battery below ${e}%`}function oe(e){return`Coffee not started: battery below ${e}%`}var Sn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],gn={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},se="caffeinationReason";async function kt(e,t){await p.LocalStorage.setItem(se,JSON.stringify({sessionId:e,...t}))}async function $t(e){let t=await p.LocalStorage.getItem(se);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?z(n.reason):void 0,prevention:"prevention"in n?X(n.prevention):void 0}}catch{return{}}}async function $(){if(process.platform!=="win32")return Te();let e=await ve();return{...e,...e.isManaged?await $t(e.sessionId):{}}}function Et(e,t=!1){let n=t?"Coffee caffeination stopped (schedule paused)":"Coffee caffeination stopped";return e.externalCount?`${n}; external caffeination remains active`:n}async function We(e,t,n,a,i){let r=await ie();if(r!==void 0){if(i?.automatic)return{sessionId:null,batteryRefusal:oe(r)};let d=await Mt(await $())?re(r):oe(r),m=j(e);return t&&await(0,p.showHUD)(d),await m,{sessionId:null,batteryRefusal:d}}i?.pauseRunningSchedule&&await Ge();let s=n?.split(/\s+/).filter(Boolean)??[],f=P(s),u;if(process.platform==="win32"){let c=await Ce(n,f===null?void 0:q(a));await kt(c.sessionId,{reason:a,prevention:c.prevention}),u=c}else{let c=await N(),d=await Ue(At(c,f!==null,s),a,{allowScreenSaver:c.preventDisplay&&c.allowScreenSaver,onlyIfStopped:i?.onlyIfStopped});if(!d)return{sessionId:null};u={sessionId:d.sessionId,prevention:d.prevention}}let o=j(e);return t&&await(0,p.showHUD)(t),await o,u}async function ce(e,t=!1,n){let a=n?.pauseRunningSchedule?await Ge():void 0,i;try{process.platform==="win32"?await Ie():i=await Ne()}catch(s){throw a&&await _t(a),s}i??=await R($),await Be(),process.platform!=="win32"&&await p.LocalStorage.removeItem(se);let r=j(e);return t&&await(0,p.showHUD)(Et(i,!!a)),await r,i}async function Ge(){let e=await de();if(!(!e||!E(e)||!e.IsRunning))return await Rt("decaffeinate",e),e}async function _t(e){e.IsManuallyDecafed=!1,e.IsRunning=!0,await p.LocalStorage.setItem(e.day,JSON.stringify(e))}async function Mt(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await Le(e.sessionId);return t&&await Ot(e.reason?.kind==="schedule"?e.reason.day:fe(new Date().getDay()).toLowerCase()),t}async function Ot(e){let t=J(await p.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await p.LocalStorage.setItem(e,JSON.stringify(t)))}async function ue(e,t){let n;if(process.platform==="win32"){let a=await $();if(a.sessionId!==t||a.reason?.kind!=="schedule")return{stopped:!1,state:a};let i=await Pe(t);n=await U(i,$)}else n=await Fe(t);return n.stopped&&await j(e),n}async function j(e){let t=[];e.menubar&&t.push(Ke("index",{})),e.status&&t.push(Ke("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Ke(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function At(e,t,n){let a=[];e.preventDisplay&&a.push("d"),e.preventDisk&&a.push("m"),e.preventSystem&&a.push("i"),e.preventSleepOnAC&&a.push("s");let i=[];return(t?e.preventDisplay:a.length===0)&&i.push("-u"),a.length>0&&i.push(`-${a.join("")}`),i.push(...n),i}function fe(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function de(){let t=fe(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return J(n)}function J(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}function Ye(e,t){return e===void 0||t===void 0?e===t:e.day===t.day&&e.from===t.from&&e.to===t.to&&e.IsManuallyDecafed===t.IsManuallyDecafed&&e.IsRunning===t.IsRunning}async function Rt(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function E(e){let n=fe(new Date().getDay()).toLowerCase();return e.day===n}var _n=120*1e3;async function H(e){let t=J(await S.LocalStorage.getItem(e.day));return Ye(t&&{...t,IsRunning:e.IsRunning},e)}async function Dt(e){if(!e||Object.keys(e).length===0)return!1;let t=new Date,[n,a]=e.from.split(":").map(Number),[i,r]=e.to.split(":").map(Number),s=t.getHours(),f=t.getMinutes(),u=(s>n||s===n&&f>=a)&&(s<i||s===i&&f<r),o=await $();if(u===!1&&e.IsRunning===!0){let c=o.reason;return o.sessionId&&c?.kind==="schedule"&&c.day===e.day&&(c.from===e.from&&c.to===e.to||await H(e))&&await ue({menubar:!0,status:!1},o.sessionId),await H(e)&&(e.IsRunning=!1,await S.LocalStorage.setItem(e.day,JSON.stringify(e))),!1}if(u===!0&&(!e.IsRunning||!o.isManaged)){let c=new Date(t);c.setHours(i,r,0,0);let d=Math.ceil((c.getTime()-t.getTime())/1e3);if(!await H(e))return!1;let{sessionId:m,batteryRefusal:y}=await We({menubar:!0,status:!0},void 0,`-t ${d}`,{kind:"schedule",day:e.day,from:e.from,to:e.to,endsAt:c.toISOString()},{automatic:!0});return y?!1:await H(e)?(e.IsRunning=!0,await S.LocalStorage.setItem(e.day,JSON.stringify(e)),!0):(m&&await ue({menubar:!0,status:!0},m),!1)}return u&&o.isManaged}async function Ve(){let e=await de();return e===void 0||e.IsManuallyDecafed?!1:await Dt(e)}var Tt=async e=>({message:`${B(e.action)} the caffeination schedule for ${B(e.day)}?`,style:e.action==="delete"?g.Action.Style.Destructive:g.Action.Style.Regular});async function ze(e){let t=Lt(e.day),n=await g.LocalStorage.getItem(t);if(!n)throw new Error(`No caffeination schedule exists for ${B(t)}`);let a=JSON.parse(n);if(e.action==="delete")return E(a)&&a.IsRunning&&await ce({menubar:!0,status:!0}),await g.LocalStorage.removeItem(t),{action:e.action,day:t,success:!0};let i=a.IsRunning;return a.IsManuallyDecafed=e.action==="pause",a.IsRunning=!1,e.action==="pause"&&i&&E(a)&&await ce({menubar:!0,status:!0}),await g.LocalStorage.setItem(t,JSON.stringify(a)),e.action==="resume"&&E(a)&&await Ve(),{action:e.action,day:t,paused:a.IsManuallyDecafed,running:e.action==="resume"&&E(a)?(await Nt(t)).IsRunning:!1,success:!0}}async function Nt(e){let t=await g.LocalStorage.getItem(e);if(!t)throw new Error(`No caffeination schedule exists for ${B(e)}`);return JSON.parse(t)}function Lt(e){let t=e.trim().toLowerCase();if(!["sunday","monday","tuesday","wednesday","thursday","friday","saturday"].includes(t))throw new Error(`Invalid day "${e}". Use a weekday name such as Monday.`);return t}function B(e){return e.charAt(0).toUpperCase()+e.slice(1)}0&&(module.exports={confirmation});
