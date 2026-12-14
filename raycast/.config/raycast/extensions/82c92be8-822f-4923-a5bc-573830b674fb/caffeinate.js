"use strict";var x=Object.defineProperty;var de=Object.getOwnPropertyDescriptor;var le=Object.getOwnPropertyNames;var pe=Object.prototype.hasOwnProperty;var me=(e,t)=>{for(var n in t)x(e,n,{get:t[n],enumerable:!0})},we=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of le(t))!pe.call(e,a)&&a!==n&&x(e,a,{get:()=>t[a],enumerable:!(i=de(t,a))||i.enumerable});return e};var ye=e=>we(x({},"__esModule",{value:!0}),e);var ze={};me(ze,{default:()=>Ve});module.exports=ye(ze);var d=require("@raycast/api");var U=require("@raycast/api");var N=require("@raycast/api"),R=require("path"),L=require("fs/promises"),F=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,R.join)(N.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,L.chmod)(n,"755"),new Promise((i,a)=>{let o=(0,F.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),r=[],f=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{r.push(c)}),o.stderr?.on("data",c=>{f.push(c)}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let l=new I("Failed to deserialize result from JSON: "+s.message);l.stdout=r.join("").trim(),l.stderr=f.join("").trim(),a(l)}else{let s=new I(f.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=f.join("").trim(),a(s)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},j=h.start_caffeinate,Xe=h.start_caffeinate_worker,Se=h.stop_caffeinate,he=h.stop_caffeinate_if_matches,Ze=h.is_caffeinate_running,ge=h.get_caffeinate_state,be=h.list_processes;var I=class extends Error{constructor(t){super(t),this.name="RustError"}};function Ce(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=Ce(Number(a))}return t}function ve(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(n=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(i=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function J(e,t){let{durationSeconds:n,pid:i,windowHandle:a}=ve(e),{preventDisplay:o,preventSystem:r}=(0,U.getPreferenceValues)();return{sessionId:await j({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:a}),prevention:{display:o,system:r,systemOnAC:!1}}}var m=require("@raycast/api"),$=require("node:child_process"),V=require("node:crypto"),u=require("node:fs/promises"),g=require("node:path"),T=require("node:timers/promises");var H=require("node:child_process"),G=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ie=`ObjC.import("Foundation");
${G}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Pe=`function activeAssertions(byPid) {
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
}`,_e=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,ke=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${G}
${Pe}
${_e}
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
}`,$e=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function W({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,H.spawn)("/bin/sh",["-c",$e,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ie,COFFEE_DECISION:ke}});i.once("error",n),i.unref()}catch(i){n(i)}}var P="caffeinationSession",K="legacySessionCutoff",Ee=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",xe=5e3,Ae=5e3,Te=50,Me=500,De=40,B=40,Oe=25;function z(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function M(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function q(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function Ne(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function X(e,t,n){return new Promise((i,a)=>{(0,$.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:xe,maxBuffer:8*1024*1024},(o,r,f)=>{o&&!(n&&o.code===1&&!r.trim()&&!f.trim())?a(o):!o&&!r.trim()?a(new Error(f.trim()||"Cannot read the macOS process table")):i(r)})})}async function Z(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await X([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Re(e){return(await X(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let t=await Z(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function Le(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Q(){return Number(process.hrtime.bigint()/1000000n)}function ee({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return Q()-e}function Y(e){return e.durationSeconds===null?!1:(ee(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function Fe(e){let t=ee(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function k(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function A(e){return e.code==="ENOENT"}async function je(e){await(0,u.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,g.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,V.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,r=!1,f,c=0;await(0,u.mkdir)(a,{mode:448});try{await(0,u.writeFile)((0,g.join)(a,o),JSON.stringify(n),{mode:384});let s=Date.now()+Ae;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(a,t),r=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,u.readdir)(t);if(y.length===0){await(0,u.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,g.join)(t,y[0]),v=JSON.parse(await(0,u.readFile)(E,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let O=`${y[0]}:${(await(0,u.stat)(E)).mtimeMs}`;if(c=O===f?c+1:0,f=O,c>=De||!k(v,await C(v.pid))){await(0,u.unlink)(E),await(0,u.rmdir)(t);continue}}catch(y){if(!A(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,T.setTimeout)(Te)}}let l=(0,g.join)(t,o),p=setInterval(()=>{let w=new Date;(0,u.utimes)(l,w,w).catch(()=>{})},Me);try{return await e()}finally{clearInterval(p)}}finally{r?(await(0,u.unlink)((0,g.join)(t,o)).catch(s=>{if(!A(s))throw s}),await(0,u.rmdir)(t).catch(s=>{if(!A(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,u.rm)(a,{recursive:!0,force:!0})}}async function te(e){let t=await m.LocalStorage.getItem(P);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:z(i.reason),prevention:q(i.prevention)})}catch{}if(n){let i=n.pid,a=e?e.find(({pid:o})=>o===i):await C(i);k(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem(P),n}async function Ue(){let e=Number(await m.LocalStorage.getItem(K));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(K,String(t)),t}async function Je(e,t,{strict:n=!1}={}){let i=await Ue(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=i)continue;let f=await Re(o.pid).catch(l=>{if(n)throw l;return null});if(f===null)return;let c=Ee.exec(f??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;a.push({...o,endsAt:s})}return a.length===1?a[0]:void 0}function D(e,t,n){let i=e?Fe(e):0,a=e?.reason;return{sessionId:e?Le(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:a?.kind==="for"&&i!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+i).toISOString()}:a,prevention:e?.prevention,...n&&{legacySession:n}}}async function ne(){let e=await Z(),t=await te(e);if(t&&Y(t))return await ae(Y),ne();let n=await Je(e,t),i=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==t?.pid).length;return D(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function ie(e,t=D(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function ae(e=()=>!0){let t=await te();if(!t||!e(t))return!1;let n=!1;if(k(t,await C(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<B&&k(t,await C(t.pid));i++){if(i===B-1)throw new Error("Coffee's caffeinate process did not stop");await(0,T.setTimeout)(Oe)}}return await m.LocalStorage.removeItem(P),n}async function oe(e,t,n){let i=b(e),a=i===null?void 0:M(t);return je(async()=>{await ae();let o=Date.now(),r=e,f=i;a!==void 0&&(f=Math.max(1,Math.ceil((a-o)/1e3)),r=e.map((p,w)=>e[w-1]==="-t"?String(f):p));let c=Q(),s=(0,$.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((p,w)=>{s.once("error",w),s.once("spawn",p)});let l;try{let p=s.pid===void 0?void 0:await C(s.pid);if(!p||p.executable!==_||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...p,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:f,reason:t,prevention:Ne(e,f!==null)},await m.LocalStorage.setItem(P,JSON.stringify(l)),s.unref()}catch(p){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(P),p}return n?.allowScreenSaver&&W(l),ie(ne,D(l,null))})}var $t=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],Et={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},He="caffeinationReason";async function Ge(e,t){await d.LocalStorage.setItem(He,JSON.stringify({sessionId:e,...t}))}async function re(e,t,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],o=b(a),r;if(process.platform==="win32"){let c=await J(n,o===null?void 0:M(i));await Ge(c.sessionId,{reason:i,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,d.getPreferenceValues)(),{sessionId:l,prevention:p}=await oe(Ke(o!==null,a),i,{allowScreenSaver:c&&s});r={sessionId:l,prevention:p}}let f=We(e);return t&&await(0,d.showHUD)(t),await f,r}async function We(e){let t=[];e.menubar&&t.push(se("index",{})),e.status&&t.push(se("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function se(e,t){try{await(0,d.launchCommand)({name:e,type:d.LaunchType.Background,context:t})}catch{}}function Ke(e,t){let n=(0,d.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(e?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...t),a}function ce(){return process.platform==="win32"?"PC":"Mac"}function Be(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function ue(){let t=Be(new Date().getDay()).toLowerCase(),n=await d.LocalStorage.getItem(t);return Ye(n)}function Ye(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function fe(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await d.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await d.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}var Ve=async()=>{let e=await ue();e?.IsRunning&&await fe("decaffeinate",e),await re({menubar:!0,status:!0},`Your ${ce()} is now caffeinated`)};
