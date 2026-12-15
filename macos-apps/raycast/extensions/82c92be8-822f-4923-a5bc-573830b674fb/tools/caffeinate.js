"use strict";var x=Object.defineProperty;var ue=Object.getOwnPropertyDescriptor;var fe=Object.getOwnPropertyNames;var de=Object.prototype.hasOwnProperty;var le=(e,n)=>{for(var i in n)x(e,i,{get:n[i],enumerable:!0})},pe=(e,n,i,t)=>{if(n&&typeof n=="object"||typeof n=="function")for(let a of fe(n))!de.call(e,a)&&a!==i&&x(e,a,{get:()=>n[a],enumerable:!(t=ue(n,a))||t.enumerable});return e};var me=e=>pe(x({},"__esModule",{value:!0}),e);var Ye={};le(Ye,{default:()=>Be});module.exports=me(Ye);var p=require("@raycast/api");var U=require("@raycast/api");var N=require("@raycast/api"),R=require("path"),L=require("fs/promises"),F=require("child_process");async function S(e,...n){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let i=(0,R.join)(N.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,L.chmod)(i,"755"),new Promise((t,a)=>{let o=(0,F.spawn)(i,[e],{stdio:["pipe","pipe","pipe"]}),r=[],f=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{r.push(c)}),o.stderr?.on("data",c=>{f.push(c)}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?t(JSON.parse(s)):t(null)}catch(s){let d=new I("Failed to deserialize result from JSON: "+s.message);d.stdout=r.join("").trim(),d.stderr=f.join("").trim(),a(d)}else{let s=new I(f.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=f.join("").trim(),a(s)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(n);o.stdin.write(c),o.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},j=h.start_caffeinate,ze=h.start_caffeinate_worker,we=h.stop_caffeinate,ye=h.stop_caffeinate_if_matches,qe=h.is_caffeinate_running,Se=h.get_caffeinate_state,he=h.list_processes;var I=class extends Error{constructor(n){super(n),this.name="RustError"}};function ge(e,n=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(n+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let n=null;for(let i=0;i<e.length;i++){let t=e[i];if(!t.startsWith("-")||!t.includes("t"))continue;if(t!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(n!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++i];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");n=ge(Number(a))}return n}function be(e){let n=b(e?.trim().split(/\s+/).filter(Boolean)??[]),i=null,t=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(i=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(t=parseInt(o[1],10))}return{durationSeconds:n,pid:i,windowHandle:t}}async function J(e,n){let{durationSeconds:i,pid:t,windowHandle:a}=be(e),{preventDisplay:o,preventSystem:r}=(0,U.getPreferenceValues)();return{sessionId:await j({preventDisplay:o,preventSystem:r,durationSeconds:i,endsAt:n??null,pid:t,windowHandle:a}),prevention:{display:o,system:r,systemOnAC:!1}}}var m=require("@raycast/api"),$=require("node:child_process"),V=require("node:crypto"),u=require("node:fs/promises"),g=require("node:path"),T=require("node:timers/promises");var H=require("node:child_process"),G=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ce=`ObjC.import("Foundation");
${G}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,ve=`function activeAssertions(byPid) {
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
}`,Ie=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Pe=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${G}
${ve}
${Ie}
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
}`,_e=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function W({pid:e,createdAt:n}){let i=t=>console.error("Cannot watch for the screen saver:",t);try{let t=(0,H.spawn)("/bin/sh",["-c",_e,"coffee-screen-saver",String(e),n],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ce,COFFEE_DECISION:Pe}});t.once("error",i),t.unref()}catch(t){i(t)}}var P="caffeinationSession",K="legacySessionCutoff",ke=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",$e=5e3,Ee=5e3,xe=50,Ae=500,Te=40,B=40,Me=25;function z(e){if(!e||typeof e!="object"||Array.isArray(e))return;let n=e;if(n.kind==="while"&&typeof n.appName=="string")return{kind:"while",appName:n.appName};if(n.kind==="for"&&typeof n.endsAt=="string"&&Number.isFinite(Date.parse(n.endsAt)))return{kind:"for",endsAt:n.endsAt};if(n.kind==="until"&&typeof n.until=="string"&&Number.isFinite(Date.parse(n.until)))return{kind:"until",until:n.until};if(n.kind==="schedule"&&typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"){let i=n.endsAt,t=typeof i=="string"&&Number.isFinite(Date.parse(i));return{kind:"schedule",day:n.day,from:n.from,to:n.to,...t&&{endsAt:i}}}}function M(e){let n=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,i=n===void 0?NaN:Date.parse(n);return Number.isFinite(i)?i:void 0}function q(e){if(!e||typeof e!="object")return;let{display:n,system:i,systemOnAC:t}=e;if(!(typeof n!="boolean"||typeof i!="boolean"||typeof t!="boolean"))return{display:n,system:i,systemOnAC:t}}function De(e,n){let i=new Set(e.filter(t=>/^-[dimsu]+$/.test(t)).flatMap(t=>[...t.slice(1)]));return i.size===0&&i.add("i"),{display:i.has("d")||n&&i.has("u"),system:i.has("i"),systemOnAC:i.has("s")}}function X(e,n,i){return new Promise((t,a)=>{(0,$.execFile)("/bin/ps",e,{encoding:"utf8",env:n,timeout:$e,maxBuffer:8*1024*1024},(o,r,f)=>{o&&!(i&&o.code===1&&!r.trim()&&!f.trim())?a(o):!o&&!r.trim()?a(new Error(f.trim()||"Cannot read the macOS process table")):t(r)})})}async function Z(e){let n=e===void 0?["-axww"]:["-ww","-p",String(e)],i=await X([...n,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!i.trim())return[];let t=[];for(let a of i.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");t.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return t}async function Oe(e){return(await X(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let n=await Z(e);if(n.some(i=>i.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return n[0]}function Ne(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Q(){return Number(process.hrtime.bigint()/1000000n)}function ee({monotonicStartMs:e,reason:n}){if(!(n?.kind==="until"||n?.kind==="schedule"||e===void 0))return Q()-e}function Y(e){return e.durationSeconds===null?!1:(ee(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function Re(e){let n=ee(e);return n===void 0?0:Math.round((Date.now()-e.startedAt-n)/1e3)*1e3}function k(e,n){return!!(n&&e.pid===n.pid&&e.uid===n.uid&&e.createdAt===n.createdAt&&e.executable===n.executable)}function A(e){return e.code==="ENOENT"}async function Le(e){await(0,u.mkdir)(m.environment.supportPath,{recursive:!0});let n=(0,g.join)(m.environment.supportPath,"caffeination.lock"),i=await C(process.pid);if(!i)throw new Error("Cannot identify the Coffee command process");let t=(0,V.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${t}.lock`),o=`owner-${t}.json`,r=!1,f,c=0;await(0,u.mkdir)(a,{mode:448});try{await(0,u.writeFile)((0,g.join)(a,o),JSON.stringify(i),{mode:384});let s=Date.now()+Ee;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(a,n),r=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,u.readdir)(n);if(y.length===0){await(0,u.rmdir)(n);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,g.join)(n,y[0]),v=JSON.parse(await(0,u.readFile)(E,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let O=`${y[0]}:${(await(0,u.stat)(E)).mtimeMs}`;if(c=O===f?c+1:0,f=O,c>=Te||!k(v,await C(v.pid))){await(0,u.unlink)(E),await(0,u.rmdir)(n);continue}}catch(y){if(!A(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,T.setTimeout)(xe)}}let d=(0,g.join)(n,o),l=setInterval(()=>{let w=new Date;(0,u.utimes)(d,w,w).catch(()=>{})},Ae);try{return await e()}finally{clearInterval(l)}}finally{r?(await(0,u.unlink)((0,g.join)(n,o)).catch(s=>{if(!A(s))throw s}),await(0,u.rmdir)(n).catch(s=>{if(!A(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,u.rm)(a,{recursive:!0,force:!0})}}async function ne(e){let n=await m.LocalStorage.getItem(P);if(!n)return;let i;try{let t=JSON.parse(n);t.version===1&&Number.isSafeInteger(t.pid)&&t.pid>0&&t.uid===process.getuid?.()&&t.executable===_&&typeof t.createdAt=="string"&&Number.isFinite(t.startedAt)&&(t.monotonicStartMs===void 0||Number.isFinite(t.monotonicStartMs))&&(t.durationSeconds===null||Number.isSafeInteger(t.durationSeconds)&&t.durationSeconds>0)&&(i={...t,reason:z(t.reason),prevention:q(t.prevention)})}catch{}if(i){let t=i.pid,a=e?e.find(({pid:o})=>o===t):await C(t);k(i,a)||(i=void 0)}return i||await m.LocalStorage.removeItem(P),i}async function Fe(){let e=Number(await m.LocalStorage.getItem(K));if(Number.isFinite(e)&&e>0)return e;let n=Date.now();return await m.LocalStorage.setItem(K,String(n)),n}async function je(e,n,{strict:i=!1}={}){let t=await Fe(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===n?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=t)continue;let f=await Oe(o.pid).catch(d=>{if(i)throw d;return null});if(f===null)return;let c=ke.exec(f??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;a.push({...o,endsAt:s})}return a.length===1?a[0]:void 0}function D(e,n,i){let t=e?Re(e):0,a=e?.reason;return{sessionId:e?Ne(e):null,isRunning:!!e||!!n,isManaged:!!e,externalCount:n,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+t:null,reason:a?.kind==="for"&&t!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+t).toISOString()}:a,prevention:e?.prevention,...i&&{legacySession:i}}}async function te(){let e=await Z(),n=await ne(e);if(n&&Y(n))return await ae(Y),te();let i=await je(e,n),t=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==n?.pid).length;return D(n,t,i&&{pid:i.pid,createdAt:i.createdAt,endsAt:i.endsAt})}async function ie(e,n=D(void 0,null)){try{return await e()}catch(i){return console.error("Cannot read Coffee's state:",i),n}}async function ae(e=()=>!0){let n=await ne();if(!n||!e(n))return!1;let i=!1;if(k(n,await C(n.pid))){if(!e(n))return!1;try{process.kill(n.pid,"SIGTERM"),i=!0}catch(t){if(t.code!=="ESRCH")throw t}for(let t=0;t<B&&k(n,await C(n.pid));t++){if(t===B-1)throw new Error("Coffee's caffeinate process did not stop");await(0,T.setTimeout)(Me)}}return await m.LocalStorage.removeItem(P),i}async function oe(e,n,i){let t=b(e),a=t===null?void 0:M(n);return Le(async()=>{await ae();let o=Date.now(),r=e,f=t;a!==void 0&&(f=Math.max(1,Math.ceil((a-o)/1e3)),r=e.map((l,w)=>e[w-1]==="-t"?String(f):l));let c=Q(),s=(0,$.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((l,w)=>{s.once("error",w),s.once("spawn",l)});let d;try{let l=s.pid===void 0?void 0:await C(s.pid);if(!l||l.executable!==_||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:f,reason:n,prevention:De(e,f!==null)},await m.LocalStorage.setItem(P,JSON.stringify(d)),s.unref()}catch(l){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(P),l}return i?.allowScreenSaver&&W(d),ie(te,D(d,null))})}var kn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],$n={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Ue="caffeinationReason";async function Je(e,n){await p.LocalStorage.setItem(Ue,JSON.stringify({sessionId:e,...n}))}async function re(e,n,i,t){let a=i?.split(/\s+/).filter(Boolean)??[],o=b(a),r;if(process.platform==="win32"){let c=await J(i,o===null?void 0:M(t));await Je(c.sessionId,{reason:t,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await oe(Ge(o!==null,a),t,{allowScreenSaver:c&&s});r={sessionId:d,prevention:l}}let f=He(e);return n&&await(0,p.showHUD)(n),await f,r}async function He(e){let n=[];e.menubar&&n.push(se("index",{})),e.status&&n.push(se("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(n)}async function se(e,n){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:n})}catch{}}function Ge(e,n){let i=(0,p.getPreferenceValues)(),t=[];i.preventDisplay&&t.push("d"),i.preventDisk&&t.push("m"),i.preventSystem&&t.push("i"),i.preventSleepOnAC&&t.push("s");let a=[];return(e?i.preventDisplay:t.length===0)&&a.push("-u"),t.length>0&&a.push(`-${t.join("")}`),a.push(...n),a}function We(){return process.platform==="win32"?"PC":"Mac"}function Ke({display:e,system:n,systemOnAC:i}){let t="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return n?void 0:`it isn't keeping your PC awake ${e?"because Prevent system sleep is off for this session":t}`;if(!(e||n))return i?`it keeps your Mac awake only on AC power ${t}`:`it isn't keeping your Mac awake ${t}`}function ce(e,n){let i=n&&Ke(n);return i?`Coffee is active ${e}, but ${i}`:n?`${We()} will stay awake ${e}`:`Coffee is active ${e}`}async function Be(){let{prevention:e}=await re({menubar:!0,status:!0},void 0,"");return ce("until you manually disable it",e)}
