"use strict";var T=Object.defineProperty;var xe=Object.getOwnPropertyDescriptor;var Ee=Object.getOwnPropertyNames;var Ae=Object.prototype.hasOwnProperty;var Me=(e,t)=>{for(var n in t)T(e,n,{get:t[n],enumerable:!0})},De=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Ee(t))!Ae.call(e,i)&&i!==n&&T(e,i,{get:()=>t[i],enumerable:!(a=xe(t,i))||a.enumerable});return e};var Te=e=>De(T({},"__esModule",{value:!0}),e);var rt={};Me(rt,{default:()=>ot});module.exports=Te(rt);var S=require("@raycast/api");var p=require("@raycast/api");var te=require("@raycast/api");var V=require("@raycast/api"),q=require("path"),z=require("fs/promises"),X=require("child_process");async function h(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,q.join)(V.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,z.chmod)(n,"755"),new Promise((a,i)=>{let o=(0,X.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),r=[],f=[];o.stdout?.on("data",c=>{r.push(c.toString())}),o.stderr?.on("data",c=>{f.push(c.toString())}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?a(JSON.parse(s)):a(null)}catch(s){let d=new P("Failed to deserialize result from JSON: "+s.message);d.stdout=r.join("").trim(),d.stderr=f.join("").trim(),i(d)}else{let s=new P(f.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=f.join("").trim(),i(s)}}),o.on("error",c=>{i(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){i(new P("Failed to serialize input to JSON: "+c.message))}})}var g={start_caffeinate:async e=>await h("start_caffeinate",e),start_caffeinate_worker:async e=>await h("start_caffeinate_worker",e),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await h("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},Z=g.start_caffeinate,ft=g.start_caffeinate_worker,Ne=g.stop_caffeinate,Q=g.stop_caffeinate_if_matches,ut=g.is_caffeinate_running,ee=g.get_caffeinate_state,Oe=g.list_processes;var P=class extends Error{constructor(t){super(t),this.name="RustError"}};function Re(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let t=null;for(let n=0;n<e.length;n++){let a=e[n];if(!a.startsWith("-")||!a.includes("t"))continue;if(a!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let i=e[++n];if(i===void 0||!/^\d+$/.test(i))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=Re(Number(i))}return t}function Le(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,a=null;if(e){let i=/-w\s+(\d+)/.exec(e);i&&(n=parseInt(i[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(a=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:a}}async function ne(e,t){let{durationSeconds:n,pid:a,windowHandle:i}=Le(e),{preventDisplay:o,preventSystem:r}=(0,te.getPreferenceValues)();return{sessionId:await Z({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:t??null,pid:a,windowHandle:i}),prevention:{display:o,system:r,systemOnAC:!1}}}async function ae(e){return await Q(e)}async function ie(){let e=await ee();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var w=require("@raycast/api"),E=require("node:child_process"),de=require("node:crypto"),u=require("node:fs/promises"),C=require("node:path"),O=require("node:timers/promises");var oe=require("node:child_process"),se=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Fe=`ObjC.import("Foundation");
${se}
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
}`,He=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${se}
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
}`,Je=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function re({pid:e,createdAt:t}){let n=a=>console.error("Cannot watch for the screen saver:",a);try{let a=(0,oe.spawn)("/bin/sh",["-c",Je,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Fe,COFFEE_DECISION:He}});a.once("error",n),a.unref()}catch(a){n(a)}}var k="caffeinationSession",ce="legacySessionCutoff",We=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Ge=5e3,Ke=5e3,Be=50,Ye=500,Ve=40,fe=40,qe=25;function R(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,a=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...a&&{endsAt:n}}}}function L(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function F(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:a}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof a!="boolean"))return{display:t,system:n,systemOnAC:a}}function ze(e,t){let n=new Set(e.filter(a=>/^-[dimsu]+$/.test(a)).flatMap(a=>[...a.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function le(e,t,n){return new Promise((a,i)=>{(0,E.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ge,maxBuffer:8*1024*1024},(o,r,f)=>{o&&!(n&&o.code===1&&!r.trim()&&!f.trim())?i(o):!o&&!r.trim()?i(new Error(f.trim()||"Cannot read the macOS process table")):a(r)})})}async function pe(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await le([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let a=[];for(let i of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(i);if(!o)throw new Error("Cannot read the macOS process table");a.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return a}async function Xe(e){return(await le(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function I(e){let t=await pe(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function me(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function we(){return Number(process.hrtime.bigint()/1000000n)}function ue({durationSeconds:e,monotonicStartMs:t,reason:n,startedAt:a}){return e===null?!1:(n?.kind==="until"||n?.kind==="schedule"||t===void 0?Date.now()-a:we()-t)>=e*1e3}function x(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function N(e){return e.code==="ENOENT"}async function j(e){await(0,u.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,C.join)(w.environment.supportPath,"caffeination.lock"),n=await I(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let a=(0,de.randomUUID)(),i=(0,C.join)(w.environment.supportPath,`caffeination-${a}.lock`),o=`owner-${a}.json`,r=!1,f,c=0;await(0,u.mkdir)(i,{mode:448});try{await(0,u.writeFile)((0,C.join)(i,o),JSON.stringify(n),{mode:384});let s=Date.now()+Ke;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(i,t),r=!0}catch(m){if(!["EEXIST","ENOTEMPTY"].includes(m.code??""))throw m;try{let y=await(0,u.readdir)(t);if(y.length===0){await(0,u.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let D=(0,C.join)(t,y[0]),$=JSON.parse(await(0,u.readFile)(D,"utf8"));if(!$||!Number.isSafeInteger($.pid)||$.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let Y=`${y[0]}:${(await(0,u.stat)(D)).mtimeMs}`;if(c=Y===f?c+1:0,f=Y,c>=Ve||!x($,await I($.pid))){await(0,u.unlink)(D),await(0,u.rmdir)(t);continue}}catch(y){if(!N(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,O.setTimeout)(Be)}}let d=(0,C.join)(t,o),l=setInterval(()=>{let m=new Date;(0,u.utimes)(d,m,m).catch(()=>{})},Ye);try{return await e()}finally{clearInterval(l)}}finally{r?(await(0,u.unlink)((0,C.join)(t,o)).catch(s=>{if(!N(s))throw s}),await(0,u.rmdir)(t).catch(s=>{if(!N(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,u.rm)(i,{recursive:!0,force:!0})}}async function ye(e){let t=await w.LocalStorage.getItem(k);if(!t)return;let n;try{let a=JSON.parse(t);a.version===1&&Number.isSafeInteger(a.pid)&&a.pid>0&&a.uid===process.getuid?.()&&a.executable===_&&typeof a.createdAt=="string"&&Number.isFinite(a.startedAt)&&(a.monotonicStartMs===void 0||Number.isFinite(a.monotonicStartMs))&&(a.durationSeconds===null||Number.isSafeInteger(a.durationSeconds)&&a.durationSeconds>0)&&(n={...a,reason:R(a.reason),prevention:F(a.prevention)})}catch{}if(n){let a=n.pid,i=e?e.find(({pid:o})=>o===a):await I(a);x(n,i)||(n=void 0)}return n||await w.LocalStorage.removeItem(k),n}async function Ze(){let e=Number(await w.LocalStorage.getItem(ce));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(ce,String(t)),t}async function Qe(e,t,{strict:n=!1}={}){let a=await Ze(),i=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=a)continue;let f=await Xe(o.pid).catch(d=>{if(n)throw d;return null});if(f===null)return;let c=We.exec(f??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;i.push({...o,endsAt:s})}return i.length===1?i[0]:void 0}function U(e,t,n){return{sessionId:e?me(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?.startedAt??null,reason:e?.reason,prevention:e?.prevention,...n&&{legacySession:n}}}async function A(){let e=await pe(),t=await ye(e);if(t&&ue(t))return await W(ue),A();let n=await Qe(e,t),a=e.filter(({executable:i,pid:o})=>(i===_||i==="caffeinate")&&o!==t?.pid).length;return U(t,a,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function H(e,t=U(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function J(e,t){return{stopped:e,state:e?await H(t):await t()}}async function W(e=()=>!0){let t=await ye();if(!t||!e(t))return!1;let n=!1;if(x(t,await I(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(a){if(a.code!=="ESRCH")throw a}for(let a=0;a<fe&&x(t,await I(t.pid));a++){if(a===fe-1)throw new Error("Coffee's caffeinate process did not stop");await(0,O.setTimeout)(qe)}}return await w.LocalStorage.removeItem(k),n}function Se(){return j(A)}function he(e){return j(async()=>J(await W(t=>me(t)===e&&t.reason?.kind==="schedule"),A))}async function ge(e,t,n){let a=b(e),i=a===null?void 0:L(t);return j(async()=>{await W();let o=Date.now(),r=e,f=a;i!==void 0&&(f=Math.max(1,Math.ceil((i-o)/1e3)),r=e.map((l,m)=>e[m-1]==="-t"?String(f):l));let c=we(),s=(0,E.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((l,m)=>{s.once("error",m),s.once("spawn",l)});let d;try{let l=s.pid===void 0?void 0:await I(s.pid);if(!l||l.executable!==_||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:f,reason:t,prevention:ze(e,f!==null)},await w.LocalStorage.setItem(k,JSON.stringify(d)),s.unref()}catch(l){throw s.kill("SIGTERM"),await w.LocalStorage.removeItem(k),l}return n?.allowScreenSaver&&re(d),H(A,U(d,null))})}var be="caffeinationReason";async function et(e,t){await p.LocalStorage.setItem(be,JSON.stringify({sessionId:e,...t}))}async function tt(e){let t=await p.LocalStorage.getItem(be);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?R(n.reason):void 0,prevention:"prevention"in n?F(n.prevention):void 0}}catch{return{}}}async function v(){if(process.platform!=="win32")return Se();let e=await ie();return{...e,...e.isManaged?await tt(e.sessionId):{}}}async function Ie(e,t,n,a){let i=n?.split(/\s+/).filter(Boolean)??[],o=b(i),r;if(process.platform==="win32"){let c=await ne(n,o===null?void 0:L(a));await et(c.sessionId,{reason:a,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await ge(nt(o!==null,i),a,{allowScreenSaver:c&&s});r={sessionId:d,prevention:l}}let f=ve(e);return t&&await(0,p.showHUD)(t),await f,r}async function G(e,t){let n;if(process.platform==="win32"){let a=await v();if(a.sessionId!==t||a.reason?.kind!=="schedule")return{stopped:!1,state:a};let i=await ae(t);n=await J(i,v)}else n=await he(t);return n.stopped&&await ve(e),n}async function ve(e){let t=[];e.menubar&&t.push(Ce("index",{})),e.status&&t.push(Ce("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Ce(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function nt(e,t){let n=(0,p.getPreferenceValues)(),a=[];n.preventDisplay&&a.push("d"),n.preventDisk&&a.push("m"),n.preventSystem&&a.push("i"),n.preventSleepOnAC&&a.push("s");let i=[];return(e?n.preventDisplay:a.length===0)&&i.push("-u"),a.length>0&&i.push(`-${a.join("")}`),i.push(...t),i}function K(){return process.platform==="win32"?"PC":"Mac"}function $e({display:e,system:t,systemOnAC:n}){let a="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return t?void 0:`it isn't keeping your PC awake ${e?"because Prevent system sleep is off for this session":a}`;if(!(e||t))return n?`it keeps your Mac awake only on AC power ${a}`:`it isn't keeping your Mac awake ${a}`}function at(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function Pe(){let t=at(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return B(n)}function B(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}function ke(e,t){return e===void 0||t===void 0?e===t:e.day===t.day&&e.from===t.from&&e.to===t.to&&e.IsManuallyDecafed===t.IsManuallyDecafed&&e.IsRunning===t.IsRunning}var jt=120*1e3;async function M(e){let t=B(await S.LocalStorage.getItem(e.day));return ke(t&&{...t,IsRunning:e.IsRunning},e)}async function it(e){if(!e||Object.keys(e).length===0)return!1;let t=new Date,[n,a]=e.from.split(":").map(Number),[i,o]=e.to.split(":").map(Number),r=t.getHours(),f=t.getMinutes(),c=(r>n||r===n&&f>=a)&&(r<i||r===i&&f<o),s=await v();if(c===!1&&e.IsRunning===!0){let d=s.reason;return s.sessionId&&d?.kind==="schedule"&&d.day===e.day&&(d.from===e.from&&d.to===e.to||await M(e))&&await G({menubar:!0,status:!1},s.sessionId),await M(e)&&(e.IsRunning=!1,await S.LocalStorage.setItem(e.day,JSON.stringify(e))),!1}if(c===!0&&(!e.IsRunning||!s.isManaged)){let d=new Date(t);d.setHours(i,o,0,0);let l=Math.ceil((d.getTime()-t.getTime())/1e3);if(!await M(e))return!1;let{sessionId:m}=await Ie({menubar:!0,status:!0},void 0,`-t ${l}`,{kind:"schedule",day:e.day,from:e.from,to:e.to,endsAt:d.toISOString()});return await M(e)?(e.IsRunning=!0,await S.LocalStorage.setItem(e.day,JSON.stringify(e)),!0):(m&&await G({menubar:!0,status:!0},m),!1)}return c&&s.isManaged}async function _e(){let e=await Pe();return e===void 0||e.IsManuallyDecafed?!1:await it(e)}async function ot(){await _e();let e=await v(),t=`${e.externalCount} ${e.externalCount===1?"process":"processes"}`;if(e.isManaged){let n=e.externalCount?`; external caffeination is also active (${t})`:"";return`${st(e.prevention)}${n}`}return e.externalCount?`Coffee is inactive; external caffeination is active (${t})`:`Coffee is inactive; ${e.externalCount===null?"external sleep prevention is not monitored on Windows":"no caffeinate processes were detected"}`}function st(e){if(!e)return"Coffee is active";let t=$e(e);return t?`Coffee is active, but ${t}`:`Coffee is currently keeping your ${K()} awake`}
