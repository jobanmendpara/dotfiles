"use strict";var x=Object.defineProperty;var ce=Object.getOwnPropertyDescriptor;var fe=Object.getOwnPropertyNames;var ue=Object.prototype.hasOwnProperty;var de=(e,t)=>{for(var n in t)x(e,n,{get:t[n],enumerable:!0})},le=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of fe(t))!ue.call(e,a)&&a!==n&&x(e,a,{get:()=>t[a],enumerable:!(i=ce(t,a))||i.enumerable});return e};var pe=e=>le(x({},"__esModule",{value:!0}),e);var Ke={};de(Ke,{default:()=>He});module.exports=pe(Ke);var p=require("@raycast/api");var U=require("@raycast/api");var N=require("@raycast/api"),R=require("path"),L=require("fs/promises"),F=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,R.join)(N.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,L.chmod)(n,"755"),new Promise((i,a)=>{let o=(0,F.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),r=[],u=[];o.stdout?.on("data",c=>{r.push(c.toString())}),o.stderr?.on("data",c=>{u.push(c.toString())}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let d=new I("Failed to deserialize result from JSON: "+s.message);d.stdout=r.join("").trim(),d.stderr=u.join("").trim(),a(d)}else{let s=new I(u.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=u.join("").trim(),a(s)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},j=h.start_caffeinate,Ye=h.start_caffeinate_worker,me=h.stop_caffeinate,we=h.stop_caffeinate_if_matches,Ve=h.is_caffeinate_running,ye=h.get_caffeinate_state,Se=h.list_processes;var I=class extends Error{constructor(t){super(t),this.name="RustError"}};function he(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=he(Number(a))}return t}function ge(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(n=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(i=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function J(e,t){let{durationSeconds:n,pid:i,windowHandle:a}=ge(e),{preventDisplay:o,preventSystem:r}=(0,U.getPreferenceValues)();return{sessionId:await j({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:a}),prevention:{display:o,system:r,systemOnAC:!1}}}var m=require("@raycast/api"),$=require("node:child_process"),V=require("node:crypto"),f=require("node:fs/promises"),g=require("node:path"),T=require("node:timers/promises");var G=require("node:child_process"),W=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,be=`ObjC.import("Foundation");
${W}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Ce=`function activeAssertions(byPid) {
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
}`,ve=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Ie=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${W}
${Ce}
${ve}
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
}`,Pe=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function H({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,G.spawn)("/bin/sh",["-c",Pe,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:be,COFFEE_DECISION:Ie}});i.once("error",n),i.unref()}catch(i){n(i)}}var P="caffeinationSession",K="legacySessionCutoff",_e=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",ke=5e3,$e=5e3,Ee=50,xe=500,Ae=40,B=40,Te=25;function z(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function D(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function q(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function De(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function X(e,t,n){return new Promise((i,a)=>{(0,$.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:ke,maxBuffer:8*1024*1024},(o,r,u)=>{o&&!(n&&o.code===1&&!r.trim()&&!u.trim())?a(o):!o&&!r.trim()?a(new Error(u.trim()||"Cannot read the macOS process table")):i(r)})})}async function Z(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await X([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Oe(e){return(await X(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let t=await Z(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function Me(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Q(){return Number(process.hrtime.bigint()/1000000n)}function Y({durationSeconds:e,monotonicStartMs:t,reason:n,startedAt:i}){return e===null?!1:(n?.kind==="until"||n?.kind==="schedule"||t===void 0?Date.now()-i:Q()-t)>=e*1e3}function k(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function A(e){return e.code==="ENOENT"}async function Ne(e){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,g.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,V.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,r=!1,u,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,g.join)(a,o),JSON.stringify(n),{mode:384});let s=Date.now()+$e;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,t),r=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(t);if(y.length===0){await(0,f.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,g.join)(t,y[0]),v=JSON.parse(await(0,f.readFile)(E,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let M=`${y[0]}:${(await(0,f.stat)(E)).mtimeMs}`;if(c=M===u?c+1:0,u=M,c>=Ae||!k(v,await C(v.pid))){await(0,f.unlink)(E),await(0,f.rmdir)(t);continue}}catch(y){if(!A(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,T.setTimeout)(Ee)}}let d=(0,g.join)(t,o),l=setInterval(()=>{let w=new Date;(0,f.utimes)(d,w,w).catch(()=>{})},xe);try{return await e()}finally{clearInterval(l)}}finally{r?(await(0,f.unlink)((0,g.join)(t,o)).catch(s=>{if(!A(s))throw s}),await(0,f.rmdir)(t).catch(s=>{if(!A(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function ee(e){let t=await m.LocalStorage.getItem(P);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:z(i.reason),prevention:q(i.prevention)})}catch{}if(n){let i=n.pid,a=e?e.find(({pid:o})=>o===i):await C(i);k(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem(P),n}async function Re(){let e=Number(await m.LocalStorage.getItem(K));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(K,String(t)),t}async function Le(e,t,{strict:n=!1}={}){let i=await Re(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=i)continue;let u=await Oe(o.pid).catch(d=>{if(n)throw d;return null});if(u===null)return;let c=_e.exec(u??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;a.push({...o,endsAt:s})}return a.length===1?a[0]:void 0}function O(e,t,n){return{sessionId:e?Me(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?.startedAt??null,reason:e?.reason,prevention:e?.prevention,...n&&{legacySession:n}}}async function te(){let e=await Z(),t=await ee(e);if(t&&Y(t))return await ie(Y),te();let n=await Le(e,t),i=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==t?.pid).length;return O(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function ne(e,t=O(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function ie(e=()=>!0){let t=await ee();if(!t||!e(t))return!1;let n=!1;if(k(t,await C(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<B&&k(t,await C(t.pid));i++){if(i===B-1)throw new Error("Coffee's caffeinate process did not stop");await(0,T.setTimeout)(Te)}}return await m.LocalStorage.removeItem(P),n}async function ae(e,t,n){let i=b(e),a=i===null?void 0:D(t);return Ne(async()=>{await ie();let o=Date.now(),r=e,u=i;a!==void 0&&(u=Math.max(1,Math.ceil((a-o)/1e3)),r=e.map((l,w)=>e[w-1]==="-t"?String(u):l));let c=Q(),s=(0,$.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((l,w)=>{s.once("error",w),s.once("spawn",l)});let d;try{let l=s.pid===void 0?void 0:await C(s.pid);if(!l||l.executable!==_||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:t,prevention:De(e,u!==null)},await m.LocalStorage.setItem(P,JSON.stringify(d)),s.unref()}catch(l){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(P),l}return n?.allowScreenSaver&&H(d),ne(te,O(d,null))})}var Fe="caffeinationReason";async function je(e,t){await p.LocalStorage.setItem(Fe,JSON.stringify({sessionId:e,...t}))}async function se(e,t,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],o=b(a),r;if(process.platform==="win32"){let c=await J(n,o===null?void 0:D(i));await je(c.sessionId,{reason:i,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await ae(Je(o!==null,a),i,{allowScreenSaver:c&&s});r={sessionId:d,prevention:l}}let u=Ue(e);return t&&await(0,p.showHUD)(t),await u,r}async function Ue(e){let t=[];e.menubar&&t.push(oe("index",{})),e.status&&t.push(oe("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function oe(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function Je(e,t){let n=(0,p.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(e?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...t),a}function Ge(){return process.platform==="win32"?"PC":"Mac"}function We({display:e,system:t,systemOnAC:n}){let i="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return t?void 0:`it isn't keeping your PC awake ${e?"because Prevent system sleep is off for this session":i}`;if(!(e||t))return n?`it keeps your Mac awake only on AC power ${i}`:`it isn't keeping your Mac awake ${i}`}function re(e,t){let n=t&&We(t);return n?`Coffee is active ${e}, but ${n}`:t?`${Ge()} will stay awake ${e}`:`Coffee is active ${e}`}async function He(){let{prevention:e}=await se({menubar:!0,status:!0},void 0,"");return re("until you manually disable it",e)}
