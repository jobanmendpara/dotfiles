"use strict";var N=Object.defineProperty;var Ue=Object.getOwnPropertyDescriptor;var Je=Object.getOwnPropertyNames;var Be=Object.prototype.hasOwnProperty;var He=(e,t)=>{for(var n in t)N(e,n,{get:t[n],enumerable:!0})},Ke=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Je(t))!Be.call(e,r)&&r!==n&&N(e,r,{get:()=>t[r],enumerable:!(i=Ue(t,r))||i.enumerable});return e};var We=e=>Ke(N({},"__esModule",{value:!0}),e);var Ot={};He(Ot,{default:()=>Et});module.exports=We(Ot);var c=require("@raycast/api");var O=require("@raycast/api");async function A(){let e=(0,O.getPreferenceValues)(),t=await O.LocalStorage.allItems(),n=i=>t[`sleepOption.${i}`]??e[i];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var X=require("@raycast/api"),Z=require("path"),Q=require("fs/promises"),ee=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,Z.join)(X.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,Q.chmod)(n,"755"),new Promise((i,r)=>{let o=(0,ee.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),a=[],d=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",u=>{a.push(u)}),o.stderr?.on("data",u=>{d.push(u)}),o.on("exit",u=>{if(u===0)try{let s=a.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let p=new v("Failed to deserialize result from JSON: "+s.message);p.stdout=a.join("").trim(),p.stderr=d.join("").trim(),r(p)}else{let s=new v(d.join("").trim()||a.join("").trim()||"Could not get any data");s.stdout=a.join("").trim(),s.stderr=d.join("").trim(),r(s)}}),o.on("error",u=>{r(u)});try{let u=JSON.stringify(t);o.stdin.write(u),o.stdin.end()}catch(u){r(new v("Failed to serialize input to JSON: "+u.message))}})}var g={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},te=g.start_caffeinate,Rt=g.start_caffeinate_worker,ne=g.stop_caffeinate,Ge=g.stop_caffeinate_if_matches,Tt=g.is_caffeinate_running,ie=g.get_caffeinate_state,Ye=g.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function Ve(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function C(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let r=e[++n];if(r===void 0||!/^\d+$/.test(r))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=Ve(Number(r))}return t}function ze(e){let t=C(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let r=/-w\s+(\d+)/.exec(e);r&&(n=parseInt(r[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(i=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function re(e,t){let{durationSeconds:n,pid:i,windowHandle:r}=ze(e),{preventDisplay:o,preventSystem:a}=await A();return{sessionId:await te({preventDisplay:o,preventSystem:a,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:r}),prevention:{display:o,system:a,systemOnAC:!1}}}async function oe(){return await ne()}async function ae(){let e=await ie();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}function se(e,t){return e?.IsRunning?t?{allowed:!0,pauseRunningSchedule:!0}:{allowed:!1}:{allowed:!0,pauseRunningSchedule:!1}}var b=require("@raycast/api"),ke=require("node:child_process");var m=require("@raycast/api"),R=require("node:child_process"),pe=require("node:crypto"),f=require("node:fs/promises"),h=require("node:path"),j=require("node:timers/promises");var ce=require("node:child_process"),ue=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,qe=`ObjC.import("Foundation");
${ue}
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
${ue}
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
done`;function fe({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,ce.spawn)("/bin/sh",["-c",et,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:qe,COFFEE_DECISION:Qe}});i.once("error",n),i.unref()}catch(i){n(i)}}var x="caffeinationSession",de="legacySessionCutoff",tt=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,k="/usr/bin/caffeinate",nt=5e3,it=5e3,rt=50,ot=500,at=40,le=40,st=25;function U(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function J(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function B(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function ct(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function me(e,t,n){return new Promise((i,r)=>{(0,R.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:nt,maxBuffer:8*1024*1024},(o,a,d)=>{o&&!(n&&o.code===1&&!a.trim()&&!d.trim())?r(o):!o&&!a.trim()?r(new Error(d.trim()||"Cannot read the macOS process table")):i(a)})})}async function we(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await me([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let r of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(r);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function ut(e){return(await me(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function P(e){let t=await we(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function ye(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Se(){return Number(process.hrtime.bigint()/1000000n)}function ge({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return Se()-e}function F(e){return e.durationSeconds===null?!1:(ge(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function ft(e){let t=ge(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function M(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function L(e){return e.code==="ENOENT"}async function _(e){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,h.join)(m.environment.supportPath,"caffeination.lock"),n=await P(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,pe.randomUUID)(),r=(0,h.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,a=!1,d,u=0;await(0,f.mkdir)(r,{mode:448});try{await(0,f.writeFile)((0,h.join)(r,o),JSON.stringify(n),{mode:384});let s=Date.now()+it;for(;!a;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(r,t),a=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(t);if(y.length===0){await(0,f.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let D=(0,h.join)(t,y[0]),I=JSON.parse(await(0,f.readFile)(D,"utf8"));if(!I||!Number.isSafeInteger(I.pid)||I.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let q=`${y[0]}:${(await(0,f.stat)(D)).mtimeMs}`;if(u=q===d?u+1:0,d=q,u>=at||!M(I,await P(I.pid))){await(0,f.unlink)(D),await(0,f.rmdir)(t);continue}}catch(y){if(!L(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,j.setTimeout)(rt)}}let p=(0,h.join)(t,o),l=setInterval(()=>{let w=new Date;(0,f.utimes)(p,w,w).catch(()=>{})},ot);try{return await e()}finally{clearInterval(l)}}finally{a?(await(0,f.unlink)((0,h.join)(t,o)).catch(s=>{if(!L(s))throw s}),await(0,f.rmdir)(t).catch(s=>{if(!L(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,f.rm)(r,{recursive:!0,force:!0})}}async function H(e){let t=await m.LocalStorage.getItem(x);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===k&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:U(i.reason),prevention:B(i.prevention)})}catch{}if(n){let i=n.pid,r=e?e.find(({pid:o})=>o===i):await P(i);M(n,r)||(n=void 0)}return n||await m.LocalStorage.removeItem(x),n}async function dt(){let e=Number(await m.LocalStorage.getItem(de));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(de,String(t)),t}async function lt(e,t,{strict:n=!1}={}){let i=await dt(),r=[];for(let o of e){if(o.executable!==k||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let a=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(a)||a>=i)continue;let d=await ut(o.pid).catch(p=>{if(n)throw p;return null});if(d===null)return;let u=tt.exec(d??"");if(!u)continue;let s=u[1]==="t"?a+Number(u[2])*1e3:null;r.push({...o,endsAt:s})}return r.length===1?r[0]:void 0}function K(e,t,n){let i=e?ft(e):0,r=e?.reason;return{sessionId:e?ye(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:r?.kind==="for"&&i!==0?{...r,endsAt:new Date(Date.parse(r.endsAt)+i).toISOString()}:r,prevention:e?.prevention,...n&&{legacySession:n}}}async function $(){let e=await we(),t=await H(e);if(t&&F(t))return await T(F),$();let n=await lt(e,t),i=e.filter(({executable:r,pid:o})=>(r===k||r==="caffeinate")&&o!==t?.pid).length;return K(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function E(e,t=K(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function he(e,t){return{stopped:e,state:e?await E(t):await t()}}async function T(e=()=>!0){let t=await H();if(!t||!e(t))return!1;let n=!1;if(M(t,await P(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<le&&M(t,await P(t.pid));i++){if(i===le-1)throw new Error("Coffee's caffeinate process did not stop");await(0,j.setTimeout)(st)}}return await m.LocalStorage.removeItem(x),n}function be(){return _($)}function Ce(){return _(async()=>(await T(),E($)))}function Pe(e){return _(async()=>he(await T(t=>ye(t)===e),$))}function Ie(e){return _(e)}async function ve(e,t,n){let i=C(e),r=i===null?void 0:J(t);return _(async()=>{if(n?.onlyIfStopped){let l=await H();if(l&&!F(l))return}await T();let o=Date.now(),a=e,d=i;r!==void 0&&(d=Math.max(1,Math.ceil((r-o)/1e3)),a=e.map((l,w)=>e[w-1]==="-t"?String(d):l));let u=Se(),s=(0,R.spawn)(k,a,{detached:!0,stdio:"ignore"});await new Promise((l,w)=>{s.once("error",w),s.once("spawn",l)});let p;try{let l=s.pid===void 0?void 0:await P(s.pid);if(!l||l.executable!==k||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");p={...l,version:1,startedAt:o,monotonicStartMs:u,durationSeconds:d,reason:t,prevention:ct(e,d!==null)},await m.LocalStorage.setItem(x,JSON.stringify(p)),s.unref()}catch(l){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(x),l}return n?.allowScreenSaver&&fe(p),E($,K(p,null))})}var xe="powerSource",pt="/usr/bin/pmset",mt=5e3;function wt(){if(process.platform==="win32")return null;let e=Number((0,b.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function yt(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function _e(){return new Promise((e,t)=>{(0,ke.execFile)(pt,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:mt},(n,i)=>{if(n)return t(n);try{e(yt(i))}catch(r){t(r)}})})}function St(e){if(typeof e=="string")try{let t=JSON.parse(e);return typeof t.source!="string"||typeof t.raycast!="string"?void 0:{source:t.source,raycast:t.raycast}}catch{return}}async function $e(){if(!(process.platform==="win32"||!(0,b.getPreferenceValues)().startOnPowerConnected))try{let{onPower:e}=await _e();await Ie(async()=>{let t=St(await b.LocalStorage.getItem(xe));t&&await b.LocalStorage.setItem(xe,JSON.stringify({...t,source:e?"power":"battery"}))})}catch(e){console.error("Cannot record the power source:",e)}}function gt(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function Ee(){let e=wt();if(e===null)return;let t;try{t=await _e()}catch(i){console.error("Cannot read the battery state:",i);return}let{ignoreBatteryLimitOnPower:n}=(0,b.getPreferenceValues)();return gt(e,t,!!n)?e:void 0}function Oe(e){return`Coffee stopped: battery below ${e}%`}function W(e){return`Coffee not started: battery below ${e}%`}var fn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],dn={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Y="caffeinationReason";async function ht(e,t){await c.LocalStorage.setItem(Y,JSON.stringify({sessionId:e,...t}))}async function bt(e){let t=await c.LocalStorage.getItem(Y);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?U(n.reason):void 0,prevention:"prevention"in n?B(n.prevention):void 0}}catch{return{}}}async function V(){if(process.platform!=="win32")return be();let e=await ae();return{...e,...e.isManaged?await bt(e.sessionId):{}}}async function Ct(e,t){try{await(0,c.showToast)(e);return}catch(n){console.error(n)}try{await(0,c.showHUD)(t??(e.message?`${e.title}: ${e.message}`:e.title))}catch(n){console.error(n)}}async function Me(){let e=se(await Fe(),(0,c.getPreferenceValues)().decaffeinatePausesSchedules);return e.allowed||await Ct({style:c.Toast.Style.Failure,title:"Caffeination schedule running",message:"Pause to decaffeinate",primaryAction:{title:"Open Schedules",onAction:()=>(0,c.launchCommand)({name:"addSchedule",type:c.LaunchType.UserInitiated})}},"Caffeination schedule running: pause it in Schedule Caffeination to decaffeinate"),e}function Pt(e,t=!1){let n=t?"Coffee caffeination stopped (schedule paused)":"Coffee caffeination stopped";return e.externalCount?`${n}; external caffeination remains active`:n}async function Re(e,t,n,i,r){let o=await Ee();if(o!==void 0){if(r?.automatic)return{sessionId:null,batteryRefusal:W(o)};let l=await vt(await V())?Oe(o):W(o),w=G(e);return t&&await(0,c.showHUD)(l),await w,{sessionId:null,batteryRefusal:l}}r?.pauseRunningSchedule&&await De();let a=n?.split(/\s+/).filter(Boolean)??[],d=C(a),u;if(process.platform==="win32"){let p=await re(n,d===null?void 0:J(i));await ht(p.sessionId,{reason:i,prevention:p.prevention}),u=p}else{let p=await A(),l=await ve(kt(p,d!==null,a),i,{allowScreenSaver:p.preventDisplay&&p.allowScreenSaver,onlyIfStopped:r?.onlyIfStopped});if(!l)return{sessionId:null};u={sessionId:l.sessionId,prevention:l.prevention}}let s=G(e);return t&&await(0,c.showHUD)(t),await s,u}async function Te(e,t=!1,n){let i=n?.pauseRunningSchedule?await De():void 0,r;try{process.platform==="win32"?await oe():r=await Ce()}catch(a){throw i&&await It(i),a}r??=await E(V),await $e(),process.platform!=="win32"&&await c.LocalStorage.removeItem(Y);let o=G(e);return t&&await(0,c.showHUD)(Pt(r,!!i)),await o,r}async function De(){let e=await Fe();if(!(!e||!$t(e)||!e.IsRunning))return await _t("decaffeinate",e),e}async function It(e){e.IsManuallyDecafed=!1,e.IsRunning=!0,await c.LocalStorage.setItem(e.day,JSON.stringify(e))}async function vt(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await Pe(e.sessionId);return t&&await xt(e.reason?.kind==="schedule"?e.reason.day:z(new Date().getDay()).toLowerCase()),t}async function xt(e){let t=je(await c.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await c.LocalStorage.setItem(e,JSON.stringify(t)))}async function G(e){let t=[];e.menubar&&t.push(Ae("index",{})),e.status&&t.push(Ae("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Ae(e,t){try{await(0,c.launchCommand)({name:e,type:c.LaunchType.Background,context:t})}catch{}}function kt(e,t,n){let i=[];e.preventDisplay&&i.push("d"),e.preventDisk&&i.push("m"),e.preventSystem&&i.push("i"),e.preventSleepOnAC&&i.push("s");let r=[];return(t?e.preventDisplay:i.length===0)&&r.push("-u"),i.length>0&&r.push(`-${i.join("")}`),r.push(...n),r}function Ne(){return process.platform==="win32"?"PC":"Mac"}async function Le(){return(await V()).isManaged}function z(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function Fe(){let t=z(new Date().getDay()).toLowerCase(),n=await c.LocalStorage.getItem(t);return je(n)}function je(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function _t(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await c.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await c.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function $t(e){let n=z(new Date().getDay()).toLowerCase();return e.day===n}var Et=async()=>{if(await Le()){let t=await Me();if(!t.allowed)return;await Te({menubar:!0,status:!0},!0,{pauseRunningSchedule:t.pauseRunningSchedule})}else await Re({menubar:!0,status:!0},`Your ${Ne()} is now caffeinated`)};
