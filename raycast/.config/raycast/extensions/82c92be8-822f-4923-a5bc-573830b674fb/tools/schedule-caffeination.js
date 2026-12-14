"use strict";var R=Object.defineProperty;var De=Object.getOwnPropertyDescriptor;var Ae=Object.getOwnPropertyNames;var Te=Object.prototype.hasOwnProperty;var Re=(e,t)=>{for(var n in t)R(e,n,{get:t[n],enumerable:!0})},Ne=(e,t,n,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let i of Ae(t))!Te.call(e,i)&&i!==n&&R(e,i,{get:()=>t[i],enumerable:!(a=De(t,i))||a.enumerable});return e};var Oe=e=>Ne(R({},"__esModule",{value:!0}),e);var ut={};Re(ut,{default:()=>ct});module.exports=Oe(ut);var Me=require("@raycast/api");var C=require("@raycast/api");async function q(e){let t=["monday","tuesday","wednesday","thursday","friday","saturday","sunday"],n=e.toLowerCase(),a=/(\d{2}:\d{2})/g,i=n.match(a);if(!i||i.length<2)return await(0,C.showToast)({style:C.Toast.Style.Failure,title:"Enter both a start and end time",message:"Example: Monday from 09:00 to 17:00"}),null;let[o,r]=i,f=t.filter(s=>n.includes(s));return n.includes("except")?f.length===0?(await(0,C.showToast)({style:C.Toast.Style.Failure,title:"Enter the days to exclude",message:"Example: Every day except Saturday and Sunday from 09:00 to 17:00"}),null):{days:t.filter(c=>!f.includes(c)),from:o,to:r}:{days:f.length>0?f:t,from:o,to:r}}var p=require("@raycast/api");var ae=require("@raycast/api");var z=require("@raycast/api"),X=require("path"),Z=require("fs/promises"),Q=require("child_process");async function h(e,...t){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,X.join)(z.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,Z.chmod)(n,"755"),new Promise((a,i)=>{let o=(0,Q.spawn)(n,[e],{stdio:["pipe","pipe","pipe"]}),r=[],f=[];o.stdout?.setEncoding("utf8"),o.stderr?.setEncoding("utf8"),o.stdout?.on("data",u=>{r.push(u)}),o.stderr?.on("data",u=>{f.push(u)}),o.on("exit",u=>{if(u===0)try{let s=r.join("").trim();s.length!=0?a(JSON.parse(s)):a(null)}catch(s){let c=new v("Failed to deserialize result from JSON: "+s.message);c.stdout=r.join("").trim(),c.stderr=f.join("").trim(),i(c)}else{let s=new v(f.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=f.join("").trim(),i(s)}}),o.on("error",u=>{i(u)});try{let u=JSON.stringify(t);o.stdin.write(u),o.stdin.end()}catch(u){i(new v("Failed to serialize input to JSON: "+u.message))}})}var g={start_caffeinate:async e=>await h("start_caffeinate",e),start_caffeinate_worker:async e=>await h("start_caffeinate_worker",e),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async e=>await h("stop_caffeinate_if_matches",e),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},ee=g.start_caffeinate,lt=g.start_caffeinate_worker,Le=g.stop_caffeinate,te=g.stop_caffeinate_if_matches,pt=g.is_caffeinate_running,ne=g.get_caffeinate_state,Fe=g.list_processes;var v=class extends Error{constructor(t){super(t),this.name="RustError"}};function je(e,t=Date.now()){if(!Number.isSafeInteger(e)||e<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(t+e*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return e}function I(e){let t=null;for(let n=0;n<e.length;n++){let a=e[n];if(!a.startsWith("-")||!a.includes("t"))continue;if(a!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(t!==null)throw new Error("Specify the caffeination timeout only once");let i=e[++n];if(i===void 0||!/^\d+$/.test(i))throw new Error("The caffeination timeout must be a positive whole number of seconds");t=je(Number(i))}return t}function Ue(e){let t=I(e?.trim().split(/\s+/).filter(Boolean)??[]),n=null,a=null;if(e){let i=/-w\s+(\d+)/.exec(e);i&&(n=parseInt(i[1],10));let o=/-wh\s+(\d+)/.exec(e);o&&(a=parseInt(o[1],10))}return{durationSeconds:t,pid:n,windowHandle:a}}async function ie(e,t){let{durationSeconds:n,pid:a,windowHandle:i}=Ue(e),{preventDisplay:o,preventSystem:r}=(0,ae.getPreferenceValues)();return{sessionId:await ee({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:t??null,pid:a,windowHandle:i}),prevention:{display:o,system:r,systemOnAC:!1}}}async function oe(e){return await te(e)}async function se(){let e=await ne();return{isRunning:e.running,isManaged:e.running,sessionId:e.running?e.sessionId??null:null,externalCount:null,totalSeconds:e.durationSeconds??null,startTime:e.startTime==null?null:e.startTime*1e3}}var w=require("@raycast/api"),_=require("node:child_process"),pe=require("node:crypto"),d=require("node:fs/promises"),b=require("node:path"),O=require("node:timers/promises");var re=require("node:child_process"),ce=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,He=`ObjC.import("Foundation");
${ce}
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
}`,We=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,Ge=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${ce}
${Je}
${We}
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
}`,Ke=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function ue({pid:e,createdAt:t}){let n=a=>console.error("Cannot watch for the screen saver:",a);try{let a=(0,re.spawn)("/bin/sh",["-c",Ke,"coffee-screen-saver",String(e),t],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:He,COFFEE_DECISION:Ge}});a.once("error",n),a.unref()}catch(a){n(a)}}var $="caffeinationSession",fe="legacySessionCutoff",Be=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,E="/usr/bin/caffeinate",Ye=5e3,Ve=5e3,qe=50,ze=500,Xe=40,de=40,Ze=25;function L(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if(t.kind==="while"&&typeof t.appName=="string")return{kind:"while",appName:t.appName};if(t.kind==="for"&&typeof t.endsAt=="string"&&Number.isFinite(Date.parse(t.endsAt)))return{kind:"for",endsAt:t.endsAt};if(t.kind==="until"&&typeof t.until=="string"&&Number.isFinite(Date.parse(t.until)))return{kind:"until",until:t.until};if(t.kind==="schedule"&&typeof t.day=="string"&&typeof t.from=="string"&&typeof t.to=="string"){let n=t.endsAt,a=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:t.day,from:t.from,to:t.to,...a&&{endsAt:n}}}}function F(e){let t=e?.kind==="until"?e.until:e?.kind==="schedule"?e.endsAt:void 0,n=t===void 0?NaN:Date.parse(t);return Number.isFinite(n)?n:void 0}function j(e){if(!e||typeof e!="object")return;let{display:t,system:n,systemOnAC:a}=e;if(!(typeof t!="boolean"||typeof n!="boolean"||typeof a!="boolean"))return{display:t,system:n,systemOnAC:a}}function Qe(e,t){let n=new Set(e.filter(a=>/^-[dimsu]+$/.test(a)).flatMap(a=>[...a.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||t&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function me(e,t,n){return new Promise((a,i)=>{(0,_.execFile)("/bin/ps",e,{encoding:"utf8",env:t,timeout:Ye,maxBuffer:8*1024*1024},(o,r,f)=>{o&&!(n&&o.code===1&&!r.trim()&&!f.trim())?i(o):!o&&!r.trim()?i(new Error(f.trim()||"Cannot read the macOS process table")):a(r)})})}async function we(e){let t=e===void 0?["-axww"]:["-ww","-p",String(e)],n=await me([...t,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},e!==void 0);if(!n.trim())return[];let a=[];for(let i of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(i);if(!o)throw new Error("Cannot read the macOS process table");a.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return a}async function et(e){return(await me(["-ww","-p",String(e),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function x(e){let t=await we(e);if(t.some(n=>n.pid!==e))throw new Error("Unexpected process in macOS PID inspection");return t[0]}function ye(e){return JSON.stringify([e.pid,e.uid,e.createdAt,e.executable,e.startedAt])}function Se(){return Number(process.hrtime.bigint()/1000000n)}function he({monotonicStartMs:e,reason:t}){if(!(t?.kind==="until"||t?.kind==="schedule"||e===void 0))return Se()-e}function le(e){return e.durationSeconds===null?!1:(he(e)??Date.now()-e.startedAt)>=e.durationSeconds*1e3}function tt(e){let t=he(e);return t===void 0?0:Math.round((Date.now()-e.startedAt-t)/1e3)*1e3}function k(e,t){return!!(t&&e.pid===t.pid&&e.uid===t.uid&&e.createdAt===t.createdAt&&e.executable===t.executable)}function N(e){return e.code==="ENOENT"}async function U(e){await(0,d.mkdir)(w.environment.supportPath,{recursive:!0});let t=(0,b.join)(w.environment.supportPath,"caffeination.lock"),n=await x(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let a=(0,pe.randomUUID)(),i=(0,b.join)(w.environment.supportPath,`caffeination-${a}.lock`),o=`owner-${a}.json`,r=!1,f,u=0;await(0,d.mkdir)(i,{mode:448});try{await(0,d.writeFile)((0,b.join)(i,o),JSON.stringify(n),{mode:384});let s=Date.now()+Ve;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,d.rename)(i,t),r=!0}catch(m){if(!["EEXIST","ENOTEMPTY"].includes(m.code??""))throw m;try{let y=await(0,d.readdir)(t);if(y.length===0){await(0,d.rmdir)(t);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let T=(0,b.join)(t,y[0]),P=JSON.parse(await(0,d.readFile)(T,"utf8"));if(!P||!Number.isSafeInteger(P.pid)||P.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let V=`${y[0]}:${(await(0,d.stat)(T)).mtimeMs}`;if(u=V===f?u+1:0,f=V,u>=Xe||!k(P,await x(P.pid))){await(0,d.unlink)(T),await(0,d.rmdir)(t);continue}}catch(y){if(!N(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,O.setTimeout)(qe)}}let c=(0,b.join)(t,o),l=setInterval(()=>{let m=new Date;(0,d.utimes)(c,m,m).catch(()=>{})},ze);try{return await e()}finally{clearInterval(l)}}finally{r?(await(0,d.unlink)((0,b.join)(t,o)).catch(s=>{if(!N(s))throw s}),await(0,d.rmdir)(t).catch(s=>{if(!N(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,d.rm)(i,{recursive:!0,force:!0})}}async function ge(e){let t=await w.LocalStorage.getItem($);if(!t)return;let n;try{let a=JSON.parse(t);a.version===1&&Number.isSafeInteger(a.pid)&&a.pid>0&&a.uid===process.getuid?.()&&a.executable===E&&typeof a.createdAt=="string"&&Number.isFinite(a.startedAt)&&(a.monotonicStartMs===void 0||Number.isFinite(a.monotonicStartMs))&&(a.durationSeconds===null||Number.isSafeInteger(a.durationSeconds)&&a.durationSeconds>0)&&(n={...a,reason:L(a.reason),prevention:j(a.prevention)})}catch{}if(n){let a=n.pid,i=e?e.find(({pid:o})=>o===a):await x(a);k(n,i)||(n=void 0)}return n||await w.LocalStorage.removeItem($),n}async function nt(){let e=Number(await w.LocalStorage.getItem(fe));if(Number.isFinite(e)&&e>0)return e;let t=Date.now();return await w.LocalStorage.setItem(fe,String(t)),t}async function at(e,t,{strict:n=!1}={}){let a=await nt(),i=[];for(let o of e){if(o.executable!==E||o.uid!==process.getuid?.()||o.pid===t?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=a)continue;let f=await et(o.pid).catch(c=>{if(n)throw c;return null});if(f===null)return;let u=Be.exec(f??"");if(!u)continue;let s=u[1]==="t"?r+Number(u[2])*1e3:null;i.push({...o,endsAt:s})}return i.length===1?i[0]:void 0}function H(e,t,n){let a=e?tt(e):0,i=e?.reason;return{sessionId:e?ye(e):null,isRunning:!!e||!!t,isManaged:!!e,externalCount:t,totalSeconds:e?.durationSeconds??null,startTime:e?e.startedAt+a:null,reason:i?.kind==="for"&&a!==0?{...i,endsAt:new Date(Date.parse(i.endsAt)+a).toISOString()}:i,prevention:e?.prevention,...n&&{legacySession:n}}}async function M(){let e=await we(),t=await ge(e);if(t&&le(t))return await G(le),M();let n=await at(e,t),a=e.filter(({executable:i,pid:o})=>(i===E||i==="caffeinate")&&o!==t?.pid).length;return H(t,a,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function J(e,t=H(void 0,null)){try{return await e()}catch(n){return console.error("Cannot read Coffee's state:",n),t}}async function W(e,t){return{stopped:e,state:e?await J(t):await t()}}async function G(e=()=>!0){let t=await ge();if(!t||!e(t))return!1;let n=!1;if(k(t,await x(t.pid))){if(!e(t))return!1;try{process.kill(t.pid,"SIGTERM"),n=!0}catch(a){if(a.code!=="ESRCH")throw a}for(let a=0;a<de&&k(t,await x(t.pid));a++){if(a===de-1)throw new Error("Coffee's caffeinate process did not stop");await(0,O.setTimeout)(Ze)}}return await w.LocalStorage.removeItem($),n}function be(){return U(M)}function Ce(e){return U(async()=>W(await G(t=>ye(t)===e&&t.reason?.kind==="schedule"),M))}async function Ie(e,t,n){let a=I(e),i=a===null?void 0:F(t);return U(async()=>{await G();let o=Date.now(),r=e,f=a;i!==void 0&&(f=Math.max(1,Math.ceil((i-o)/1e3)),r=e.map((l,m)=>e[m-1]==="-t"?String(f):l));let u=Se(),s=(0,_.spawn)(E,r,{detached:!0,stdio:"ignore"});await new Promise((l,m)=>{s.once("error",m),s.once("spawn",l)});let c;try{let l=s.pid===void 0?void 0:await x(s.pid);if(!l||l.executable!==E||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");c={...l,version:1,startedAt:o,monotonicStartMs:u,durationSeconds:f,reason:t,prevention:Qe(e,f!==null)},await w.LocalStorage.setItem($,JSON.stringify(c)),s.unref()}catch(l){throw s.kill("SIGTERM"),await w.LocalStorage.removeItem($),l}return n?.allowScreenSaver&&ue(c),J(M,H(c,null))})}var Lt=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],Ft={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},Pe="caffeinationReason";async function it(e,t){await p.LocalStorage.setItem(Pe,JSON.stringify({sessionId:e,...t}))}async function ot(e){let t=await p.LocalStorage.getItem(Pe);if(!t||!e)return{};try{let n=JSON.parse(t);return!n||typeof n!="object"||!("sessionId"in n)||n.sessionId!==e?{}:{reason:"reason"in n?L(n.reason):void 0,prevention:"prevention"in n?j(n.prevention):void 0}}catch{return{}}}async function D(){if(process.platform!=="win32")return be();let e=await se();return{...e,...e.isManaged?await ot(e.sessionId):{}}}async function ve(e,t,n,a){let i=n?.split(/\s+/).filter(Boolean)??[],o=I(i),r;if(process.platform==="win32"){let u=await ie(n,o===null?void 0:F(a));await it(u.sessionId,{reason:a,prevention:u.prevention}),r=u}else{let{preventDisplay:u,allowScreenSaver:s}=(0,p.getPreferenceValues)(),{sessionId:c,prevention:l}=await Ie(st(o!==null,i),a,{allowScreenSaver:u&&s});r={sessionId:c,prevention:l}}let f=$e(e);return t&&await(0,p.showHUD)(t),await f,r}async function K(e,t){let n;if(process.platform==="win32"){let a=await D();if(a.sessionId!==t||a.reason?.kind!=="schedule")return{stopped:!1,state:a};let i=await oe(t);n=await W(i,D)}else n=await Ce(t);return n.stopped&&await $e(e),n}async function $e(e){let t=[];e.menubar&&t.push(xe("index",{})),e.status&&t.push(xe("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(t)}async function xe(e,t){try{await(0,p.launchCommand)({name:e,type:p.LaunchType.Background,context:t})}catch{}}function st(e,t){let n=(0,p.getPreferenceValues)(),a=[];n.preventDisplay&&a.push("d"),n.preventDisk&&a.push("m"),n.preventSystem&&a.push("i"),n.preventSleepOnAC&&a.push("s");let i=[];return(e?n.preventDisplay:a.length===0)&&i.push("-u"),a.length>0&&i.push(`-${a.join("")}`),i.push(...t),i}function B(e){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][e]}async function Ee(){let t=B(new Date().getDay()).toLowerCase(),n=await p.LocalStorage.getItem(t);return Y(n)}function Y(e){if(typeof e=="string")try{let t=JSON.parse(e);if(!t||typeof t!="object"||Array.isArray(t))return;let n=t;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}function ke(e,t){return e===void 0||t===void 0?e===t:e.day===t.day&&e.from===t.from&&e.to===t.to&&e.IsManuallyDecafed===t.IsManuallyDecafed&&e.IsRunning===t.IsRunning}var S=require("@raycast/api");var Kt=120*1e3;async function A(e){let t=Y(await S.LocalStorage.getItem(e.day));return ke(t&&{...t,IsRunning:e.IsRunning},e)}async function rt(e){if(!e||Object.keys(e).length===0)return!1;let t=new Date,[n,a]=e.from.split(":").map(Number),[i,o]=e.to.split(":").map(Number),r=t.getHours(),f=t.getMinutes(),u=(r>n||r===n&&f>=a)&&(r<i||r===i&&f<o),s=await D();if(u===!1&&e.IsRunning===!0){let c=s.reason;return s.sessionId&&c?.kind==="schedule"&&c.day===e.day&&(c.from===e.from&&c.to===e.to||await A(e))&&await K({menubar:!0,status:!1},s.sessionId),await A(e)&&(e.IsRunning=!1,await S.LocalStorage.setItem(e.day,JSON.stringify(e))),!1}if(u===!0&&(!e.IsRunning||!s.isManaged)){let c=new Date(t);c.setHours(i,o,0,0);let l=Math.ceil((c.getTime()-t.getTime())/1e3);if(!await A(e))return!1;let{sessionId:m}=await ve({menubar:!0,status:!0},void 0,`-t ${l}`,{kind:"schedule",day:e.day,from:e.from,to:e.to,endsAt:c.toISOString()});return await A(e)?(e.IsRunning=!0,await S.LocalStorage.setItem(e.day,JSON.stringify(e)),!0):(m&&await K({menubar:!0,status:!0},m),!1)}return u&&s.isManaged}async function _e(){let e=await Ee();return e===void 0||e.IsManuallyDecafed?!1:await rt(e)}async function ct(e){let t=await q(e.schedule);if(!t)throw new Error("Invalid schedule format. Please specify days and time range (HH:MM).");let{days:n,from:a,to:i}=t,o=n.map(c=>({day:c,from:a,to:i,IsManuallyDecafed:!1,IsRunning:!1})),f=B(new Date().getDay()).toLowerCase(),u=await _e();for(let c of o)f===c.day&&(c.IsRunning=u),await Me.LocalStorage.setItem(c.day,JSON.stringify(c));return`Caffeination scheduled for ${n.map(c=>c.charAt(0).toUpperCase()+c.slice(1)).join(", ")} from ${a} to ${i}`}
