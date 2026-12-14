"use strict";var j=Object.defineProperty;var Oe=Object.getOwnPropertyDescriptor;var Le=Object.getOwnPropertyNames;var Fe=Object.prototype.hasOwnProperty;var je=(e,t)=>{for(var n in t)j(e,n,{get:t[n],enumerable:!0})},Ue=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Le(t))!Fe.call(e,i)&&i!==n&&j(e,i,{get:()=>t[i],enumerable:!(a=Oe(t,i))||a.enumerable});return e};var He=e=>Ue(j({},"__esModule",{value:!0}),e);var ht={};je(ht,{confirmation:()=>yt,default:()=>Re});module.exports=He(ht);var g=require("@raycast/api");var S=require("@raycast/api");var l=require("@raycast/api");var ce=require("@raycast/api");var ee=require("@raycast/api"),te=require("path"),ne=require("fs/promises"),ae=require("child_process");async function h(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,te.join)(ee.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,ne.chmod)(n,"755"),new Promise((a,i)=>{let o=(0,ae.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),s=[],u=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{s.push(c)}),o.stderr?.on("data",c=>{u.push(c)}),o.on("exit",c=>{if(c===0)try{let r=s.join("").trim();r.length!=0?a(JSON.parse(r)):a(null)}catch(r){let d=new k("Failed to deserialize result from JSON: "+r.message);d.stdout=s.join("").trim(),d.stderr=u.join("").trim(),i(d)}else{let r=new k(u.join("").trim()||s.join("").trim()||"Could not get any data");r.stdout=s.join("").trim(),r.stderr=u.join("").trim(),i(r)}}),o.on("error",c=>{i(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){i(new k("Failed to serialize input to JSON: "+c.message))}})}var b={start_caffeinate:async e=>await h("start_caffeinate",e),start_caffeinate_worker:async e=>await h("start_caffeinate_worker",e),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await h("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},ie=b.start_caffeinate,Ct=b.start_caffeinate_worker,oe=b.stop_caffeinate,se=b.stop_caffeinate_if_matches,It=b.is_caffeinate_running,re=b.get_caffeinate_state,Je=b.list_processes;var k=class extends Error{constructor(t){super(t),this.name="RustError"}};function We(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function I(e){let t=null;for(let n=0;n<e.length;n++){let a=e[n];if(!a.startsWith("-")||!a.includes("t"))continue;if(a!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let i=e[++n];if(i===void 0||!/^\d+$/.test(i))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=We(Number(i))}return t}function Ge(e){let t=I(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,a=null;if(e){let i=/-w\s+(\d+)/.exec(e);i&&(n=parseInt(i[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(a=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:a}}async function ue(e,t){let{durationSeconds:n,pid:a,windowHandle:i}=Ge(e),{preventDisplay:o,preventSystem:s}=(0,ce.getPreferenceValues)();return{sessionId:await ie({preventDisplay:o,preventSystem:s,durationSeconds:n,endsAt:t??null,pid:a,windowHandle:i}),prevention:{display:o,system:s,systemOnAC:!1}}}async function fe(){return await oe()}async function de(e){return await se(e)}async function le(){let e=await re();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var w=require("@raycast/api"),T=require("node:child_process"),he=require("node:crypto"),f=require("node:fs/promises"),C=require("node:path"),H=require("node:timers/promises");var pe=require("node:child_process"),me=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ke=`ObjC.import("Foundation");
${me}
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
${me}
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
}`,ze=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function we({pid:e,createdAt:t}){let n=a=>console.error("Cannot watch for the screen saver:",a);try{let a=(0,pe.spawn)("/bin/sh",["-c",ze,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ke,COFFEE_DECISION:Ve}});a.once("error",n),a.unref()}catch(a){n(a)}}var x="caffeinationSession",ye="legacySessionCutoff",qe=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Xe=5e3,Ze=5e3,Qe=50,et=500,tt=40,Se=40,nt=25;function J(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,a=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...a&&{endsAt:n}}}}function W(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function G(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:a}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof a!="boolean"))return{display:t,system:n,systemOnAC:a}}function at(e,t){let n=new Set(e.filter(a=>/^-[dimsu]+$/.test(a)).flatMap(a=>[...a.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function be(e,t,n){return new Promise((a,i)=>{(0,T.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Xe,maxBuffer:8*1024*1024},(o,s,u)=>{o&&!(n&&o.code===1&&!s.trim()&&!u.trim())?i(o):!o&&!s.trim()?i(new Error(u.trim()||"Cannot read the macOS process table")):a(s)})})}async function Ce(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await be([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let a=[];for(let i of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(i);if(!o)throw new Error("Cannot read the macOS process table");a.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return a}async function it(e){return(await be(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function v(e){let t=await Ce(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function Ie(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ve(){return Number(process.hrtime.bigint()/1000000n)}function $e({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return ve()-e}function ge(e){return e.durationSeconds===null?!1:($e(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function ot(e){let t=$e(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function D(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function U(e){return e.code==="ENOENT"}async function N(e){await(0,f.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,C.join)(w.environment.supportPath,"caffeination.lock"),n=await v(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let a=(0,he.randomUUID)(),i=(0,C.join)(w.environment.supportPath,`caffeination-${a}.lock`),o=`owner-${a}.json`,s=!1,u,c=0;await(0,f.mkdir)(i,{mode:448});try{await(0,f.writeFile)((0,C.join)(i,o),JSON.stringify(n),{mode:384});let r=Date.now()+Ze;for(;!s;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(i,t),s=!0}catch(m){if(!["EEXIST","ENOTEMPTY"].includes(m.code??""))throw m;try{let y=await(0,f.readdir)(t);if(y.length===0){await(0,f.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let F=(0,C.join)(t,y[0]),P=JSON.parse(await(0,f.readFile)(F,"utf8"));if(!P||!Number.isSafeInteger(P.pid)||P.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let Q=`${y[0]}:${(await(0,f.stat)(F)).mtimeMs}`;if(c=Q===u?c+1:0,u=Q,c>=tt||!D(P,await v(P.pid))){await(0,f.unlink)(F),await(0,f.rmdir)(t);continue}}catch(y){if(!U(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,H.setTimeout)(Qe)}}let d=(0,C.join)(t,o),p=setInterval(()=>{let m=new Date;(0,f.utimes)(d,m,m).catch(()=>{})},et);try{return await e()}finally{clearInterval(p)}}finally{s?(await(0,f.unlink)((0,C.join)(t,o)).catch(r=>{if(!U(r))throw r}),await(0,f.rmdir)(t).catch(r=>{if(!U(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,f.rm)(i,{recursive:!0,force:!0})}}async function Pe(e){let t=await w.LocalStorage.getItem(x);if(!t)return;let n;try{let a=JSON.parse(t);a.version===1&&Number.isSafeInteger(a.pid)&&a.pid>0&&a.uid===process.getuid?.()&&a.executable===_&&typeof a.createdAt=="string"&&Number.isFinite(a.startedAt)&&(a.monotonicStartMs===void 0||Number.isFinite(a.monotonicStartMs))&&(a.durationSeconds===null||Number.isSafeInteger(a.durationSeconds)&&a.durationSeconds>0)&&(n={...a,reason:J(a.reason),prevention:G(a.prevention)})}catch{}if(n){let a=n.pid,i=e?e.find(({pid:o})=>o===a):await v(a);D(n,i)||(n=void 0)}return n||await w.LocalStorage.removeItem(x),n}async function st(){let e=Number(await w.LocalStorage.getItem(ye));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(ye,String(t)),t}async function rt(e,t,{strict:n=!1}={}){let a=await st(),i=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=a)continue;let u=await it(o.pid).catch(d=>{if(n)throw d;return null});if(u===null)return;let c=qe.exec(u??"");if(!c)continue;let r=c[1]==="t"?s+Number(c[2])*1e3:null;i.push({...o,endsAt:r})}return i.length===1?i[0]:void 0}function K(e,t,n){let a=e?ot(e):0,i=e?.reason;return{sessionId:e?Ie(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+a:null,reason:i?.kind==="for"&&a!==0?{...i,endsAt:new Date(Date.parse(i.endsAt)+a).toISOString()}:i,prevention:e?.prevention,...n&&{legacySession:n}}}async function E(){let e=await Ce(),t=await Pe(e);if(t&&ge(t))return await R(ge),E();let n=await rt(e,t),a=e.filter(({executable:i,pid:o})=>(i===_||i==="caffeinate")&&o!==t?.pid).length;return K(t,a,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function M(e,t=K(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function B(e,t){return{stopped:e,state:e?await M(t):await t()}}async function R(e=()=>!0){let t=await Pe();if(!t||!e(t))return!1;let n=!1;if(D(t,await v(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(a){if(a.code!=="ESRCH")throw a}for(let a=0;a<Se&&D(t,await v(t.pid));a++){if(a===Se-1)throw new Error("Coffee's caffeinate process did not stop");await(0,H.setTimeout)(nt)}}return await w.LocalStorage.removeItem(x),n}function ke(){return N(E)}function xe(){return N(async()=>(await R(),M(E)))}function _e(e){return N(async()=>B(await R(t=>Ie(t)===e&&t.reason?.kind==="schedule"),E))}async function Ee(e,t,n){let a=I(e),i=a===null?void 0:W(t);return N(async()=>{await R();let o=Date.now(),s=e,u=a;i!==void 0&&(u=Math.max(1,Math.ceil((i-o)/1e3)),s=e.map((p,m)=>e[m-1]==="-t"?String(u):p));let c=ve(),r=(0,T.spawn)(_,s,{detached:!0,stdio:"ignore"});await new Promise((p,m)=>{r.once("error",m),r.once("spawn",p)});let d;try{let p=r.pid===void 0?void 0:await v(r.pid);if(!p||p.executable!==_||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...p,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:t,prevention:at(e,u!==null)},await w.LocalStorage.setItem(x,JSON.stringify(d)),r.unref()}catch(p){throw r.kill("SIGTERM"),await w.LocalStorage.removeItem(x),p}return n?.allowScreenSaver&&we(d),M(E,K(d,null))})}var Gt=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],Kt={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Y="caffeinationReason";async function ct(e,t){await l.LocalStorage.setItem(Y,JSON.stringify({sessionId:e,...t}))}async function ut(e){let t=await l.LocalStorage.getItem(Y);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?J(n.reason):void 0,prevention:"prevention"in n?G(n.prevention):void 0}}catch{return{}}}async function A(){if(process.platform!=="win32")return ke();let e=await le();return{...e,...e.isManaged?await ut(e.sessionId):{}}}function ft(e,t=!1){let n=t?"Coffee caffeination stopped (schedule paused)":"Coffee caffeination stopped";return e.externalCount?`${n}; external caffeination remains active`:n}async function Ae(e,t,n,a){let i=n?.split(/\s+/).filter(Boolean)??[],o=I(i),s;if(process.platform==="win32"){let c=await ue(n,o===null?void 0:W(a));await ct(c.sessionId,{reason:a,prevention:c.prevention}),s=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,l.getPreferenceValues)(),{sessionId:d,prevention:p}=await Ee(pt(o!==null,i),a,{allowScreenSaver:c&&r});s={sessionId:d,prevention:p}}let u=q(e);return t&&await(0,l.showHUD)(t),await u,s}async function V(e,t=!1,n){let a=n?.pauseRunningSchedule?await dt():void 0,i;try{process.platform==="win32"?await fe():i=await xe()}catch(s){throw a&&await lt(a),s}i??=await M(A),process.platform!=="win32"&&await l.LocalStorage.removeItem(Y);let o=q(e);return t&&await(0,l.showHUD)(ft(i,!!a)),await o,i}async function dt(){let e=await X();if(!(!e||!$(e)||!e.IsRunning))return await mt("decaffeinate",e),e}async function lt(e){e.IsManuallyDecafed=!1,e.IsRunning=!0,await l.LocalStorage.setItem(e.day,JSON.stringify(e))}async function z(e,t){let n;if(process.platform==="win32"){let a=await A();if(a.sessionId!==t||a.reason?.kind!=="schedule")return{stopped:!1,state:a};let i=await de(t);n=await B(i,A)}else n=await _e(t);return n.stopped&&await q(e),n}async function q(e){let t=[];e.menubar&&t.push(Me("index",{})),e.status&&t.push(Me("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Me(e,t){try{await(0,l.launchCommand)({name:e,type:l.LaunchType.Background,context:t})}catch{}}function pt(e,t){let n=(0,l.getPreferenceValues)(),a=[];n.preventDisplay&&a.push("d"),n.preventDisk&&a.push("m"),n.preventSystem&&a.push("i"),n.preventSleepOnAC&&a.push("s");let i=[];return(e?n.preventDisplay:a.length===0)&&i.push("-u"),a.length>0&&i.push(`-${a.join("")}`),i.push(...t),i}function De(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function X(){let t=De(new Date().getDay()).toLowerCase(),n=await l.LocalStorage.getItem(t);return Z(n)}function Z(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}function Te(e,t){return e===void 0||t===void 0?e===t:e.day===t.day&&e.from===t.from&&e.to===t.to&&e.IsManuallyDecafed===t.IsManuallyDecafed&&e.IsRunning===t.IsRunning}async function mt(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await l.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await l.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function $(e){let n=De(new Date().getDay()).toLowerCase();return e.day===n}var Zt=120*1e3;async function O(e){let t=Z(await S.LocalStorage.getItem(e.day));return Te(t&&{...t,IsRunning:e.IsRunning},e)}async function wt(e){if(!e||Object.keys(e).length===0)return!1;let t=new Date,[n,a]=e.from.split(":").map(Number),[i,o]=e.to.split(":").map(Number),s=t.getHours(),u=t.getMinutes(),c=(s>n||s===n&&u>=a)&&(s<i||s===i&&u<o),r=await A();if(c===!1&&e.IsRunning===!0){let d=r.reason;return r.sessionId&&d?.kind==="schedule"&&d.day===e.day&&(d.from===e.from&&d.to===e.to||await O(e))&&await z({menubar:!0,status:!1},r.sessionId),await O(e)&&(e.IsRunning=!1,await S.LocalStorage.setItem(e.day,JSON.stringify(e))),!1}if(c===!0&&(!e.IsRunning||!r.isManaged)){let d=new Date(t);d.setHours(i,o,0,0);let p=Math.ceil((d.getTime()-t.getTime())/1e3);if(!await O(e))return!1;let{sessionId:m}=await Ae({menubar:!0,status:!0},void 0,`-t ${p}`,{kind:"schedule",day:e.day,from:e.from,to:e.to,endsAt:d.toISOString()});return await O(e)?(e.IsRunning=!0,await S.LocalStorage.setItem(e.day,JSON.stringify(e)),!0):(m&&await z({menubar:!0,status:!0},m),!1)}return c&&r.isManaged}async function Ne(){let e=await X();return e===void 0||e.IsManuallyDecafed?!1:await wt(e)}var yt=async e=>({message:`${L(e.action)} the caffeination schedule for ${L(e.day)}?`,style:e.action==="delete"?g.Action.Style.Destructive:g.Action.Style.Regular});async function Re(e){let t=gt(e.day),n=await g.LocalStorage.getItem(t);if(!n)throw new Error(`No caffeination schedule exists for ${L(t)}`);let a=JSON.parse(n);if(e.action==="delete")return $(a)&&a.IsRunning&&await V({menubar:!0,status:!0}),await g.LocalStorage.removeItem(t),{action:e.action,day:t,success:!0};let i=a.IsRunning;return a.IsManuallyDecafed=e.action==="pause",a.IsRunning=!1,e.action==="pause"&&i&&$(a)&&await V({menubar:!0,status:!0}),await g.LocalStorage.setItem(t,JSON.stringify(a)),e.action==="resume"&&$(a)&&await Ne(),{action:e.action,day:t,paused:a.IsManuallyDecafed,running:e.action==="resume"&&$(a)?(await St(t)).IsRunning:!1,success:!0}}async function St(e){let t=await g.LocalStorage.getItem(e);if(!t)throw new Error(`No caffeination schedule exists for ${L(e)}`);return JSON.parse(t)}function gt(e){let t=e.trim().toLowerCase();if(!["sunday","monday","tuesday","wednesday","thursday","friday","saturday"].includes(t))throw new Error(`Invalid day "${e}". Use a weekday name such as Monday.`);return t}function L(e){return e.charAt(0).toUpperCase()+e.slice(1)}0&&(module.exports={confirmation});
