"use strict";var M=Object.defineProperty;var Oe=Object.getOwnPropertyDescriptor;var Te=Object.getOwnPropertyNames;var Ae=Object.prototype.hasOwnProperty;var Me=(e,t)=>{for(var n in t)M(e,n,{get:t[n],enumerable:!0})},De=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Te(t))!Ae.call(e,r)&&r!==n&&M(e,r,{get:()=>t[r],enumerable:!(i=Oe(t,r))||i.enumerable});return e};var Re=e=>De(M({},"__esModule",{value:!0}),e);var Pt={};Me(Pt,{confirmation:()=>Ct,default:()=>_e});module.exports=Re(Pt);var p=require("@raycast/api");var k=require("@raycast/api");async function _(){let e=(0,k.getPreferenceValues)(),t=await k.LocalStorage.allItems(),n=i=>t[`sleepOption.${i}`]??e[i];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var z=require("@raycast/api"),q=require("path"),X=require("fs/promises"),Z=require("child_process");async function S(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,q.join)(z.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,X.chmod)(n,"755"),new Promise((i,r)=>{let o=(0,Z.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),s=[],f=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",c=>{s.push(c)}),o.stderr?.on("data",c=>{f.push(c)}),o.on("exit",c=>{if(c===0)try{let a=s.join("").trim();a.length!=0?i(JSON.parse(a)):i(null)}catch(a){let l=new I("Failed to deserialize result from JSON: "+a.message);l.stdout=s.join("").trim(),l.stderr=f.join("").trim(),r(l)}else{let a=new I(f.join("").trim()||s.join("").trim()||"Could not get any data");a.stdout=s.join("").trim(),a.stderr=f.join("").trim(),r(a)}}),o.on("error",c=>{r(c)});try{let c=JSON.stringify(t);o.stdin.write(c),o.stdin.end()}catch(c){r(new I("Failed to serialize input to JSON: "+c.message))}})}var g={start_caffeinate:async e=>await S("start_caffeinate",e),start_caffeinate_worker:async e=>await S("start_caffeinate_worker",e),stop_caffeinate:async()=>await S("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await S("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await S("is_caffeinate_running"),get_caffeinate_state:async()=>await S("get_caffeinate_state"),list_processes:async()=>await S("list_processes")},Q=g.start_caffeinate,xt=g.start_caffeinate_worker,Ne=g.stop_caffeinate,Le=g.stop_caffeinate_if_matches,kt=g.is_caffeinate_running,ee=g.get_caffeinate_state,Fe=g.list_processes;var I=class extends Error{constructor(t){super(t),this.name="RustError"}};function je(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function b(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let r=e[++n];if(r===void 0||!/^\d+$/.test(r))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=je(Number(r))}return t}function Ue(e){let t=b(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let r=/-w\s+(\d+)/.exec(e);r&&(n=parseInt(r[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(i=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function te(e,t){let{durationSeconds:n,pid:i,windowHandle:r}=Ue(e),{preventDisplay:o,preventSystem:s}=await _();return{sessionId:await Q({preventDisplay:o,preventSystem:s,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:r}),prevention:{display:o,system:s,systemOnAC:!1}}}async function ne(){let e=await ee();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var T=require("@raycast/api"),ge=require("node:child_process");var m=require("@raycast/api"),E=require("node:child_process"),ce=require("node:crypto"),u=require("node:fs/promises"),h=require("node:path"),N=require("node:timers/promises");var ie=require("node:child_process"),re=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Je=`ObjC.import("Foundation");
${re}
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
}`,He=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Ke=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${re}
${Be}
${He}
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
}`,We=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function oe({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,ie.spawn)("/bin/sh",["-c",We,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Je,COFFEE_DECISION:Ke}});i.once("error",n),i.unref()}catch(i){n(i)}}var v="caffeinationSession",ae="legacySessionCutoff",Ge=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,x="/usr/bin/caffeinate",Ye=5e3,Ve=5e3,ze=50,qe=500,Xe=40,se=40,Ze=25;function L(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function F(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function j(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function Qe(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function ue(e,t,n){return new Promise((i,r)=>{(0,E.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ye,maxBuffer:8*1024*1024},(o,s,f)=>{o&&!(n&&o.code===1&&!s.trim()&&!f.trim())?r(o):!o&&!s.trim()?r(new Error(f.trim()||"Cannot read the macOS process table")):i(s)})})}async function fe(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await ue([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let r of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(r);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function et(e){return(await ue(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(e){let t=await fe(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function de(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function le(){return Number(process.hrtime.bigint()/1000000n)}function pe({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return le()-e}function R(e){return e.durationSeconds===null?!1:(pe(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function tt(e){let t=pe(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function $(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function D(e){return e.code==="ENOENT"}async function U(e){await(0,u.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,h.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,ce.randomUUID)(),r=(0,h.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,s=!1,f,c=0;await(0,u.mkdir)(r,{mode:448});try{await(0,u.writeFile)((0,h.join)(r,o),JSON.stringify(n),{mode:384});let a=Date.now()+Ve;for(;!s;){if(Date.now()>=a)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(r,t),s=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,u.readdir)(t);if(y.length===0){await(0,u.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let A=(0,h.join)(t,y[0]),P=JSON.parse(await(0,u.readFile)(A,"utf8"));if(!P||!Number.isSafeInteger(P.pid)||P.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let V=`${y[0]}:${(await(0,u.stat)(A)).mtimeMs}`;if(c=V===f?c+1:0,f=V,c>=Xe||!$(P,await C(P.pid))){await(0,u.unlink)(A),await(0,u.rmdir)(t);continue}}catch(y){if(!D(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,N.setTimeout)(ze)}}let l=(0,h.join)(t,o),d=setInterval(()=>{let w=new Date;(0,u.utimes)(l,w,w).catch(()=>{})},qe);try{return await e()}finally{clearInterval(d)}}finally{s?(await(0,u.unlink)((0,h.join)(t,o)).catch(a=>{if(!D(a))throw a}),await(0,u.rmdir)(t).catch(a=>{if(!D(a)&&a.code!=="ENOTEMPTY")throw a})):await(0,u.rm)(r,{recursive:!0,force:!0})}}async function J(e){let t=await m.LocalStorage.getItem(v);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===x&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:L(i.reason),prevention:j(i.prevention)})}catch{}if(n){let i=n.pid,r=e?e.find(({pid:o})=>o===i):await C(i);$(n,r)||(n=void 0)}return n||await m.LocalStorage.removeItem(v),n}async function nt(){let e=Number(await m.LocalStorage.getItem(ae));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(ae,String(t)),t}async function it(e,t,{strict:n=!1}={}){let i=await nt(),r=[];for(let o of e){if(o.executable!==x||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=i)continue;let f=await et(o.pid).catch(l=>{if(n)throw l;return null});if(f===null)return;let c=Ge.exec(f??"");if(!c)continue;let a=c[1]==="t"?s+Number(c[2])*1e3:null;r.push({...o,endsAt:a})}return r.length===1?r[0]:void 0}function B(e,t,n){let i=e?tt(e):0,r=e?.reason;return{sessionId:e?de(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:r?.kind==="for"&&i!==0?{...r,endsAt:new Date(Date.parse(r.endsAt)+i).toISOString()}:r,prevention:e?.prevention,...n&&{legacySession:n}}}async function O(){let e=await fe(),t=await J(e);if(t&&R(t))return await K(R),O();let n=await it(e,t),i=e.filter(({executable:r,pid:o})=>(r===x||r==="caffeinate")&&o!==t?.pid).length;return B(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function H(e,t=B(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function me(e,t){return{stopped:e,state:e?await H(t):await t()}}async function K(e=()=>!0){let t=await J();if(!t||!e(t))return!1;let n=!1;if($(t,await C(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<se&&$(t,await C(t.pid));i++){if(i===se-1)throw new Error("Coffee's caffeinate process did not stop");await(0,N.setTimeout)(Ze)}}return await m.LocalStorage.removeItem(v),n}function we(){return U(O)}function ye(e){return U(async()=>me(await K(t=>de(t)===e),O))}async function Se(e,t,n){let i=b(e),r=i===null?void 0:F(t);return U(async()=>{if(n?.onlyIfStopped){let d=await J();if(d&&!R(d))return}await K();let o=Date.now(),s=e,f=i;r!==void 0&&(f=Math.max(1,Math.ceil((r-o)/1e3)),s=e.map((d,w)=>e[w-1]==="-t"?String(f):d));let c=le(),a=(0,E.spawn)(x,s,{detached:!0,stdio:"ignore"});await new Promise((d,w)=>{a.once("error",w),a.once("spawn",d)});let l;try{let d=a.pid===void 0?void 0:await C(a.pid);if(!d||d.executable!==x||d.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...d,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:f,reason:t,prevention:Qe(e,f!==null)},await m.LocalStorage.setItem(v,JSON.stringify(l)),a.unref()}catch(d){throw a.kill("SIGTERM"),await m.LocalStorage.removeItem(v),d}return n?.allowScreenSaver&&oe(l),H(O,B(l,null))})}var rt="/usr/bin/pmset",ot=5e3;function at(){if(process.platform==="win32")return null;let e=Number((0,T.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function st(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function ct(){return new Promise((e,t)=>{(0,ge.execFile)(rt,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:ot},(n,i)=>{if(n)return t(n);try{e(st(i))}catch(r){t(r)}})})}function ut(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function he(){let e=at();if(e===null)return;let t;try{t=await ct()}catch(i){console.error("Cannot read the battery state:",i);return}let{ignoreBatteryLimitOnPower:n}=(0,T.getPreferenceValues)();return ut(e,t,!!n)?e:void 0}function be(e){return`Coffee stopped: battery below ${e}%`}function W(e){return`Coffee not started: battery below ${e}%`}var sn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],cn={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Ie="caffeinationReason";async function ft(e,t){await p.LocalStorage.setItem(Ie,JSON.stringify({sessionId:e,...t}))}async function dt(e){let t=await p.LocalStorage.getItem(Ie);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?L(n.reason):void 0,prevention:"prevention"in n?j(n.prevention):void 0}}catch{return{}}}async function lt(){if(process.platform!=="win32")return we();let e=await ne();return{...e,...e.isManaged?await dt(e.sessionId):{}}}async function ve(e,t,n,i,r){let o=await he();if(o!==void 0){if(r?.automatic)return{sessionId:null,batteryRefusal:W(o)};let d=await mt(await lt())?be(o):W(o),w=Ce(e);return t&&await(0,p.showHUD)(d),await w,{sessionId:null,batteryRefusal:d}}r?.pauseRunningSchedule&&await pt();let s=n?.split(/\s+/).filter(Boolean)??[],f=b(s),c;if(process.platform==="win32"){let l=await te(n,f===null?void 0:F(i));await ft(l.sessionId,{reason:i,prevention:l.prevention}),c=l}else{let l=await _(),d=await Se(yt(l,f!==null,s),i,{allowScreenSaver:l.preventDisplay&&l.allowScreenSaver,onlyIfStopped:r?.onlyIfStopped});if(!d)return{sessionId:null};c={sessionId:d.sessionId,prevention:d.prevention}}let a=Ce(e);return t&&await(0,p.showHUD)(t),await a,c}async function pt(){let e=await gt();if(!(!e||!bt(e)||!e.IsRunning))return await ht("decaffeinate",e),e}async function mt(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await ye(e.sessionId);return t&&await wt(e.reason?.kind==="schedule"?e.reason.day:Y(new Date().getDay()).toLowerCase()),t}async function wt(e){let t=ke(await p.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await p.LocalStorage.setItem(e,JSON.stringify(t)))}async function Ce(e){let t=[];e.menubar&&t.push(Pe("index",{})),e.status&&t.push(Pe("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function Pe(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function yt(e,t,n){let i=[];e.preventDisplay&&i.push("d"),e.preventDisk&&i.push("m"),e.preventSystem&&i.push("i"),e.preventSleepOnAC&&i.push("s");let r=[];return(t?e.preventDisplay:i.length===0)&&r.push("-u"),i.length>0&&r.push(`-${i.join("")}`),r.push(...n),r}function G(){return process.platform==="win32"?"PC":"Mac"}function St({display:e,system:t,systemOnAC:n}){let i="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return t?void 0:`it isn't keeping your PC awake ${e?"because Prevent system sleep is off for this session":i}`;if(!(e||t))return n?`it keeps your Mac awake only on AC power ${i}`:`it isn't keeping your Mac awake ${i}`}function xe(e,t){let n=t&&St(t);return n?`Coffee is active ${e}, but ${n}`:t?`${G()} will stay awake ${e}`:`Coffee is active ${e}`}function Y(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function gt(){let t=Y(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return ke(n)}function ke(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function ht(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function bt(e){let n=Y(new Date().getDay()).toLowerCase();return e.day===n}var Ct=async e=>({message:`Keep your ${G()} awake until ${Ee($e(e.dateTime))}?`});async function _e(e){let t=$e(e.dateTime),n=Math.ceil((t.getTime()-Date.now())/1e3),{prevention:i,batteryRefusal:r}=await ve({menubar:!0,status:!0},void 0,`-t ${n}`,{kind:"until",until:t.toISOString()});return r?{caffeinated:!1,message:r}:{caffeinated:!0,until:t.toISOString(),durationSeconds:n,message:xe(`until ${Ee(t)}`,i)}}function $e(e){let t=new Date(e);if(!e?.trim()||Number.isNaN(t.getTime()))throw new Error("dateTime must be a valid ISO 8601 date and time");if(t.getTime()<=Date.now())throw new Error("dateTime must be in the future");return t}function Ee(e){return e.toLocaleString(void 0,{dateStyle:"medium",timeStyle:"short"})}0&&(module.exports={confirmation});
