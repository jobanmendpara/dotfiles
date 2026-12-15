"use strict";var T=Object.defineProperty;var _e=Object.getOwnPropertyDescriptor;var ke=Object.getOwnPropertyNames;var $e=Object.prototype.hasOwnProperty;var Ee=(e,n)=>{for(var t in n)T(e,t,{get:n[t],enumerable:!0})},xe=(e,n,t,i)=>{if(n&&typeof n=="object"||typeof n=="function")for(let a of ke(n))!$e.call(e,a)&&a!==t&&T(e,a,{get:()=>n[a],enumerable:!(i=_e(n,a))||i.enumerable});return e};var Ae=e=>xe(T({},"__esModule",{value:!0}),e);var dn={};Ee(dn,{default:()=>fn});module.exports=Ae(dn);var u=require("@raycast/api");var z=require("@raycast/api");var H=require("@raycast/api"),G=require("path"),W=require("fs/promises"),K=require("child_process");async function S(e,...n){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let t=(0,G.join)(H.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,W.chmod)(t,"755"),new Promise((i,a)=>{let o=(0,K.spawn)(t,[e],{stdio:["pipe","pipe","pipe"]}),s=[],d=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{s.push(c)}),o.stderr?.on("data",c=>{d.push(c)}),o.on("exit",c=>{if(c===0)try{let r=s.join("").trim();r.length!=0?i(JSON.parse(r)):i(null)}catch(r){let l=new I("Failed to deserialize result from JSON: "+r.message);l.stdout=s.join("").trim(),l.stderr=d.join("").trim(),a(l)}else{let r=new I(d.join("").trim()||s.join("").trim()||"Could not get any data");r.stdout=s.join("").trim(),r.stderr=d.join("").trim(),a(r)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(n);o.stdin.write(c),o.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},B=h.start_caffeinate,pn=h.start_caffeinate_worker,Y=h.stop_caffeinate,Te=h.stop_caffeinate_if_matches,mn=h.is_caffeinate_running,V=h.get_caffeinate_state,Me=h.list_processes;var I=class extends Error{constructor(n){super(n),this.name="RustError"}};function De(e,n=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(n+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let n=null;for(let t=0;t<e.length;t++){let i=e[t];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(n!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++t];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");n=De(Number(a))}return n}function Oe(e){let n=b(e?.trim().split(/\s+/).filter(Boolean)??[]),t=null,i=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(t=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(i=parseInt(o[1],10))}return{durationSeconds:n,pid:t,windowHandle:i}}async function q(e,n){let{durationSeconds:t,pid:i,windowHandle:a}=Oe(e),{preventDisplay:o,preventSystem:s}=(0,z.getPreferenceValues)();return{sessionId:await B({preventDisplay:o,preventSystem:s,durationSeconds:t,endsAt:n??null,pid:i,windowHandle:a}),prevention:{display:o,system:s,systemOnAC:!1}}}async function X(){return await Y()}async function Z(){let e=await V();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}function Q(e,n){return e?.IsRunning?n?{allowed:!0,pauseRunningSchedule:!0}:{allowed:!1}:{allowed:!0,pauseRunningSchedule:!1}}var m=require("@raycast/api"),$=require("node:child_process"),se=require("node:crypto"),f=require("node:fs/promises"),g=require("node:path"),D=require("node:timers/promises");var ee=require("node:child_process"),ne=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Re=`ObjC.import("Foundation");
${ne}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Ne=`function activeAssertions(byPid) {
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
}`,Le=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Fe=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${ne}
${Ne}
${Le}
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
}`,je=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function te({pid:e,createdAt:n}){let t=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,ee.spawn)("/bin/sh",["-c",je,"coffee-screen-saver",String(e),n],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Re,COFFEE_DECISION:Fe}});i.once("error",t),i.unref()}catch(i){t(i)}}var P="caffeinationSession",ie="legacySessionCutoff",Ue=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Je=5e3,He=5e3,Ge=50,We=500,Ke=40,ae=40,Be=25;function O(e){if(!e||typeof e!="object"||Array.isArray(e))return;let n=e;if(n.kind==="while"&&typeof n.appName=="string")return{kind:"while",appName:n.appName};if(n.kind==="for"&&typeof n.endsAt=="string"&&Number.isFinite(Date.parse(n.endsAt)))return{kind:"for",endsAt:n.endsAt};if(n.kind==="until"&&typeof n.until=="string"&&Number.isFinite(Date.parse(n.until)))return{kind:"until",until:n.until};if(n.kind==="schedule"&&typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"){let t=n.endsAt,i=typeof t=="string"&&Number.isFinite(Date.parse(t));return{kind:"schedule",day:n.day,from:n.from,to:n.to,...i&&{endsAt:t}}}}function R(e){let n=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,t=n===void 0?NaN:Date.parse(n);return Number.isFinite(t)?t:void 0}function N(e){if(!e||typeof e!="object")return;let{display:n,system:t,systemOnAC:i}=e;if(!(typeof n!="boolean"||typeof t!="boolean"||typeof i!="boolean"))return{display:n,system:t,systemOnAC:i}}function Ye(e,n){let t=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return t.size===0&&t.add("i"),{display:t.has("d")||n&&t.has("u"),system:t.has("i"),systemOnAC:t.has("s")}}function re(e,n,t){return new Promise((i,a)=>{(0,$.execFile)("/bin/ps",e,{encoding:"utf8",env:n,timeout:Je,maxBuffer:8*1024*1024},(o,s,d)=>{o&&!(t&&o.code===1&&!s.trim()&&!d.trim())?a(o):!o&&!s.trim()?a(new Error(d.trim()||"Cannot read the macOS process table")):i(s)})})}async function ce(e){let n=e===void 0?["-axww"]:["-ww","-p",String(e)],t=await re([...n,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!t.trim())return[];let i=[];for(let a of t.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Ve(e){return(await re(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let n=await ce(e);if(n.some(t=>t.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return n[0]}function ze(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ue(){return Number(process.hrtime.bigint()/1000000n)}function fe({monotonicStartMs:e,reason:n}){if(!(n?.kind==="until"||n?.kind==="schedule"||e===void 0))return ue()-e}function oe(e){return e.durationSeconds===null?!1:(fe(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function qe(e){let n=fe(e);return n===void 0?0:Math.round((Date.now()-e.startedAt-n)/1e3)*1e3}function k(e,n){return!!(n&&e.pid===n.pid&&e.uid===n.uid&&e.createdAt===n.createdAt&&e.executable===n.executable)}function M(e){return e.code==="ENOENT"}async function L(e){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let n=(0,g.join)(m.environment.supportPath,"caffeination.lock"),t=await C(process.pid);if(!t)throw new Error("Cannot identify the Coffee command process");let i=(0,se.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,s=!1,d,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,g.join)(a,o),JSON.stringify(t),{mode:384});let r=Date.now()+He;for(;!s;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,n),s=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(n);if(y.length===0){await(0,f.rmdir)(n);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let A=(0,g.join)(n,y[0]),v=JSON.parse(await(0,f.readFile)(A,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let J=`${y[0]}:${(await(0,f.stat)(A)).mtimeMs}`;if(c=J===d?c+1:0,d=J,c>=Ke||!k(v,await C(v.pid))){await(0,f.unlink)(A),await(0,f.rmdir)(n);continue}}catch(y){if(!M(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,D.setTimeout)(Ge)}}let l=(0,g.join)(n,o),p=setInterval(()=>{let w=new Date;(0,f.utimes)(l,w,w).catch(()=>{})},We);try{return await e()}finally{clearInterval(p)}}finally{s?(await(0,f.unlink)((0,g.join)(n,o)).catch(r=>{if(!M(r))throw r}),await(0,f.rmdir)(n).catch(r=>{if(!M(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function de(e){let n=await m.LocalStorage.getItem(P);if(!n)return;let t;try{let i=JSON.parse(n);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(t={...i,reason:O(i.reason),prevention:N(i.prevention)})}catch{}if(t){let i=t.pid,a=e?e.find(({pid:o})=>o===i):await C(i);k(t,a)||(t=void 0)}return t||await m.LocalStorage.removeItem(P),t}async function Xe(){let e=Number(await m.LocalStorage.getItem(ie));if(Number.isFinite(e)&&e>0)return e;let n=Date.now();return await m.LocalStorage.setItem(ie,String(n)),n}async function Ze(e,n,{strict:t=!1}={}){let i=await Xe(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===n?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=i)continue;let d=await Ve(o.pid).catch(l=>{if(t)throw l;return null});if(d===null)return;let c=Ue.exec(d??"");if(!c)continue;let r=c[1]==="t"?s+Number(c[2])*1e3:null;a.push({...o,endsAt:r})}return a.length===1?a[0]:void 0}function F(e,n,t){let i=e?qe(e):0,a=e?.reason;return{sessionId:e?ze(e):null,isRunning:!!e||!!n,isManaged:!!e,externalCount:n,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:a?.kind==="for"&&i!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+i).toISOString()}:a,prevention:e?.prevention,...t&&{legacySession:t}}}async function E(){let e=await ce(),n=await de(e);if(n&&oe(n))return await j(oe),E();let t=await Ze(e,n),i=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==n?.pid).length;return F(n,i,t&&{pid:t.pid,createdAt:t.createdAt,endsAt:t.endsAt})}async function x(e,n=F(void 0,null)){try{return await e()}catch(t){return console.error("Cannot read Coffee's state:",t),n}}async function j(e=()=>!0){let n=await de();if(!n||!e(n))return!1;let t=!1;if(k(n,await C(n.pid))){if(!e(n))return!1;try{process.kill(n.pid,"SIGTERM"),t=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<ae&&k(n,await C(n.pid));i++){if(i===ae-1)throw new Error("Coffee's caffeinate process did not stop");await(0,D.setTimeout)(Be)}}return await m.LocalStorage.removeItem(P),t}function le(){return L(E)}function pe(){return L(async()=>(await j(),x(E)))}async function me(e,n,t){let i=b(e),a=i===null?void 0:R(n);return L(async()=>{await j();let o=Date.now(),s=e,d=i;a!==void 0&&(d=Math.max(1,Math.ceil((a-o)/1e3)),s=e.map((p,w)=>e[w-1]==="-t"?String(d):p));let c=ue(),r=(0,$.spawn)(_,s,{detached:!0,stdio:"ignore"});await new Promise((p,w)=>{r.once("error",w),r.once("spawn",p)});let l;try{let p=r.pid===void 0?void 0:await C(r.pid);if(!p||p.executable!==_||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...p,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:d,reason:n,prevention:Ye(e,d!==null)},await m.LocalStorage.setItem(P,JSON.stringify(l)),r.unref()}catch(p){throw r.kill("SIGTERM"),await m.LocalStorage.removeItem(P),p}return t?.allowScreenSaver&&te(l),x(E,F(l,null))})}var Fn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],jn={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},U="caffeinationReason";async function Qe(e,n){await u.LocalStorage.setItem(U,JSON.stringify({sessionId:e,...n}))}async function en(e){let n=await u.LocalStorage.getItem(U);if(!n||!e)return{};try{let t=JSON.parse(n);return!t||typeof t!="object"||!("sessionId"in t)||t.sessionId!==e?{}:{reason:"reason"in t?O(t.reason):void 0,prevention:"prevention"in t?N(t.prevention):void 0}}catch{return{}}}async function ye(){if(process.platform!=="win32")return le();let e=await Z();return{...e,...e.isManaged?await en(e.sessionId):{}}}async function nn(e,n){try{await(0,u.showToast)(e);return}catch(t){console.error(t)}try{await(0,u.showHUD)(n??(e.message?`${e.title}: ${e.message}`:e.title))}catch(t){console.error(t)}}async function Se(){let e=Q(await Pe(),(0,u.getPreferenceValues)().decaffeinatePausesSchedules);return e.allowed||await nn({style:u.Toast.Style.Failure,title:"Caffeination schedule running",message:"Pause to decaffeinate",primaryAction:{title:"Open Schedules",onAction:()=>(0,u.launchCommand)({name:"addSchedule",type:u.LaunchType.UserInitiated})}},"Caffeination schedule running: pause it in Schedule Caffeination to decaffeinate"),e}function tn(e,n=!1){let t=n?"Coffee caffeination stopped (schedule paused)":"Coffee caffeination stopped";return e.externalCount?`${t}; external caffeination remains active`:t}async function he(e,n,t,i){let a=t?.split(/\s+/).filter(Boolean)??[],o=b(a),s;if(process.platform==="win32"){let c=await q(t,o===null?void 0:R(i));await Qe(c.sessionId,{reason:i,prevention:c.prevention}),s=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,u.getPreferenceValues)(),{sessionId:l,prevention:p}=await me(sn(o!==null,a),i,{allowScreenSaver:c&&r});s={sessionId:l,prevention:p}}let d=be(e);return n&&await(0,u.showHUD)(n),await d,s}async function ge(e,n=!1,t){let i=t?.pauseRunningSchedule?await an():void 0,a;try{process.platform==="win32"?await X():a=await pe()}catch(s){throw i&&await on(i),s}a??=await x(ye),process.platform!=="win32"&&await u.LocalStorage.removeItem(U);let o=be(e);return n&&await(0,u.showHUD)(tn(a,!!i)),await o,a}async function an(){let e=await Pe();if(!(!e||!un(e)||!e.IsRunning))return await cn("decaffeinate",e),e}async function on(e){e.IsManuallyDecafed=!1,e.IsRunning=!0,await u.LocalStorage.setItem(e.day,JSON.stringify(e))}async function be(e){let n=[];e.menubar&&n.push(we("index",{})),e.status&&n.push(we("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(n)}async function we(e,n){try{await(0,u.launchCommand)({name:e,type:u.LaunchType.Background,context:n})}catch{}}function sn(e,n){let t=(0,u.getPreferenceValues)(),i=[];t.preventDisplay&&i.push("d"),t.preventDisk&&i.push("m"),t.preventSystem&&i.push("i"),t.preventSleepOnAC&&i.push("s");let a=[];return(e?t.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...n),a}function Ce(){return process.platform==="win32"?"PC":"Mac"}async function ve(){return(await ye()).isManaged}function Ie(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function Pe(){let n=Ie(new Date().getDay()).toLowerCase(),t=await u.LocalStorage.getItem(n);return rn(t)}function rn(e){if(typeof e=="string")try{let n=JSON.parse(e);if(!n||typeof n!="object"||Array.isArray(n))return;let t=n;if(typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"&&typeof t.IsManuallyDecafed=="boolean"&&typeof t.IsRunning=="boolean")return{day:t.day,from:t.from,to:t.to,IsManuallyDecafed:t.IsManuallyDecafed,IsRunning:t.IsRunning}}catch{}}async function cn(e,n){switch(e){case"caffeinate":{n.IsManuallyDecafed=!1,n.IsRunning=!1,await u.LocalStorage.setItem(n.day,JSON.stringify(n));break}case"decaffeinate":{n.IsManuallyDecafed=!0,n.IsRunning=!1,await u.LocalStorage.setItem(n.day,JSON.stringify(n));break}default:break}}function un(e){let t=Ie(new Date().getDay()).toLowerCase();return e.day===t}var fn=async()=>{if(await ve()){let n=await Se();if(!n.allowed)return;await ge({menubar:!0,status:!0},!0,{pauseRunningSchedule:n.pauseRunningSchedule})}else await he({menubar:!0,status:!0},`Your ${Ce()} is now caffeinated`)};
