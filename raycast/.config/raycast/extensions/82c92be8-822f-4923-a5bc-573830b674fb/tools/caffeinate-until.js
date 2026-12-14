"use strict";var x=Object.defineProperty;var pe=Object.getOwnPropertyDescriptor;var me=Object.getOwnPropertyNames;var we=Object.prototype.hasOwnProperty;var ye=(e,t)=>{for(var i in t)x(e,i,{get:t[i],enumerable:!0})},Se=(e,t,i,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of me(t))!we.call(e,a)&&a!==i&&x(e,a,{get:()=>t[a],enumerable:!(n=pe(t,a))||n.enumerable});return e};var ge=e=>Se(x({},"__esModule",{value:!0}),e);var qe={};ye(qe,{confirmation:()=>ze,default:()=>fe});module.exports=ge(qe);var p=require("@raycast/api");var J=require("@raycast/api");var R=require("@raycast/api"),L=require("path"),F=require("fs/promises"),j=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let i=(0,L.join)(R.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,F.chmod)(i,"755"),new Promise((n,a)=>{let o=(0,j.spawn)(i,[e],{stdio:["pipe","pipe","pipe"]}),s=[],f=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{s.push(c)}),o.stderr?.on("data",c=>{f.push(c)}),o.on("exit",c=>{if(c===0)try{let r=s.join("").trim();r.length!=0?n(JSON.parse(r)):n(null)}catch(r){let d=new v("Failed to deserialize result from JSON: "+r.message);d.stdout=s.join("").trim(),d.stderr=f.join("").trim(),a(d)}else{let r=new v(f.join("").trim()||s.join("").trim()||"Could not get any data");r.stdout=s.join("").trim(),r.stderr=f.join("").trim(),a(r)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){a(new v("Failed to serialize input to JSON: "+c.message))}})}var g={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},U=g.start_caffeinate,Ze=g.start_caffeinate_worker,he=g.stop_caffeinate,be=g.stop_caffeinate_if_matches,Qe=g.is_caffeinate_running,Ce=g.get_caffeinate_state,Ie=g.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function ve(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let t=null;for(let i=0;i<e.length;i++){let n=e[i];if(!n.startsWith("-")||!n.includes("t"))continue;if(n!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++i];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=ve(Number(a))}return t}function Pe(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),i=null,n=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(i=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(n=parseInt(o[1],10))}return{durationSeconds:t,pid:i,windowHandle:n}}async function H(e,t){let{durationSeconds:i,pid:n,windowHandle:a}=Pe(e),{preventDisplay:o,preventSystem:s}=(0,J.getPreferenceValues)();return{sessionId:await U({preventDisplay:o,preventSystem:s,durationSeconds:i,endsAt:t??null,pid:n,windowHandle:a}),prevention:{display:o,system:s,systemOnAC:!1}}}var m=require("@raycast/api"),$=require("node:child_process"),z=require("node:crypto"),u=require("node:fs/promises"),h=require("node:path"),T=require("node:timers/promises");var G=require("node:child_process"),K=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,_e=`ObjC.import("Foundation");
${K}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,ke=`function activeAssertions(byPid) {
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
}`,$e=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Ee=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${K}
${ke}
${$e}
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
}`,xe=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function W({pid:e,createdAt:t}){let i=n=>console.error("Cannot watch for the screen saver:",n);try{let n=(0,G.spawn)("/bin/sh",["-c",xe,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:_e,COFFEE_DECISION:Ee}});n.once("error",i),n.unref()}catch(n){i(n)}}var P="caffeinationSession",B="legacySessionCutoff",Ae=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Te=5e3,De=5e3,Me=50,Oe=500,Ne=40,Y=40,Re=25;function q(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let i=t.endsAt,n=typeof i=="string"&&Number.isFinite(Date.parse(i));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...n&&{endsAt:i}}}}function D(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,i=t===void 0?NaN:Date.parse(t);return Number.isFinite(i)?i:void 0}function X(e){if(!e||typeof e!="object")return;let{display:t,system:i,systemOnAC:n}=e;if(!(typeof t!="boolean"||typeof i!="boolean"||typeof n!="boolean"))return{display:t,system:i,systemOnAC:n}}function Le(e,t){let i=new Set(e.filter(n=>/^-[dimsu]+$/.test(n)).flatMap(n=>[...n.slice(1)]));return i.size===0&&i.add("i"),{display:i.has("d")||t&&i.has("u"),system:i.has("i"),systemOnAC:i.has("s")}}function Z(e,t,i){return new Promise((n,a)=>{(0,$.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Te,maxBuffer:8*1024*1024},(o,s,f)=>{o&&!(i&&o.code===1&&!s.trim()&&!f.trim())?a(o):!o&&!s.trim()?a(new Error(f.trim()||"Cannot read the macOS process table")):n(s)})})}async function Q(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],i=await Z([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!i.trim())return[];let n=[];for(let a of i.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");n.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return n}async function Fe(e){return(await Z(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let t=await Q(e);if(t.some(i=>i.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function je(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ee(){return Number(process.hrtime.bigint()/1000000n)}function te({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return ee()-e}function V(e){return e.durationSeconds===null?!1:(te(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function Ue(e){let t=te(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function k(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function A(e){return e.code==="ENOENT"}async function Je(e){await(0,u.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,h.join)(m.environment.supportPath,"caffeination.lock"),i=await C(process.pid);if(!i)throw new Error("Cannot identify the Coffee command process");let n=(0,z.randomUUID)(),a=(0,h.join)(m.environment.supportPath,`caffeination-${n}.lock`),o=`owner-${n}.json`,s=!1,f,c=0;await(0,u.mkdir)(a,{mode:448});try{await(0,u.writeFile)((0,h.join)(a,o),JSON.stringify(i),{mode:384});let r=Date.now()+De;for(;!s;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(a,t),s=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,u.readdir)(t);if(y.length===0){await(0,u.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,h.join)(t,y[0]),I=JSON.parse(await(0,u.readFile)(E,"utf8"));if(!I||!Number.isSafeInteger(I.pid)||I.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let N=`${y[0]}:${(await(0,u.stat)(E)).mtimeMs}`;if(c=N===f?c+1:0,f=N,c>=Ne||!k(I,await C(I.pid))){await(0,u.unlink)(E),await(0,u.rmdir)(t);continue}}catch(y){if(!A(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,T.setTimeout)(Me)}}let d=(0,h.join)(t,o),l=setInterval(()=>{let w=new Date;(0,u.utimes)(d,w,w).catch(()=>{})},Oe);try{return await e()}finally{clearInterval(l)}}finally{s?(await(0,u.unlink)((0,h.join)(t,o)).catch(r=>{if(!A(r))throw r}),await(0,u.rmdir)(t).catch(r=>{if(!A(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,u.rm)(a,{recursive:!0,force:!0})}}async function ne(e){let t=await m.LocalStorage.getItem(P);if(!t)return;let i;try{let n=JSON.parse(t);n.version===1&&Number.isSafeInteger(n.pid)&&n.pid>0&&n.uid===process.getuid?.()&&n.executable===_&&typeof n.createdAt=="string"&&Number.isFinite(n.startedAt)&&(n.monotonicStartMs===void 0||Number.isFinite(n.monotonicStartMs))&&(n.durationSeconds===null||Number.isSafeInteger(n.durationSeconds)&&n.durationSeconds>0)&&(i={...n,reason:q(n.reason),prevention:X(n.prevention)})}catch{}if(i){let n=i.pid,a=e?e.find(({pid:o})=>o===n):await C(n);k(i,a)||(i=void 0)}return i||await m.LocalStorage.removeItem(P),i}async function He(){let e=Number(await m.LocalStorage.getItem(B));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(B,String(t)),t}async function Ge(e,t,{strict:i=!1}={}){let n=await He(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=n)continue;let f=await Fe(o.pid).catch(d=>{if(i)throw d;return null});if(f===null)return;let c=Ae.exec(f??"");if(!c)continue;let r=c[1]==="t"?s+Number(c[2])*1e3:null;a.push({...o,endsAt:r})}return a.length===1?a[0]:void 0}function M(e,t,i){let n=e?Ue(e):0,a=e?.reason;return{sessionId:e?je(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+n:null,reason:a?.kind==="for"&&n!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+n).toISOString()}:a,prevention:e?.prevention,...i&&{legacySession:i}}}async function ie(){let e=await Q(),t=await ne(e);if(t&&V(t))return await oe(V),ie();let i=await Ge(e,t),n=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==t?.pid).length;return M(t,n,i&&{pid:i.pid,createdAt:i.createdAt,endsAt:i.endsAt})}async function ae(e,t=M(void 0,null)){try{return await e()}catch(i){return console.error("Cannot read Coffee's state:",i),t}}async function oe(e=()=>!0){let t=await ne();if(!t||!e(t))return!1;let i=!1;if(k(t,await C(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),i=!0}catch(n){if(n.code!=="ESRCH")throw n}for(let n=0;n<Y&&k(t,await C(t.pid));n++){if(n===Y-1)throw new Error("Coffee's caffeinate process did not stop");await(0,T.setTimeout)(Re)}}return await m.LocalStorage.removeItem(P),i}async function re(e,t,i){let n=b(e),a=n===null?void 0:D(t);return Je(async()=>{await oe();let o=Date.now(),s=e,f=n;a!==void 0&&(f=Math.max(1,Math.ceil((a-o)/1e3)),s=e.map((l,w)=>e[w-1]==="-t"?String(f):l));let c=ee(),r=(0,$.spawn)(_,s,{detached:!0,stdio:"ignore"});await new Promise((l,w)=>{r.once("error",w),r.once("spawn",l)});let d;try{let l=r.pid===void 0?void 0:await C(r.pid);if(!l||l.executable!==_||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:f,reason:t,prevention:Le(e,f!==null)},await m.LocalStorage.setItem(P,JSON.stringify(d)),r.unref()}catch(l){throw r.kill("SIGTERM"),await m.LocalStorage.removeItem(P),l}return i?.allowScreenSaver&&W(d),ae(ie,M(d,null))})}var Et=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],xt={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Ke="caffeinationReason";async function We(e,t){await p.LocalStorage.setItem(Ke,JSON.stringify({sessionId:e,...t}))}async function ce(e,t,i,n){let a=i?.split(/\s+/).filter(Boolean)??[],o=b(a),s;if(process.platform==="win32"){let c=await H(i,o===null?void 0:D(n));await We(c.sessionId,{reason:n,prevention:c.prevention}),s=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await re(Ye(o!==null,a),n,{allowScreenSaver:c&&r});s={sessionId:d,prevention:l}}let f=Be(e);return t&&await(0,p.showHUD)(t),await f,s}async function Be(e){let t=[];e.menubar&&t.push(se("index",{})),e.status&&t.push(se("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function se(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function Ye(e,t){let i=(0,p.getPreferenceValues)(),n=[];i.preventDisplay&&n.push("d"),i.preventDisk&&n.push("m"),i.preventSystem&&n.push("i"),i.preventSleepOnAC&&n.push("s");let a=[];return(e?i.preventDisplay:n.length===0)&&a.push("-u"),n.length>0&&a.push(`-${n.join("")}`),a.push(...t),a}function O(){return process.platform==="win32"?"PC":"Mac"}function Ve({display:e,system:t,systemOnAC:i}){let n="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return t?void 0:`it isn't keeping your PC awake ${e?"because Prevent system sleep is off for this session":n}`;if(!(e||t))return i?`it keeps your Mac awake only on AC power ${n}`:`it isn't keeping your Mac awake ${n}`}function ue(e,t){let i=t&&Ve(t);return i?`Coffee is active ${e}, but ${i}`:t?`${O()} will stay awake ${e}`:`Coffee is active ${e}`}var ze=async e=>({message:`Keep your ${O()} awake until ${le(de(e.dateTime))}?`});async function fe(e){let t=de(e.dateTime),i=Math.ceil((t.getTime()-Date.now())/1e3),{prevention:n}=await ce({menubar:!0,status:!0},void 0,`-t ${i}`,{kind:"until",until:t.toISOString()});return{caffeinated:!0,until:t.toISOString(),durationSeconds:i,message:ue(`until ${le(t)}`,n)}}function de(e){let t=new Date(e);if(!e?.trim()||Number.isNaN(t.getTime()))throw new Error("dateTime must be a valid ISO 8601 date and time");if(t.getTime()<=Date.now())throw new Error("dateTime must be in the future");return t}function le(e){return e.toLocaleString(void 0,{dateStyle:"medium",timeStyle:"short"})}0&&(module.exports={confirmation});
