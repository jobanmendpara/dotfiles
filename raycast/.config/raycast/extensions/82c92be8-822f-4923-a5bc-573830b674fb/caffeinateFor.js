"use strict";var A=Object.defineProperty;var pe=Object.getOwnPropertyDescriptor;var me=Object.getOwnPropertyNames;var we=Object.prototype.hasOwnProperty;var ye=(e,t)=>{for(var n in t)A(e,n,{get:t[n],enumerable:!0})},Se=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let a of me(t))!we.call(e,a)&&a!==n&&A(e,a,{get:()=>t[a],enumerable:!(i=pe(t,a))||i.enumerable});return e};var he=e=>Se(A({},"__esModule",{value:!0}),e);var Ve={};ye(Ve,{default:()=>le});module.exports=he(Ve);var w=require("@raycast/api");var p=require("@raycast/api");var W=require("@raycast/api");var R=require("@raycast/api"),L=require("path"),F=require("fs/promises"),j=require("child_process");async function h(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,L.join)(R.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,F.chmod)(n,"755"),new Promise((i,a)=>{let o=(0,j.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),r=[],f=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{r.push(c)}),o.stderr?.on("data",c=>{f.push(c)}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let d=new P("Failed to deserialize result from JSON: "+s.message);d.stdout=r.join("").trim(),d.stderr=f.join("").trim(),a(d)}else{let s=new P(f.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=f.join("").trim(),a(s)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){a(new P("Failed to serialize input to JSON: "+c.message))}})}var g={start_caffeinate:async e=>await h("start_caffeinate",e),start_caffeinate_worker:async e=>await h("start_caffeinate_worker",e),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await h("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},U=g.start_caffeinate,qe=g.start_caffeinate_worker,ge=g.stop_caffeinate,be=g.stop_caffeinate_if_matches,Xe=g.is_caffeinate_running,Ce=g.get_caffeinate_state,ve=g.list_processes;var P=class extends Error{constructor(t){super(t),this.name="RustError"}};function J(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function H({hours:e=0,minutes:t=0,seconds:n=0},i=Date.now()){if(![e,t,n].every(a=>Number.isSafeInteger(a)&&a>=0))throw new Error("Please ensure all arguments are non-negative whole numbers within the supported range");return J(e*3600+t*60+n,i)}function C(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let a=e[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=J(Number(a))}return t}function Ie(e){let t=C(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let a=/-w\s+(\d+)/.exec(e);a&&(n=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(i=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function G(e,t){let{durationSeconds:n,pid:i,windowHandle:a}=Ie(e),{preventDisplay:o,preventSystem:r}=(0,W.getPreferenceValues)();return{sessionId:await U({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:a}),prevention:{display:o,system:r,systemOnAC:!1}}}var m=require("@raycast/api"),E=require("node:child_process"),X=require("node:crypto"),u=require("node:fs/promises"),b=require("node:path"),M=require("node:timers/promises");var K=require("node:child_process"),B=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Pe=`ObjC.import("Foundation");
${B}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,$e=`function activeAssertions(byPid) {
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
${B}
${$e}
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
}`,Ee=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function Y({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,K.spawn)("/bin/sh",["-c",Ee,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Pe,COFFEE_DECISION:ke}});i.once("error",n),i.unref()}catch(i){n(i)}}var $="caffeinationSession",V="legacySessionCutoff",xe=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Ae=5e3,Te=5e3,Me=50,De=500,Oe=40,z=40,Ne=25;function Z(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function D(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function Q(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function Re(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function ee(e,t,n){return new Promise((i,a)=>{(0,E.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ae,maxBuffer:8*1024*1024},(o,r,f)=>{o&&!(n&&o.code===1&&!r.trim()&&!f.trim())?a(o):!o&&!r.trim()?a(new Error(f.trim()||"Cannot read the macOS process table")):i(r)})})}async function te(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await ee([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Le(e){return(await ee(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function v(e){let t=await te(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function Fe(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function ne(){return Number(process.hrtime.bigint()/1000000n)}function ie({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return ne()-e}function q(e){return e.durationSeconds===null?!1:(ie(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function je(e){let t=ie(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function k(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function T(e){return e.code==="ENOENT"}async function Ue(e){await(0,u.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,b.join)(m.environment.supportPath,"caffeination.lock"),n=await v(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,X.randomUUID)(),a=(0,b.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,r=!1,f,c=0;await(0,u.mkdir)(a,{mode:448});try{await(0,u.writeFile)((0,b.join)(a,o),JSON.stringify(n),{mode:384});let s=Date.now()+Te;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(a,t),r=!0}catch(y){if(!["EEXIST","ENOTEMPTY"].includes(y.code??""))throw y;try{let S=await(0,u.readdir)(t);if(S.length===0){await(0,u.rmdir)(t);continue}if(S.length!==1||!/^owner-[\w-]+\.json$/.test(S[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let x=(0,b.join)(t,S[0]),I=JSON.parse(await(0,u.readFile)(x,"utf8"));if(!I||!Number.isSafeInteger(I.pid)||I.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let N=`${S[0]}:${(await(0,u.stat)(x)).mtimeMs}`;if(c=N===f?c+1:0,f=N,c>=Oe||!k(I,await v(I.pid))){await(0,u.unlink)(x),await(0,u.rmdir)(t);continue}}catch(S){if(!T(S)&&S.code!=="ENOTEMPTY")throw S;continue}await(0,M.setTimeout)(Me)}}let d=(0,b.join)(t,o),l=setInterval(()=>{let y=new Date;(0,u.utimes)(d,y,y).catch(()=>{})},De);try{return await e()}finally{clearInterval(l)}}finally{r?(await(0,u.unlink)((0,b.join)(t,o)).catch(s=>{if(!T(s))throw s}),await(0,u.rmdir)(t).catch(s=>{if(!T(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,u.rm)(a,{recursive:!0,force:!0})}}async function ae(e){let t=await m.LocalStorage.getItem($);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:Z(i.reason),prevention:Q(i.prevention)})}catch{}if(n){let i=n.pid,a=e?e.find(({pid:o})=>o===i):await v(i);k(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem($),n}async function Je(){let e=Number(await m.LocalStorage.getItem(V));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(V,String(t)),t}async function He(e,t,{strict:n=!1}={}){let i=await Je(),a=[];for(let o of e){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=i)continue;let f=await Le(o.pid).catch(d=>{if(n)throw d;return null});if(f===null)return;let c=xe.exec(f??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;a.push({...o,endsAt:s})}return a.length===1?a[0]:void 0}function O(e,t,n){let i=e?je(e):0,a=e?.reason;return{sessionId:e?Fe(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:a?.kind==="for"&&i!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+i).toISOString()}:a,prevention:e?.prevention,...n&&{legacySession:n}}}async function oe(){let e=await te(),t=await ae(e);if(t&&q(t))return await se(q),oe();let n=await He(e,t),i=e.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==t?.pid).length;return O(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function re(e,t=O(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function se(e=()=>!0){let t=await ae();if(!t||!e(t))return!1;let n=!1;if(k(t,await v(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<z&&k(t,await v(t.pid));i++){if(i===z-1)throw new Error("Coffee's caffeinate process did not stop");await(0,M.setTimeout)(Ne)}}return await m.LocalStorage.removeItem($),n}async function ce(e,t,n){let i=C(e),a=i===null?void 0:D(t);return Ue(async()=>{await se();let o=Date.now(),r=e,f=i;a!==void 0&&(f=Math.max(1,Math.ceil((a-o)/1e3)),r=e.map((l,y)=>e[y-1]==="-t"?String(f):l));let c=ne(),s=(0,E.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((l,y)=>{s.once("error",y),s.once("spawn",l)});let d;try{let l=s.pid===void 0?void 0:await v(s.pid);if(!l||l.executable!==_||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:f,reason:t,prevention:Re(e,f!==null)},await m.LocalStorage.setItem($,JSON.stringify(d)),s.unref()}catch(l){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem($),l}return n?.allowScreenSaver&&Y(d),re(oe,O(d,null))})}var _t=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],kt={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},We="caffeinationReason";async function Ge(e,t){await p.LocalStorage.setItem(We,JSON.stringify({sessionId:e,...t}))}async function fe(e,t,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],o=C(a),r;if(process.platform==="win32"){let c=await G(n,o===null?void 0:D(i));await Ge(c.sessionId,{reason:i,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await ce(Be(o!==null,a),i,{allowScreenSaver:c&&s});r={sessionId:d,prevention:l}}let f=Ke(e);return t&&await(0,p.showHUD)(t),await f,r}async function Ke(e){let t=[];e.menubar&&t.push(ue("index",{})),e.status&&t.push(ue("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function ue(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function Be(e,t){let n=(0,p.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(e?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...t),a}function de(){return process.platform==="win32"?"PC":"Mac"}async function Ye({hours:e,minutes:t,seconds:n}){if(!(e||t||n)){await(0,w.showToast)(w.Toast.Style.Failure,"No values set for caffeinate length");return}let a;try{a=H({hours:e?Number(e):void 0,minutes:t?Number(t):void 0,seconds:n?Number(n):void 0})}catch(r){await(0,w.showToast)(w.Toast.Style.Failure,r instanceof Error?r.message:String(r));return}let o=`${e?`${e}h`:""}${t?`${t}m`:""}${n?`${n}s`:""}`;await(0,w.closeMainWindow)({clearRootSearch:!0,popToRootType:w.PopToRootType.Immediate}),await fe({menubar:!0,status:!0},`Caffeinating your ${de()} for ${o}`,`-t ${a}`,{kind:"for",endsAt:new Date(Date.now()+a*1e3).toISOString()})}async function le(e){try{await Ye(e.arguments)}catch(t){await(0,w.showToast)(w.Toast.Style.Failure,"Failed to caffeinate",t instanceof Error?t.message:String(t))}}
