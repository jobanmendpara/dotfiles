"use strict";var R=Object.defineProperty;var Oe=Object.getOwnPropertyDescriptor;var Ae=Object.getOwnPropertyNames;var Te=Object.prototype.hasOwnProperty;var Me=(e,t)=>{for(var n in t)R(e,n,{get:t[n],enumerable:!0})},Re=(e,t,n,i)=>{if(t&&typeof t=="object"||typeof t=="function")for(let r of Ae(t))!Te.call(e,r)&&r!==n&&R(e,r,{get:()=>t[r],enumerable:!(i=Oe(t,r))||i.enumerable});return e};var De=e=>Re(R({},"__esModule",{value:!0}),e);var bt={};Me(bt,{default:()=>Ee});module.exports=De(bt);var w=require("@raycast/api");var p=require("@raycast/api");var k=require("@raycast/api");async function _(){let e=(0,k.getPreferenceValues)(),t=await k.LocalStorage.allItems(),n=i=>t[`sleepOption.${i}`]??e[i];return{preventDisplay:n("preventDisplay"),allowScreenSaver:n("allowScreenSaver"),preventSystem:n("preventSystem"),preventDisk:n("preventDisk"),preventSleepOnAC:e.preventSleepOnAC}}var z=require("@raycast/api"),q=require("path"),X=require("fs/promises"),Z=require("child_process");async function g(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,q.join)(z.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,X.chmod)(n,"755"),new Promise((i,r)=>{let a=(0,Z.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),o=[],f=[];a.stdout?.setEncoding("utf8"),a.stderr?.setEncoding("utf8"),a.stdout?.on("data",c=>{o.push(c)}),a.stderr?.on("data",c=>{f.push(c)}),a.on("exit",c=>{if(c===0)try{let s=o.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let l=new v("Failed to deserialize result from JSON: "+s.message);l.stdout=o.join("").trim(),l.stderr=f.join("").trim(),r(l)}else{let s=new v(f.join("").trim()||o.join("").trim()||"Could not get any data");s.stdout=o.join("").trim(),s.stderr=f.join("").trim(),r(s)}}),a.on("error",c=>{r(c)});try{let c=JSON.stringify(t);a.stdin.write(c),a.stdin.end()}catch(c){r(new v("Failed to serialize input to JSON: "+c.message))}})}var h={start_caffeinate:async e=>await g("start_caffeinate",e),start_caffeinate_worker:async e=>await g("start_caffeinate_worker",e),stop_caffeinate:async()=>await g("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await g("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await g("is_caffeinate_running"),get_caffeinate_state:async()=>await g("get_caffeinate_state"),list_processes:async()=>await g("list_processes")},Q=h.start_caffeinate,It=h.start_caffeinate_worker,Ne=h.stop_caffeinate,Le=h.stop_caffeinate_if_matches,vt=h.is_caffeinate_running,ee=h.get_caffeinate_state,Fe=h.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function te(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function ne({hours:e=0,minutes:t=0,seconds:n=0},i=Date.now()){if(![e,t,n].every(r=>Number.isSafeInteger(r)&&r>=0))throw new Error("Please ensure all arguments are non-negative whole numbers within the supported range");return te(e*3600+t*60+n,i)}function C(e){let t=null;for(let n=0;n<e.length;n++){let i=e[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let r=e[++n];if(r===void 0||!/^\d+$/.test(r))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=te(Number(r))}return t}function je(e){let t=C(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(e){let r=/-w\s+(\d+)/.exec(e);r&&(n=parseInt(r[1],10));let a=/-wh\s+(\d+)/.exec(e);a&&(i=parseInt(a[1],10))}return{durationSeconds:t,pid:n,windowHandle:i}}async function ie(e,t){let{durationSeconds:n,pid:i,windowHandle:r}=je(e),{preventDisplay:a,preventSystem:o}=await _();return{sessionId:await Q({preventDisplay:a,preventSystem:o,durationSeconds:n,endsAt:t??null,pid:i,windowHandle:r}),prevention:{display:a,system:o,systemOnAC:!1}}}async function re(){let e=await ee();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var T=require("@raycast/api"),be=require("node:child_process");var m=require("@raycast/api"),O=require("node:child_process"),fe=require("node:crypto"),u=require("node:fs/promises"),b=require("node:path"),L=require("node:timers/promises");var ae=require("node:child_process"),oe=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ue=`ObjC.import("Foundation");
${oe}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Je=`function activeAssertions(byPid) {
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
}`,Be=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,He=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${oe}
${Je}
${Be}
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
done`;function se({pid:e,createdAt:t}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,ae.spawn)("/bin/sh",["-c",We,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ue,COFFEE_DECISION:He}});i.once("error",n),i.unref()}catch(i){n(i)}}var x="caffeinationSession",ce="legacySessionCutoff",Ke=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,$="/usr/bin/caffeinate",Ge=5e3,Ye=5e3,Ve=50,ze=500,qe=40,ue=40,Xe=25;function F(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...i&&{endsAt:n}}}}function j(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function U(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:i}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:t,system:n,systemOnAC:i}}function Ze(e,t){let n=new Set(e.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function de(e,t,n){return new Promise((i,r)=>{(0,O.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ge,maxBuffer:8*1024*1024},(a,o,f)=>{a&&!(n&&a.code===1&&!o.trim()&&!f.trim())?r(a):!a&&!o.trim()?r(new Error(f.trim()||"Cannot read the macOS process table")):i(o)})})}async function le(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await de([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let i=[];for(let r of n.trim().split(`
`)){let a=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(r);if(!a)throw new Error("Cannot read the macOS process table");i.push({pid:Number(a[1]),uid:Number(a[2]),createdAt:a[3].replace(/\s+/g," "),executable:a[4]})}return i}async function Qe(e){return(await de(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function P(e){let t=await le(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function pe(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function me(){return Number(process.hrtime.bigint()/1000000n)}function we({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return me()-e}function N(e){return e.durationSeconds===null?!1:(we(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function et(e){let t=we(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function E(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function D(e){return e.code==="ENOENT"}async function J(e){await(0,u.mkdir)(m.environment.supportPath,{recursive:!0});let t=(0,b.join)(m.environment.supportPath,"caffeination.lock"),n=await P(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,fe.randomUUID)(),r=(0,b.join)(m.environment.supportPath,`caffeination-${i}.lock`),a=`owner-${i}.json`,o=!1,f,c=0;await(0,u.mkdir)(r,{mode:448});try{await(0,u.writeFile)((0,b.join)(r,a),JSON.stringify(n),{mode:384});let s=Date.now()+Ye;for(;!o;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,u.rename)(r,t),o=!0}catch(y){if(!["EEXIST","ENOTEMPTY"].includes(y.code??""))throw y;try{let S=await(0,u.readdir)(t);if(S.length===0){await(0,u.rmdir)(t);continue}if(S.length!==1||!/^owner-[\w-]+\.json$/.test(S[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let M=(0,b.join)(t,S[0]),I=JSON.parse(await(0,u.readFile)(M,"utf8"));if(!I||!Number.isSafeInteger(I.pid)||I.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let V=`${S[0]}:${(await(0,u.stat)(M)).mtimeMs}`;if(c=V===f?c+1:0,f=V,c>=qe||!E(I,await P(I.pid))){await(0,u.unlink)(M),await(0,u.rmdir)(t);continue}}catch(S){if(!D(S)&&S.code!=="ENOTEMPTY")throw S;continue}await(0,L.setTimeout)(Ve)}}let l=(0,b.join)(t,a),d=setInterval(()=>{let y=new Date;(0,u.utimes)(l,y,y).catch(()=>{})},ze);try{return await e()}finally{clearInterval(d)}}finally{o?(await(0,u.unlink)((0,b.join)(t,a)).catch(s=>{if(!D(s))throw s}),await(0,u.rmdir)(t).catch(s=>{if(!D(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,u.rm)(r,{recursive:!0,force:!0})}}async function B(e){let t=await m.LocalStorage.getItem(x);if(!t)return;let n;try{let i=JSON.parse(t);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===$&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:F(i.reason),prevention:U(i.prevention)})}catch{}if(n){let i=n.pid,r=e?e.find(({pid:a})=>a===i):await P(i);E(n,r)||(n=void 0)}return n||await m.LocalStorage.removeItem(x),n}async function tt(){let e=Number(await m.LocalStorage.getItem(ce));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await m.LocalStorage.setItem(ce,String(t)),t}async function nt(e,t,{strict:n=!1}={}){let i=await tt(),r=[];for(let a of e){if(a.executable!==$||a.uid!==process.getuid?.()||a.pid===t?.pid)continue;let o=Date.parse(`${a.createdAt} UTC`);if(!Number.isFinite(o)||o>=i)continue;let f=await Qe(a.pid).catch(l=>{if(n)throw l;return null});if(f===null)return;let c=Ke.exec(f??"");if(!c)continue;let s=c[1]==="t"?o+Number(c[2])*1e3:null;r.push({...a,endsAt:s})}return r.length===1?r[0]:void 0}function H(e,t,n){let i=e?et(e):0,r=e?.reason;return{sessionId:e?pe(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+i:null,reason:r?.kind==="for"&&i!==0?{...r,endsAt:new Date(Date.parse(r.endsAt)+i).toISOString()}:r,prevention:e?.prevention,...n&&{legacySession:n}}}async function A(){let e=await le(),t=await B(e);if(t&&N(t))return await K(N),A();let n=await nt(e,t),i=e.filter(({executable:r,pid:a})=>(r===$||r==="caffeinate")&&a!==t?.pid).length;return H(t,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function W(e,t=H(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function ye(e,t){return{stopped:e,state:e?await W(t):await t()}}async function K(e=()=>!0){let t=await B();if(!t||!e(t))return!1;let n=!1;if(E(t,await P(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<ue&&E(t,await P(t.pid));i++){if(i===ue-1)throw new Error("Coffee's caffeinate process did not stop");await(0,L.setTimeout)(Xe)}}return await m.LocalStorage.removeItem(x),n}function Se(){return J(A)}function ge(e){return J(async()=>ye(await K(t=>pe(t)===e),A))}async function he(e,t,n){let i=C(e),r=i===null?void 0:j(t);return J(async()=>{if(n?.onlyIfStopped){let d=await B();if(d&&!N(d))return}await K();let a=Date.now(),o=e,f=i;r!==void 0&&(f=Math.max(1,Math.ceil((r-a)/1e3)),o=e.map((d,y)=>e[y-1]==="-t"?String(f):d));let c=me(),s=(0,O.spawn)($,o,{detached:!0,stdio:"ignore"});await new Promise((d,y)=>{s.once("error",y),s.once("spawn",d)});let l;try{let d=s.pid===void 0?void 0:await P(s.pid);if(!d||d.executable!==$||d.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...d,version:1,startedAt:a,monotonicStartMs:c,durationSeconds:f,reason:t,prevention:Ze(e,f!==null)},await m.LocalStorage.setItem(x,JSON.stringify(l)),s.unref()}catch(d){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(x),d}return n?.allowScreenSaver&&se(l),W(A,H(l,null))})}var it="/usr/bin/pmset",rt=5e3;function at(){if(process.platform==="win32")return null;let e=Number((0,T.getPreferenceValues)().batteryLimit);return Number.isInteger(e)&&e>0&&e<100?e:null}function ot(e){let t=/Now drawing from '([^']+)'/.exec(e)?.[1];if(!t)throw new Error("Cannot read the battery state");let n=/^\s*-InternalBattery-\d+\b.*?\s(\d{1,3})%;/m.exec(e)?.[1];return{onPower:t!=="Battery Power",...n!==void 0&&{percent:Math.min(Number(n),100)}}}function st(){return new Promise((e,t)=>{(0,be.execFile)(it,["-g","batt"],{encoding:"utf8",env:{...process.env,LC_ALL:"C"},timeout:rt},(n,i)=>{if(n)return t(n);try{e(ot(i))}catch(r){t(r)}})})}function ct(e,t,n){return t.percent===void 0||t.percent>=e?!1:!t.onPower||!n}async function Ce(){let e=at();if(e===null)return;let t;try{t=await st()}catch(i){console.error("Cannot read the battery state:",i);return}let{ignoreBatteryLimitOnPower:n}=(0,T.getPreferenceValues)();return ct(e,t,!!n)?e:void 0}function Pe(e){return`Coffee stopped: battery below ${e}%`}function G(e){return`Coffee not started: battery below ${e}%`}var an=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],on={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},xe="caffeinationReason";async function ut(e,t){await p.LocalStorage.setItem(xe,JSON.stringify({sessionId:e,...t}))}async function ft(e){let t=await p.LocalStorage.getItem(xe);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?F(n.reason):void 0,prevention:"prevention"in n?U(n.prevention):void 0}}catch{return{}}}async function dt(){if(process.platform!=="win32")return Se();let e=await re();return{...e,...e.isManaged?await ft(e.sessionId):{}}}async function $e(e,t,n,i,r){let a=await Ce();if(a!==void 0){if(r?.automatic)return{sessionId:null,batteryRefusal:G(a)};let d=await pt(await dt())?Pe(a):G(a),y=Ie(e);return t&&await(0,p.showHUD)(d),await y,{sessionId:null,batteryRefusal:d}}r?.pauseRunningSchedule&&await lt();let o=n?.split(/\s+/).filter(Boolean)??[],f=C(o),c;if(process.platform==="win32"){let l=await ie(n,f===null?void 0:j(i));await ut(l.sessionId,{reason:i,prevention:l.prevention}),c=l}else{let l=await _(),d=await he(wt(l,f!==null,o),i,{allowScreenSaver:l.preventDisplay&&l.allowScreenSaver,onlyIfStopped:r?.onlyIfStopped});if(!d)return{sessionId:null};c={sessionId:d.sessionId,prevention:d.prevention}}let s=Ie(e);return t&&await(0,p.showHUD)(t),await s,c}async function lt(){let e=await yt();if(!(!e||!gt(e)||!e.IsRunning))return await St("decaffeinate",e),e}async function pt(e){if(!e.isManaged||!e.sessionId)return!1;let{stopped:t}=await ge(e.sessionId);return t&&await mt(e.reason?.kind==="schedule"?e.reason.day:Y(new Date().getDay()).toLowerCase()),t}async function mt(e){let t=_e(await p.LocalStorage.getItem(e));t?.IsRunning&&(t.IsRunning=!1,await p.LocalStorage.setItem(e,JSON.stringify(t)))}async function Ie(e){let t=[];e.menubar&&t.push(ve("index",{})),e.status&&t.push(ve("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function ve(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function wt(e,t,n){let i=[];e.preventDisplay&&i.push("d"),e.preventDisk&&i.push("m"),e.preventSystem&&i.push("i"),e.preventSleepOnAC&&i.push("s");let r=[];return(t?e.preventDisplay:i.length===0)&&r.push("-u"),i.length>0&&r.push(`-${i.join("")}`),r.push(...n),r}function ke(){return process.platform==="win32"?"PC":"Mac"}function Y(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function yt(){let t=Y(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return _e(n)}function _e(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function St(e,t){switch(e){case"caffeinate":{t.IsManuallyDecafed=!1,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}case"decaffeinate":{t.IsManuallyDecafed=!0,t.IsRunning=!1,await p.LocalStorage.setItem(t.day,JSON.stringify(t));break}default:break}}function gt(e){let n=Y(new Date().getDay()).toLowerCase();return e.day===n}async function ht({hours:e,minutes:t,seconds:n}){if(!(e||t||n)){await(0,w.showToast)(w.Toast.Style.Failure,"No values set for caffeinate length");return}let r;try{r=ne({hours:e?Number(e):void 0,minutes:t?Number(t):void 0,seconds:n?Number(n):void 0})}catch(o){await(0,w.showToast)(w.Toast.Style.Failure,o instanceof Error?o.message:String(o));return}let a=`${e?`${e}h`:""}${t?`${t}m`:""}${n?`${n}s`:""}`;await(0,w.closeMainWindow)({clearRootSearch:!0,popToRootType:w.PopToRootType.Immediate}),await $e({menubar:!0,status:!0},`Caffeinating your ${ke()} for ${a}`,`-t ${r}`,{kind:"for",endsAt:new Date(Date.now()+r*1e3).toISOString()})}async function Ee(e){try{await ht(e.arguments)}catch(t){await(0,w.showToast)(w.Toast.Style.Failure,"Failed to caffeinate",t instanceof Error?t.message:String(t))}}
