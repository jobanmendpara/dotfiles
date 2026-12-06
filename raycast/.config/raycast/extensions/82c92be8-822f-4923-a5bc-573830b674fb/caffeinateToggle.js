"use strict";var T=Object.defineProperty;var Pe=Object.getOwnPropertyDescriptor;var _e=Object.getOwnPropertyNames;var $e=Object.prototype.hasOwnProperty;var ke=(e,t)=>{for(var n in t)T(e,n,{get:t[n],enumerable:!0})},Ee=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of _e(t))!$e.call(e,a)&&a!==n&&T(e,a,{get:()=>t[a],enumerable:!(i=Pe(t,a))||i.enumerable});return e};var xe=e=>Ee(T({},"__esModule",{value:!0}),e);var ct={};ke(ct,{default:()=>rt});module.exports=xe(ct);var u=require("@raycast/api");var z=require("@raycast/api");var G=require("@raycast/api"),W=require("path"),H=require("fs/promises"),K=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,W.join)(G.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,H.chmod)(n,"755"),new Promise((i,a)=>{let s=(0,K.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),o=[],d=[];s.stdout?.on("data",c=>{o.push(c.toString())}),s.stderr?.on("data",c=>{d.push(c.toString())}),s.on("exit",c=>{if(c===0)try{let r=o.join("").trim();r.length!=0?i(JSON.parse(r)):i(null)}catch(r){let l=new I("Failed to deserialize result from JSON: "+r.message);l.stdout=o.join("").trim(),l.stderr=d.join("").trim(),a(l)}else{let r=new I(d.join("").trim()||o.join("").trim()||"Could not get any data");r.stdout=o.join("").trim(),r.stderr=d.join("").trim(),a(r)}}),s.on("error",c=>{a(c)});try{let c=JSON.stringify(t);s.stdin.write(c),s.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},B=h.start_caffeinate,ft=h.start_caffeinate_worker,Y=h.stop_caffeinate,Ae=h.stop_caffeinate_if_matches,dt=h.is_caffeinate_running,V=h.get_caffeinate_state,Te=h.list_processes;var I=class extends Error{constructor(t){super(t),this.name="RustError"}};function De(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=De(Number(a))}return t}function Oe(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(n=parseInt(a[1],10));let s=/-wh\s+(\d+)/.exec(e);s&&(i=parseInt(s[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function q(e,t){let{durationSeconds:n,pid:i,windowHandle:a}=Oe(e),{preventDisplay:s,preventSystem:o}=(0,z.getPreferenceValues)();return{sessionId:await B({preventDisplay:s,preventSystem:o,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:a}),prevention:{display:s,system:o,systemOnAC:!1}}}async function X(){return await Y()}async function Z(){let e=await V();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}function Q(e,t){return e?.IsRunning?t?{allowed:!0,pauseRunningSchedule:!0}:{allowed:!1}:{allowed:!0,pauseRunningSchedule:!1}}var m=require("@raycast/api"),k=require("node:child_process"),oe=require("node:crypto"),f=require("node:fs/promises"),g=require("node:path"),O=require("node:timers/promises");var ee=require("node:child_process"),te=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Re=`ObjC.import("Foundation");
${te}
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
}`,Me=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Le=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${te}
${Ne}
${Me}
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
}`,Fe=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function ne({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,ee.spawn)("/bin/sh",["-c",Fe,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Re,COFFEE_DECISION:Le}});i.once("error",n),i.unref()}catch(i){n(i)}}var P="caffeinationSession",ie="legacySessionCutoff",je=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Ue=5e3,Je=5e3,Ge=50,We=500,He=40,ae=40,Ke=25;function R(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function N(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function M(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function Be(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function re(e,t,n){return new Promise((i,a)=>{(0,k.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ue,maxBuffer:8*1024*1024},(s,o,d)=>{s&&!(n&&s.code===1&&!o.trim()&&!d.trim())?a(s):!s&&!o.trim()?a(new Error(d.trim()||"Cannot read the macOS process table")):i(o)})})}async function ce(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await re([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let s=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!s)throw new Error("Cannot read the macOS process table");i.push({pid:Number(s[1]),uid:Number(s[2]),createdAt:s[3].replace(/\s+/g," "),executable:s[4]})}return i}async function Ye(e){return(await re(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let t=await ce(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function Ve(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ue(){return Number(process.hrtime.bigint()/1000000n)}function se({durationSeconds:e,monotonicStartMs:t,reason:n,startedAt:i}){return e===null?!1:(n?.kind==="until"||n?.kind==="schedule"||t===void 0?Date.now()-i:ue()-t)>=e*1e3}function $(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function D(e){return e.code==="ENOENT"}async function L(e){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,g.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,oe.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${i}.lock`),s=`owner-${i}.json`,o=!1,d,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,g.join)(a,s),JSON.stringify(n),{mode:384});let r=Date.now()+Je;for(;!o;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,t),o=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(t);if(y.length===0){await(0,f.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let A=(0,g.join)(t,y[0]),v=JSON.parse(await(0,f.readFile)(A,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let J=`${y[0]}:${(await(0,f.stat)(A)).mtimeMs}`;if(c=J===d?c+1:0,d=J,c>=He||!$(v,await C(v.pid))){await(0,f.unlink)(A),await(0,f.rmdir)(t);continue}}catch(y){if(!D(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,O.setTimeout)(Ge)}}let l=(0,g.join)(t,s),p=setInterval(()=>{let w=new Date;(0,f.utimes)(l,w,w).catch(()=>{})},We);try{return await e()}finally{clearInterval(p)}}finally{o?(await(0,f.unlink)((0,g.join)(t,s)).catch(r=>{if(!D(r))throw r}),await(0,f.rmdir)(t).catch(r=>{if(!D(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function fe(e){let t=await m.LocalStorage.getItem(P);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:R(i.reason),prevention:M(i.prevention)})}catch{}if(n){let i=n.pid,a=e?e.find(({pid:s})=>s===i):await C(i);$(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem(P),n}async function ze(){let e=Number(await m.LocalStorage.getItem(ie));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(ie,String(t)),t}async function qe(e,t,{strict:n=!1}={}){let i=await ze(),a=[];for(let s of e){if(s.executable!==_||s.uid!==process.getuid?.()||s.pid===t?.pid)continue;let o=Date.parse(`${s.createdAt} UTC`);if(!Number.isFinite(o)||o>=i)continue;let d=await Ye(s.pid).catch(l=>{if(n)throw l;return null});if(d===null)return;let c=je.exec(d??"");if(!c)continue;let r=c[1]==="t"?o+Number(c[2])*1e3:null;a.push({...s,endsAt:r})}return a.length===1?a[0]:void 0}function F(e,t,n){return{sessionId:e?Ve(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?.startedAt??null,reason:e?.reason,prevention:e?.prevention,...n&&{legacySession:n}}}async function E(){let e=await ce(),t=await fe(e);if(t&&se(t))return await j(se),E();let n=await qe(e,t),i=e.filter(({executable:a,pid:s})=>(a===_||a==="caffeinate")&&s!==t?.pid).length;return F(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function x(e,t=F(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function j(e=()=>!0){let t=await fe();if(!t||!e(t))return!1;let n=!1;if($(t,await C(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<ae&&$(t,await C(t.pid));i++){if(i===ae-1)throw new Error("Coffee's caffeinate process did not stop");await(0,O.setTimeout)(Ke)}}return await m.LocalStorage.removeItem(P),n}function de(){return L(E)}function le(){return L(async()=>(await j(),x(E)))}async function pe(e,t,n){let i=b(e),a=i===null?void 0:N(t);return L(async()=>{await j();let s=Date.now(),o=e,d=i;a!==void 0&&(d=Math.max(1,Math.ceil((a-s)/1e3)),o=e.map((p,w)=>e[w-1]==="-t"?String(d):p));let c=ue(),r=(0,k.spawn)(_,o,{detached:!0,stdio:"ignore"});await new Promise((p,w)=>{r.once("error",w),r.once("spawn",p)});let l;try{let p=r.pid===void 0?void 0:await C(r.pid);if(!p||p.executable!==_||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...p,version:1,startedAt:s,monotonicStartMs:c,durationSeconds:d,reason:t,prevention:Be(e,d!==null)},await m.LocalStorage.setItem(P,JSON.stringify(l)),r.unref()}catch(p){throw r.kill("SIGTERM"),await m.LocalStorage.removeItem(P),p}return n?.allowScreenSaver&&ne(l),x(E,F(l,null))})}var U="caffeinationReason";async function Xe(e,t){await u.LocalStorage.setItem(U,JSON.stringify({sessionId:e,...t}))}async function Ze(e){let t=await u.LocalStorage.getItem(U);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?R(n.reason):void 0,prevention:"prevention"in n?M(n.prevention):void 0}}catch{return{}}}async function we(){if(process.platform!=="win32")return de();let e=await Z();return{...e,...e.isManaged?await Ze(e.sessionId):{}}}async function Qe(e,t){try{await(0,u.showToast)(e);return}catch(n){console.error(n)}try{await(0,u.showHUD)(t??(e.message?`${e.title}: ${e.message}`:e.title))}catch(n){console.error(n)}}async function ye(){let e=Q(await Ie(),(0,u.getPreferenceValues)().decaffeinatePausesSchedules);return e.allowed||await Qe({style:u.Toast.Style.Failure,title:"Caffeination schedule running",message:"Pause to decaffeinate",primaryAction:{title:"Open Schedules",onAction:()=>(0,u.launchCommand)({name:"addSchedule",type:u.LaunchType.UserInitiated})}},"Caffeination schedule running: pause it in Schedule Caffeination to decaffeinate"),e}function et(e,t=!1){let n=t?"Coffee caffeination stopped (schedule paused)":"Coffee caffeination stopped";return e.externalCount?`${n}; external caffeination remains active`:n}async function Se(e,t,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],s=b(a),o;if(process.platform==="win32"){let c=await q(n,s===null?void 0:N(i));await Xe(c.sessionId,{reason:i,prevention:c.prevention}),o=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,u.getPreferenceValues)(),{sessionId:l,prevention:p}=await pe(it(s!==null,a),i,{allowScreenSaver:c&&r});o={sessionId:l,prevention:p}}let d=ge(e);return t&&await(0,u.showHUD)(t),await d,o}async function he(e,t=!1,n){let i=n?.pauseRunningSchedule?await tt():void 0,a;try{process.platform==="win32"?await X():a=await le()}catch(o){throw i&&await nt(i),o}a??=await x(we),process.platform!=="win32"&&await u.LocalStorage.removeItem(U);let s=ge(e);return t&&await(0,u.showHUD)(et(a,!!i)),await s,a}async function tt(){let e=await Ie();if(!(!e||!ot(e)||!e.IsRunning))return await st("decaffeinate",e),e}async function nt(e){e.IsManuallyDecafed=!1,e.IsRunning=!0,await u.LocalStorage.setItem(e.day,JSON.stringify(e))}async function ge(e){let t=[];e.menubar&&t.push(me("index",{})),e.status&&t.push(me("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function me(e,t){try{await(0,u.launchCommand)({name:e,type:u.LaunchType.Background,context:t})}catch{}}function it(e,t){let n=(0,u.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(e?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...t),a}function be(){return process.platform==="win32"?"PC":"Mac"}async function Ce(){return(await we()).isManaged}function ve(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function Ie(){let t=ve(new Date().getDay()).toLowerCase(),n=await u.LocalStorage.getItem(t);return at(n)}function at(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function st(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await u.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await u.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function ot(e){let n=ve(new Date().getDay()).toLowerCase();return e.day===n}var rt=async()=>{if(await Ce()){let t=await ye();if(!t.allowed)return;await he({menubar:!0,status:!0},!0,{pauseRunningSchedule:t.pauseRunningSchedule})}else await Se({menubar:!0,status:!0},`Your ${be()} is now caffeinated`)};
