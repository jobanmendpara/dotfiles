"use strict";var A=Object.defineProperty;var we=Object.getOwnPropertyDescriptor;var ye=Object.getOwnPropertyNames;var Se=Object.prototype.hasOwnProperty;var ge=(e,t)=>{for(var i in t)A(e,i,{get:t[i],enumerable:!0})},he=(e,t,i,n)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of ye(t))!Se.call(e,a)&&a!==i&&A(e,a,{get:()=>t[a],enumerable:!(n=we(t,a))||n.enumerable});return e};var be=e=>he(A({},"__esModule",{value:!0}),e);var Xe={};ge(Xe,{default:()=>me});module.exports=be(Xe);var d=require("@raycast/api"),D=require("react");var m=require("@raycast/api");var W=require("@raycast/api");var F=require("@raycast/api"),j=require("path"),U=require("fs/promises"),H=require("child_process");async function g(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let i=(0,j.join)(F.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,U.chmod)(i,"755"),new Promise((n,a)=>{let o=(0,H.spawn)(i,[e],{stdio:["pipe","pipe","pipe"]}),s=[],u=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{s.push(c)}),o.stderr?.on("data",c=>{u.push(c)}),o.on("exit",c=>{if(c===0)try{let r=s.join("").trim();r.length!=0?n(JSON.parse(r)):n(null)}catch(r){let l=new v("Failed to deserialize result from JSON: "+r.message);l.stdout=s.join("").trim(),l.stderr=u.join("").trim(),a(l)}else{let r=new v(u.join("").trim()||s.join("").trim()||"Could not get any data");r.stdout=s.join("").trim(),r.stderr=u.join("").trim(),a(r)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){a(new v("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await g("start_caffeinate",e),start_caffeinate_worker:async e=>await g("start_caffeinate_worker",e),stop_caffeinate:async()=>await g("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await g("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await g("is_caffeinate_running"),get_caffeinate_state:async()=>await g("get_caffeinate_state"),list_processes:async()=>await g("list_processes")},J=h.start_caffeinate,Qe=h.start_caffeinate_worker,Ce=h.stop_caffeinate,Ie=h.stop_caffeinate_if_matches,et=h.is_caffeinate_running,Pe=h.get_caffeinate_state,ve=h.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function ke(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function C(e){let t=null;for(let i=0;i<e.length;i++){let n=e[i];if(!n.startsWith("-")||!n.includes("t"))continue;if(n!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++i];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=ke(Number(a))}return t}function _e(e){let t=C(e?.trim().split(/\s+/).filter(Boolean)??[]),i=null,n=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(i=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(n=parseInt(o[1],10))}return{durationSeconds:t,pid:i,windowHandle:n}}async function G(e,t){let{durationSeconds:i,pid:n,windowHandle:a}=_e(e),{preventDisplay:o,preventSystem:s}=(0,W.getPreferenceValues)();return{sessionId:await J({preventDisplay:o,preventSystem:s,durationSeconds:i,endsAt:t??null,pid:n,windowHandle:a}),prevention:{display:o,system:s,systemOnAC:!1}}}var w=require("@raycast/api"),x=require("node:child_process"),X=require("node:crypto"),f=require("node:fs/promises"),b=require("node:path"),O=require("node:timers/promises");var K=require("node:child_process"),B=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,$e=`ObjC.import("Foundation");
${B}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Ee=`function activeAssertions(byPid) {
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
}`,xe=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,De=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${B}
${Ee}
${xe}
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
}`,Te=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function Y({pid:e,createdAt:t}){let i=n=>console.error("Cannot watch for the screen saver:",n);try{let n=(0,K.spawn)("/bin/sh",["-c",Te,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:$e,COFFEE_DECISION:De}});n.once("error",i),n.unref()}catch(n){i(n)}}var k="caffeinationSession",V="legacySessionCutoff",Ae=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Me=5e3,Oe=5e3,Ne=50,Re=500,Le=40,z=40,Fe=25;function Z(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let i=t.endsAt,n=typeof i=="string"&&Number.isFinite(Date.parse(i));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...n&&{endsAt:i}}}}function N(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,i=t===void 0?NaN:Date.parse(t);return Number.isFinite(i)?i:void 0}function Q(e){if(!e||typeof e!="object")return;let{display:t,system:i,systemOnAC:n}=e;if(!(typeof t!="boolean"||typeof i!="boolean"||typeof n!="boolean"))return{display:t,system:i,systemOnAC:n}}function je(e,t){let i=new Set(e.filter(n=>/^-[dimsu]+$/.test(n)).flatMap(n=>[...n.slice(1)]));return i.size===0&&i.add("i"),{display:i.has("d")||t&&i.has("u"),system:i.has("i"),systemOnAC:i.has("s")}}function ee(e,t,i){return new Promise((n,a)=>{(0,x.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Me,maxBuffer:8*1024*1024},(o,s,u)=>{o&&!(i&&o.code===1&&!s.trim()&&!u.trim())?a(o):!o&&!s.trim()?a(new Error(u.trim()||"Cannot read the macOS process table")):n(s)})})}async function te(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],i=await ee([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!i.trim())return[];let n=[];for(let a of i.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");n.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return n}async function Ue(e){return(await ee(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function I(e){let t=await te(e);if(t.some(i=>i.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function He(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ne(){return Number(process.hrtime.bigint()/1000000n)}function ie({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return ne()-e}function q(e){return e.durationSeconds===null?!1:(ie(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function Je(e){let t=ie(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function E(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function M(e){return e.code==="ENOENT"}async function We(e){await(0,f.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,b.join)(w.environment.supportPath,"caffeination.lock"),i=await I(process.pid);if(!i)throw new Error("Cannot identify the Coffee command process");let n=(0,X.randomUUID)(),a=(0,b.join)(w.environment.supportPath,`caffeination-${n}.lock`),o=`owner-${n}.json`,s=!1,u,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,b.join)(a,o),JSON.stringify(i),{mode:384});let r=Date.now()+Oe;for(;!s;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,t),s=!0}catch(y){if(!["EEXIST","ENOTEMPTY"].includes(y.code??""))throw y;try{let S=await(0,f.readdir)(t);if(S.length===0){await(0,f.rmdir)(t);continue}if(S.length!==1||!/^owner-[\w-]+\.json$/.test(S[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let T=(0,b.join)(t,S[0]),P=JSON.parse(await(0,f.readFile)(T,"utf8"));if(!P||!Number.isSafeInteger(P.pid)||P.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let L=`${S[0]}:${(await(0,f.stat)(T)).mtimeMs}`;if(c=L===u?c+1:0,u=L,c>=Le||!E(P,await I(P.pid))){await(0,f.unlink)(T),await(0,f.rmdir)(t);continue}}catch(S){if(!M(S)&&S.code!=="ENOTEMPTY")throw S;continue}await(0,O.setTimeout)(Ne)}}let l=(0,b.join)(t,o),p=setInterval(()=>{let y=new Date;(0,f.utimes)(l,y,y).catch(()=>{})},Re);try{return await e()}finally{clearInterval(p)}}finally{s?(await(0,f.unlink)((0,b.join)(t,o)).catch(r=>{if(!M(r))throw r}),await(0,f.rmdir)(t).catch(r=>{if(!M(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function ae(e){let t=await w.LocalStorage.getItem(k);if(!t)return;let i;try{let n=JSON.parse(t);n.version===1&&Number.isSafeInteger(n.pid)&&n.pid>0&&n.uid===process.getuid?.()&&n.executable===_&&typeof n.createdAt=="string"&&Number.isFinite(n.startedAt)&&(n.monotonicStartMs===void 0||Number.isFinite(n.monotonicStartMs))&&(n.durationSeconds===null||Number.isSafeInteger(n.durationSeconds)&&n.durationSeconds>0)&&(i={...n,reason:Z(n.reason),prevention:Q(n.prevention)})}catch{}if(i){let n=i.pid,a=e?e.find(({pid:o})=>o===n):await I(n);E(i,a)||(i=void 0)}return i||await w.LocalStorage.removeItem(k),i}async function Ge(){let e=Number(await w.LocalStorage.getItem(V));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(V,String(t)),t}async function Ke(e,t,{strict:i=!1}={}){let n=await Ge(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=n)continue;let u=await Ue(o.pid).catch(l=>{if(i)throw l;return null});if(u===null)return;let c=Ae.exec(u??"");if(!c)continue;let r=c[1]==="t"?s+Number(c[2])*1e3:null;a.push({...o,endsAt:r})}return a.length===1?a[0]:void 0}function R(e,t,i){let n=e?Je(e):0,a=e?.reason;return{sessionId:e?He(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+n:null,reason:a?.kind==="for"&&n!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+n).toISOString()}:a,prevention:e?.prevention,...i&&{legacySession:i}}}async function oe(){let e=await te(),t=await ae(e);if(t&&q(t))return await se(q),oe();let i=await Ke(e,t),n=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==t?.pid).length;return R(t,n,i&&{pid:i.pid,createdAt:i.createdAt,endsAt:i.endsAt})}async function re(e,t=R(void 0,null)){try{return await e()}catch(i){return console.error("Cannot read Coffee's state:",i),t}}async function se(e=()=>!0){let t=await ae();if(!t||!e(t))return!1;let i=!1;if(E(t,await I(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),i=!0}catch(n){if(n.code!=="ESRCH")throw n}for(let n=0;n<z&&E(t,await I(t.pid));n++){if(n===z-1)throw new Error("Coffee's caffeinate process did not stop");await(0,O.setTimeout)(Fe)}}return await w.LocalStorage.removeItem(k),i}async function ce(e,t,i){let n=C(e),a=n===null?void 0:N(t);return We(async()=>{await se();let o=Date.now(),s=e,u=n;a!==void 0&&(u=Math.max(1,Math.ceil((a-o)/1e3)),s=e.map((p,y)=>e[y-1]==="-t"?String(u):p));let c=ne(),r=(0,x.spawn)(_,s,{detached:!0,stdio:"ignore"});await new Promise((p,y)=>{r.once("error",y),r.once("spawn",p)});let l;try{let p=r.pid===void 0?void 0:await I(r.pid);if(!p||p.executable!==_||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...p,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:t,prevention:je(e,u!==null)},await w.LocalStorage.setItem(k,JSON.stringify(l)),r.unref()}catch(p){throw r.kill("SIGTERM"),await w.LocalStorage.removeItem(k),p}return i?.allowScreenSaver&&Y(l),re(oe,R(l,null))})}var xt=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],Dt={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Be="caffeinationReason";async function Ye(e,t){await m.LocalStorage.setItem(Be,JSON.stringify({sessionId:e,...t}))}async function fe(e,t,i,n){let a=i?.split(/\s+/).filter(Boolean)??[],o=C(a),s;if(process.platform==="win32"){let c=await G(i,o===null?void 0:N(n));await Ye(c.sessionId,{reason:n,prevention:c.prevention}),s=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,m.getPreferenceValues)(),{sessionId:l,prevention:p}=await ce(ze(o!==null,a),n,{allowScreenSaver:c&&r});s={sessionId:l,prevention:p}}let u=Ve(e);return t&&await(0,m.showHUD)(t),await u,s}async function Ve(e){let t=[];e.menubar&&t.push(ue("index",{})),e.status&&t.push(ue("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function ue(e,t){try{await(0,m.launchCommand)({name:e,type:m.LaunchType.Background,context:t})}catch{}}function ze(e,t){let i=(0,m.getPreferenceValues)(),n=[];i.preventDisplay&&n.push("d"),i.preventDisk&&n.push("m"),i.preventSystem&&n.push("i"),i.preventSleepOnAC&&n.push("s");let a=[];return(e?i.preventDisplay:n.length===0)&&a.push("-u"),n.length>0&&a.push(`-${n.join("")}`),a.push(...t),a}function de(){return process.platform==="win32"?"PC":"Mac"}var $=require("react/jsx-runtime");function le(e){let t=/^(\d{1,2})(?::(\d\d))? *(am|pm)?$/i;if(!t.test(e))return null;let[,i,n,a]=t.exec(e)??[],o=Number(i),s=o;a?.toLowerCase()=="pm"&&o<12&&(s+=12),a?.toLowerCase()=="am"&&o==12&&(s=0);let u=n?Number(n):0;if(s<0||s>24||u<0||u>59)return null;let c=new Date,r=new Date;r.setHours(s),r.setMinutes(u),r.setSeconds(0);let l=a||s>12||i.startsWith("0");for(;r<=c;)r.setHours(r.getHours()+(l?24:12));return r}async function pe(e){let t=new Date,i=Math.ceil((e.getTime()-t.getTime())/1e3);if(i<=0)return await(0,d.showToast)(d.Toast.Style.Failure,"Selected time is in the past"),!1;let n=e.toLocaleTimeString([],{timeStyle:"short"}),a=new Date(t);a.setDate(a.getDate()+1);let o=e.toDateString()===t.toDateString()?"":e.toDateString()===a.toDateString()?"tomorrow at ":`${e.toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})} at `;return await fe({menubar:!0,status:!0},`Caffeinating your ${de()} until ${o}${n}`,`-t ${i}`,{kind:"until",until:e.toISOString()}),!0}function qe(){let e=new Date;return e.setHours(e.getHours()+1,0,0,0),e}function me(e){let t=e.arguments.time,i=t?le(t)!==null:!1,[n,a]=(0,D.useState)(!1);return(0,D.useEffect)(()=>{if(!t||n)return;a(!0);let o=le(t);if(!o){(0,d.showToast)(d.Toast.Style.Failure,"Unrecognized time format");return}pe(o).then(()=>(0,d.popToRoot)())},[t,n]),i?null:(0,$.jsx)(d.Form,{actions:(0,$.jsx)(d.ActionPanel,{children:(0,$.jsx)(d.Action.SubmitForm,{title:"Caffeinate",onSubmit:async o=>{if(!o.target){(0,d.showToast)(d.Toast.Style.Failure,"Please select a time");return}await pe(o.target)&&(0,d.popToRoot)()}})}),children:(0,$.jsx)(d.Form.DatePicker,{id:"target",title:"Caffeinate Until",type:d.Form.DatePicker.Type.DateTime,defaultValue:qe(),min:new Date(Date.now()+6e4)})})}
