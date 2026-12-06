"use strict";var A=Object.defineProperty;var le=Object.getOwnPropertyDescriptor;var pe=Object.getOwnPropertyNames;var me=Object.prototype.hasOwnProperty;var we=(t,e)=>{for(var n in e)A(t,n,{get:e[n],enumerable:!0})},ye=(t,e,n,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of pe(e))!me.call(t,a)&&a!==n&&A(t,a,{get:()=>e[a],enumerable:!(i=le(e,a))||i.enumerable});return t};var Se=t=>ye(A({},"__esModule",{value:!0}),t);var Be={};we(Be,{default:()=>de});module.exports=Se(Be);var w=require("@raycast/api");var p=require("@raycast/api");var G=require("@raycast/api");var R=require("@raycast/api"),L=require("path"),F=require("fs/promises"),j=require("child_process");async function h(t,...e){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,L.join)(R.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,F.chmod)(n,"755"),new Promise((i,a)=>{let o=(0,j.spawn)(n,[t],{stdio:["pipe","pipe","pipe"]}),r=[],u=[];o.stdout?.on("data",c=>{r.push(c.toString())}),o.stderr?.on("data",c=>{u.push(c.toString())}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let d=new P("Failed to deserialize result from JSON: "+s.message);d.stdout=r.join("").trim(),d.stderr=u.join("").trim(),a(d)}else{let s=new P(u.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=u.join("").trim(),a(s)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(e);o.stdin.write(c),o.stdin.end()}catch(c){a(new P("Failed to serialize input to JSON: "+c.message))}})}var g={start_caffeinate:async t=>await h("start_caffeinate",t),start_caffeinate_worker:async t=>await h("start_caffeinate_worker",t),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async t=>await h("stop_caffeinate_if_matches",t),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},U=g.start_caffeinate,Ye=g.start_caffeinate_worker,he=g.stop_caffeinate,ge=g.stop_caffeinate_if_matches,ze=g.is_caffeinate_running,be=g.get_caffeinate_state,Ce=g.list_processes;var P=class extends Error{constructor(e){super(e),this.name="RustError"}};function J(t,e=Date.now()){if(!Number.isSafeInteger(t)||t<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(e+t*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return t}function W({hours:t=0,minutes:e=0,seconds:n=0},i=Date.now()){if(![t,e,n].every(a=>Number.isSafeInteger(a)&&a>=0))throw new Error("Please ensure all arguments are non-negative whole numbers within the supported range");return J(t*3600+e*60+n,i)}function C(t){let e=null;for(let n=0;n<t.length;n++){let i=t[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(e!==null)throw new Error("Specify the caffeination timeout only once");let a=t[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");e=J(Number(a))}return e}function ve(t){let e=C(t?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(t){let a=/-w\s+(\d+)/.exec(t);a&&(n=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(t);o&&(i=parseInt(o[1],10))}return{durationSeconds:e,pid:n,windowHandle:i}}async function H(t,e){let{durationSeconds:n,pid:i,windowHandle:a}=ve(t),{preventDisplay:o,preventSystem:r}=(0,G.getPreferenceValues)();return{sessionId:await U({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:e??null,pid:i,windowHandle:a}),prevention:{display:o,system:r,systemOnAC:!1}}}var m=require("@raycast/api"),E=require("node:child_process"),X=require("node:crypto"),f=require("node:fs/promises"),b=require("node:path"),D=require("node:timers/promises");var K=require("node:child_process"),B=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ie=`ObjC.import("Foundation");
${B}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Pe=`function activeAssertions(byPid) {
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
}`,_e=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${B}
${Pe}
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
}`,ke=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function V({pid:t,createdAt:e}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,K.spawn)("/bin/sh",["-c",ke,"coffee-screen-saver",String(t),e],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ie,COFFEE_DECISION:_e}});i.once("error",n),i.unref()}catch(i){n(i)}}var $="caffeinationSession",Y="legacySessionCutoff",Ee=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",xe=5e3,Ae=5e3,Te=50,De=500,Ne=40,z=40,Oe=25;function Z(t){if(!t||typeof t!="object"||Array.isArray(t))return;let e=t;if(e.kind==="while"&&typeof e.appName=="string")return{kind:"while",appName:e.appName};if(e.kind==="for"&&typeof e.endsAt=="string"&&Number.isFinite(Date.parse(e.endsAt)))return{kind:"for",endsAt:e.endsAt};if(e.kind==="until"&&typeof e.until=="string"&&Number.isFinite(Date.parse(e.until)))return{kind:"until",until:e.until};if(e.kind==="schedule"&&typeof e.day=="string"&&typeof e.from=="string"&&typeof e.to=="string"){let n=e.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:e.day,from:e.from,to:e.to,...i&&{endsAt:n}}}}function N(t){let e=t?.kind==="until"?t.until:t?.kind==="schedule"?t.endsAt:void 0,n=e===void 0?NaN:Date.parse(e);return Number.isFinite(n)?n:void 0}function Q(t){if(!t||typeof t!="object")return;let{display:e,system:n,systemOnAC:i}=t;if(!(typeof e!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:e,system:n,systemOnAC:i}}function Me(t,e){let n=new Set(t.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||e&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function ee(t,e,n){return new Promise((i,a)=>{(0,E.execFile)("/bin/ps",t,{encoding:"utf8",env:e,timeout:xe,maxBuffer:8*1024*1024},(o,r,u)=>{o&&!(n&&o.code===1&&!r.trim()&&!u.trim())?a(o):!o&&!r.trim()?a(new Error(u.trim()||"Cannot read the macOS process table")):i(r)})})}async function te(t){let e=t===void 0?["-axww"]:["-ww","-p",String(t)],n=await ee([...e,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},t!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Re(t){return(await ee(["-ww","-p",String(t),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function v(t){let e=await te(t);if(e.some(n=>n.pid!==t))throw new Error("Unexpected process in macOS PID inspection");return e[0]}function Le(t){return JSON.stringify([t.pid,t.uid,t.createdAt,t.executable,t.startedAt])}function ne(){return Number(process.hrtime.bigint()/1000000n)}function q({durationSeconds:t,monotonicStartMs:e,reason:n,startedAt:i}){return t===null?!1:(n?.kind==="until"||n?.kind==="schedule"||e===void 0?Date.now()-i:ne()-e)>=t*1e3}function k(t,e){return!!(e&&t.pid===e.pid&&t.uid===e.uid&&t.createdAt===e.createdAt&&t.executable===e.executable)}function T(t){return t.code==="ENOENT"}async function Fe(t){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let e=(0,b.join)(m.environment.supportPath,"caffeination.lock"),n=await v(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,X.randomUUID)(),a=(0,b.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,r=!1,u,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,b.join)(a,o),JSON.stringify(n),{mode:384});let s=Date.now()+Ae;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,e),r=!0}catch(y){if(!["EEXIST","ENOTEMPTY"].includes(y.code??""))throw y;try{let S=await(0,f.readdir)(e);if(S.length===0){await(0,f.rmdir)(e);continue}if(S.length!==1||!/^owner-[\w-]+\.json$/.test(S[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let x=(0,b.join)(e,S[0]),I=JSON.parse(await(0,f.readFile)(x,"utf8"));if(!I||!Number.isSafeInteger(I.pid)||I.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let M=`${S[0]}:${(await(0,f.stat)(x)).mtimeMs}`;if(c=M===u?c+1:0,u=M,c>=Ne||!k(I,await v(I.pid))){await(0,f.unlink)(x),await(0,f.rmdir)(e);continue}}catch(S){if(!T(S)&&S.code!=="ENOTEMPTY")throw S;continue}await(0,D.setTimeout)(Te)}}let d=(0,b.join)(e,o),l=setInterval(()=>{let y=new Date;(0,f.utimes)(d,y,y).catch(()=>{})},De);try{return await t()}finally{clearInterval(l)}}finally{r?(await(0,f.unlink)((0,b.join)(e,o)).catch(s=>{if(!T(s))throw s}),await(0,f.rmdir)(e).catch(s=>{if(!T(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function ie(t){let e=await m.LocalStorage.getItem($);if(!e)return;let n;try{let i=JSON.parse(e);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:Z(i.reason),prevention:Q(i.prevention)})}catch{}if(n){let i=n.pid,a=t?t.find(({pid:o})=>o===i):await v(i);k(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem($),n}async function je(){let t=Number(await m.LocalStorage.getItem(Y));if(Number.isFinite(t)&&t>0)return t;let e=Date.now();return await m.LocalStorage.setItem(Y,String(e)),e}async function Ue(t,e,{strict:n=!1}={}){let i=await je(),a=[];for(let o of t){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===e?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=i)continue;let u=await Re(o.pid).catch(d=>{if(n)throw d;return null});if(u===null)return;let c=Ee.exec(u??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;a.push({...o,endsAt:s})}return a.length===1?a[0]:void 0}function O(t,e,n){return{sessionId:t?Le(t):null,isRunning:!!t||!!e,isManaged:!!t,externalCount:e,totalSeconds:t?.durationSeconds??null,startTime:t?.startedAt??null,reason:t?.reason,prevention:t?.prevention,...n&&{legacySession:n}}}async function ae(){let t=await te(),e=await ie(t);if(e&&q(e))return await re(q),ae();let n=await Ue(t,e),i=t.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==e?.pid).length;return O(e,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function oe(t,e=O(void 0,null)){try{return await t()}catch(n){return console.error("Cannot read Coffee's state:",n),e}}async function re(t=()=>!0){let e=await ie();if(!e||!t(e))return!1;let n=!1;if(k(e,await v(e.pid))){if(!t(e))return!1;try{process.kill(e.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<z&&k(e,await v(e.pid));i++){if(i===z-1)throw new Error("Coffee's caffeinate process did not stop");await(0,D.setTimeout)(Oe)}}return await m.LocalStorage.removeItem($),n}async function se(t,e,n){let i=C(t),a=i===null?void 0:N(e);return Fe(async()=>{await re();let o=Date.now(),r=t,u=i;a!==void 0&&(u=Math.max(1,Math.ceil((a-o)/1e3)),r=t.map((l,y)=>t[y-1]==="-t"?String(u):l));let c=ne(),s=(0,E.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((l,y)=>{s.once("error",y),s.once("spawn",l)});let d;try{let l=s.pid===void 0?void 0:await v(s.pid);if(!l||l.executable!==_||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:e,prevention:Me(t,u!==null)},await m.LocalStorage.setItem($,JSON.stringify(d)),s.unref()}catch(l){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem($),l}return n?.allowScreenSaver&&V(d),oe(ae,O(d,null))})}var Je="caffeinationReason";async function We(t,e){await p.LocalStorage.setItem(Je,JSON.stringify({sessionId:t,...e}))}async function fe(t,e,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],o=C(a),r;if(process.platform==="win32"){let c=await H(n,o===null?void 0:N(i));await We(c.sessionId,{reason:i,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await se(He(o!==null,a),i,{allowScreenSaver:c&&s});r={sessionId:d,prevention:l}}let u=Ge(t);return e&&await(0,p.showHUD)(e),await u,r}async function Ge(t){let e=[];t.menubar&&e.push(ce("index",{})),t.status&&e.push(ce("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(e)}async function ce(t,e){try{await(0,p.launchCommand)({name:t,type:p.LaunchType.Background,context:e})}catch{}}function He(t,e){let n=(0,p.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(t?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...e),a}function ue(){return process.platform==="win32"?"PC":"Mac"}async function Ke({hours:t,minutes:e,seconds:n}){if(!(t||e||n)){await(0,w.showToast)(w.Toast.Style.Failure,"No values set for caffeinate length");return}let a;try{a=W({hours:t?Number(t):void 0,minutes:e?Number(e):void 0,seconds:n?Number(n):void 0})}catch(r){await(0,w.showToast)(w.Toast.Style.Failure,r instanceof Error?r.message:String(r));return}let o=`${t?`${t}h`:""}${e?`${e}m`:""}${n?`${n}s`:""}`;await(0,w.closeMainWindow)({clearRootSearch:!0,popToRootType:w.PopToRootType.Immediate}),await fe({menubar:!0,status:!0},`Caffeinating your ${ue()} for ${o}`,`-t ${a}`,{kind:"for",endsAt:new Date(Date.now()+a*1e3).toISOString()})}async function de(t){try{await Ke(t.arguments)}catch(e){await(0,w.showToast)(w.Toast.Style.Failure,"Failed to caffeinate",e instanceof Error?e.message:String(e))}}
