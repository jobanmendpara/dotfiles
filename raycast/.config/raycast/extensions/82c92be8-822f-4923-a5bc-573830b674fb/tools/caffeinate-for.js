"use strict";var x=Object.defineProperty;var ue=Object.getOwnPropertyDescriptor;var de=Object.getOwnPropertyNames;var le=Object.prototype.hasOwnProperty;var pe=(t,e)=>{for(var n in e)x(t,n,{get:e[n],enumerable:!0})},me=(t,e,n,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of de(e))!le.call(t,a)&&a!==n&&x(t,a,{get:()=>e[a],enumerable:!(i=ue(e,a))||i.enumerable});return t};var we=t=>me(x({},"__esModule",{value:!0}),t);var Be={};pe(Be,{default:()=>Ke});module.exports=we(Be);var p=require("@raycast/api");var G=require("@raycast/api");var N=require("@raycast/api"),R=require("path"),L=require("fs/promises"),F=require("child_process");async function h(t,...e){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,R.join)(N.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,L.chmod)(n,"755"),new Promise((i,a)=>{let o=(0,F.spawn)(n,[t],{stdio:["pipe","pipe","pipe"]}),s=[],u=[];o.stdout?.on("data",c=>{s.push(c.toString())}),o.stderr?.on("data",c=>{u.push(c.toString())}),o.on("exit",c=>{if(c===0)try{let r=s.join("").trim();r.length!=0?i(JSON.parse(r)):i(null)}catch(r){let d=new I("Failed to deserialize result from JSON: "+r.message);d.stdout=s.join("").trim(),d.stderr=u.join("").trim(),a(d)}else{let r=new I(u.join("").trim()||s.join("").trim()||"Could not get any data");r.stdout=s.join("").trim(),r.stderr=u.join("").trim(),a(r)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(e);o.stdin.write(c),o.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var S={start_caffeinate:async t=>await h("start_caffeinate",t),start_caffeinate_worker:async t=>await h("start_caffeinate_worker",t),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async t=>await h("stop_caffeinate_if_matches",t),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},j=S.start_caffeinate,Ve=S.start_caffeinate_worker,ye=S.stop_caffeinate,he=S.stop_caffeinate_if_matches,ze=S.is_caffeinate_running,Se=S.get_caffeinate_state,ge=S.list_processes;var I=class extends Error{constructor(e){super(e),this.name="RustError"}};function U(t,e=Date.now()){if(!Number.isSafeInteger(t)||t<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(e+t*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return t}function J({hours:t=0,minutes:e=0,seconds:n=0},i=Date.now()){if(![t,e,n].every(a=>Number.isSafeInteger(a)&&a>=0))throw new Error("Please ensure all arguments are non-negative whole numbers within the supported range");return U(t*3600+e*60+n,i)}function b(t){let e=null;for(let n=0;n<t.length;n++){let i=t[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(e!==null)throw new Error("Specify the caffeination timeout only once");let a=t[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");e=U(Number(a))}return e}function be(t){let e=b(t?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(t){let a=/-w\s+(\d+)/.exec(t);a&&(n=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(t);o&&(i=parseInt(o[1],10))}return{durationSeconds:e,pid:n,windowHandle:i}}async function W(t,e){let{durationSeconds:n,pid:i,windowHandle:a}=be(t),{preventDisplay:o,preventSystem:s}=(0,G.getPreferenceValues)();return{sessionId:await j({preventDisplay:o,preventSystem:s,durationSeconds:n,endsAt:e??null,pid:i,windowHandle:a}),prevention:{display:o,system:s,systemOnAC:!1}}}var m=require("@raycast/api"),k=require("node:child_process"),q=require("node:crypto"),f=require("node:fs/promises"),g=require("node:path"),D=require("node:timers/promises");var H=require("node:child_process"),K=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,Ce=`ObjC.import("Foundation");
${K}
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
${K}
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
}`,$e=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function B({pid:t,createdAt:e}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,H.spawn)("/bin/sh",["-c",$e,"coffee-screen-saver",String(t),e],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:Ce,COFFEE_DECISION:Pe}});i.once("error",n),i.unref()}catch(i){n(i)}}var P="caffeinationSession",Y="legacySessionCutoff",_e=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,$="/usr/bin/caffeinate",ke=5e3,Ee=5e3,xe=50,Ae=500,De=40,V=40,Te=25;function X(t){if(!t||typeof t!="object"||Array.isArray(t))return;let e=t;if(e.kind==="while"&&typeof e.appName=="string")return{kind:"while",appName:e.appName};if(e.kind==="for"&&typeof e.endsAt=="string"&&Number.isFinite(Date.parse(e.endsAt)))return{kind:"for",endsAt:e.endsAt};if(e.kind==="until"&&typeof e.until=="string"&&Number.isFinite(Date.parse(e.until)))return{kind:"until",until:e.until};if(e.kind==="schedule"&&typeof e.day=="string"&&typeof e.from=="string"&&typeof e.to=="string"){let n=e.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:e.day,from:e.from,to:e.to,...i&&{endsAt:n}}}}function T(t){let e=t?.kind==="until"?t.until:t?.kind==="schedule"?t.endsAt:void 0,n=e===void 0?NaN:Date.parse(e);return Number.isFinite(n)?n:void 0}function Z(t){if(!t||typeof t!="object")return;let{display:e,system:n,systemOnAC:i}=t;if(!(typeof e!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:e,system:n,systemOnAC:i}}function Oe(t,e){let n=new Set(t.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||e&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function Q(t,e,n){return new Promise((i,a)=>{(0,k.execFile)("/bin/ps",t,{encoding:"utf8",env:e,timeout:ke,maxBuffer:8*1024*1024},(o,s,u)=>{o&&!(n&&o.code===1&&!s.trim()&&!u.trim())?a(o):!o&&!s.trim()?a(new Error(u.trim()||"Cannot read the macOS process table")):i(s)})})}async function ee(t){let e=t===void 0?["-axww"]:["-ww","-p",String(t)],n=await Q([...e,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},t!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Me(t){return(await Q(["-ww","-p",String(t),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(t){let e=await ee(t);if(e.some(n=>n.pid!==t))throw new Error("Unexpected process in macOS PID inspection");return e[0]}function Ne(t){return JSON.stringify([t.pid,t.uid,t.createdAt,t.executable,t.startedAt])}function te(){return Number(process.hrtime.bigint()/1000000n)}function z({durationSeconds:t,monotonicStartMs:e,reason:n,startedAt:i}){return t===null?!1:(n?.kind==="until"||n?.kind==="schedule"||e===void 0?Date.now()-i:te()-e)>=t*1e3}function _(t,e){return!!(e&&t.pid===e.pid&&t.uid===e.uid&&t.createdAt===e.createdAt&&t.executable===e.executable)}function A(t){return t.code==="ENOENT"}async function Re(t){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let e=(0,g.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,q.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,s=!1,u,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,g.join)(a,o),JSON.stringify(n),{mode:384});let r=Date.now()+Ee;for(;!s;){if(Date.now()>=r)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,e),s=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(e);if(y.length===0){await(0,f.rmdir)(e);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,g.join)(e,y[0]),v=JSON.parse(await(0,f.readFile)(E,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let M=`${y[0]}:${(await(0,f.stat)(E)).mtimeMs}`;if(c=M===u?c+1:0,u=M,c>=De||!_(v,await C(v.pid))){await(0,f.unlink)(E),await(0,f.rmdir)(e);continue}}catch(y){if(!A(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,D.setTimeout)(xe)}}let d=(0,g.join)(e,o),l=setInterval(()=>{let w=new Date;(0,f.utimes)(d,w,w).catch(()=>{})},Ae);try{return await t()}finally{clearInterval(l)}}finally{s?(await(0,f.unlink)((0,g.join)(e,o)).catch(r=>{if(!A(r))throw r}),await(0,f.rmdir)(e).catch(r=>{if(!A(r)&&r.code!=="ENOTEMPTY")throw r})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function ne(t){let e=await m.LocalStorage.getItem(P);if(!e)return;let n;try{let i=JSON.parse(e);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===$&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:X(i.reason),prevention:Z(i.prevention)})}catch{}if(n){let i=n.pid,a=t?t.find(({pid:o})=>o===i):await C(i);_(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem(P),n}async function Le(){let t=Number(await m.LocalStorage.getItem(Y));if(Number.isFinite(t)&&t>0)return t;let e=Date.now();return await m.LocalStorage.setItem(Y,String(e)),e}async function Fe(t,e,{strict:n=!1}={}){let i=await Le(),a=[];for(let o of t){if(o.executable!==$||o.uid!==process.getuid?.()||o.pid===e?.pid)continue;let s=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(s)||s>=i)continue;let u=await Me(o.pid).catch(d=>{if(n)throw d;return null});if(u===null)return;let c=_e.exec(u??"");if(!c)continue;let r=c[1]==="t"?s+Number(c[2])*1e3:null;a.push({...o,endsAt:r})}return a.length===1?a[0]:void 0}function O(t,e,n){return{sessionId:t?Ne(t):null,isRunning:!!t||!!e,isManaged:!!t,externalCount:e,totalSeconds:t?.durationSeconds??null,startTime:t?.startedAt??null,reason:t?.reason,prevention:t?.prevention,...n&&{legacySession:n}}}async function ie(){let t=await ee(),e=await ne(t);if(e&&z(e))return await oe(z),ie();let n=await Fe(t,e),i=t.filter(({executable:a,pid:o})=>(a===$||a==="caffeinate")&&o!==e?.pid).length;return O(e,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function ae(t,e=O(void 0,null)){try{return await t()}catch(n){return console.error("Cannot read Coffee's state:",n),e}}async function oe(t=()=>!0){let e=await ne();if(!e||!t(e))return!1;let n=!1;if(_(e,await C(e.pid))){if(!t(e))return!1;try{process.kill(e.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<V&&_(e,await C(e.pid));i++){if(i===V-1)throw new Error("Coffee's caffeinate process did not stop");await(0,D.setTimeout)(Te)}}return await m.LocalStorage.removeItem(P),n}async function se(t,e,n){let i=b(t),a=i===null?void 0:T(e);return Re(async()=>{await oe();let o=Date.now(),s=t,u=i;a!==void 0&&(u=Math.max(1,Math.ceil((a-o)/1e3)),s=t.map((l,w)=>t[w-1]==="-t"?String(u):l));let c=te(),r=(0,k.spawn)($,s,{detached:!0,stdio:"ignore"});await new Promise((l,w)=>{r.once("error",w),r.once("spawn",l)});let d;try{let l=r.pid===void 0?void 0:await C(r.pid);if(!l||l.executable!==$||l.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");d={...l,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:e,prevention:Oe(t,u!==null)},await m.LocalStorage.setItem(P,JSON.stringify(d)),r.unref()}catch(l){throw r.kill("SIGTERM"),await m.LocalStorage.removeItem(P),l}return n?.allowScreenSaver&&B(d),ae(ie,O(d,null))})}var je="caffeinationReason";async function Ue(t,e){await p.LocalStorage.setItem(je,JSON.stringify({sessionId:t,...e}))}async function ce(t,e,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],o=b(a),s;if(process.platform==="win32"){let c=await W(n,o===null?void 0:T(i));await Ue(c.sessionId,{reason:i,prevention:c.prevention}),s=c}else{let{preventDisplay:c,allowScreenSaver:r}=(0,p.getPreferenceValues)(),{sessionId:d,prevention:l}=await se(Ge(o!==null,a),i,{allowScreenSaver:c&&r});s={sessionId:d,prevention:l}}let u=Je(t);return e&&await(0,p.showHUD)(e),await u,s}async function Je(t){let e=[];t.menubar&&e.push(re("index",{})),t.status&&e.push(re("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(e)}async function re(t,e){try{await(0,p.launchCommand)({name:t,type:p.LaunchType.Background,context:e})}catch{}}function Ge(t,e){let n=(0,p.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(t?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...e),a}function We(){return process.platform==="win32"?"PC":"Mac"}function He({display:t,system:e,systemOnAC:n}){let i="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return e?void 0:`it isn't keeping your PC awake ${t?"because Prevent system sleep is off for this session":i}`;if(!(t||e))return n?`it keeps your Mac awake only on AC power ${i}`:`it isn't keeping your Mac awake ${i}`}function fe(t,e){let n=e&&He(e);return n?`Coffee is active ${t}, but ${n}`:e?`${We()} will stay awake ${t}`:`Coffee is active ${t}`}async function Ke(t){let{hours:e=0,minutes:n=0,seconds:i=0}=t;if(e===0&&n===0&&i===0)throw new Error("Please specify a duration");let a=J({hours:e,minutes:n,seconds:i}),o=`${e?`${e}h`:""}${n?`${n}m`:""}${i?`${i}s`:""}`,{prevention:s}=await ce({menubar:!0,status:!0},void 0,`-t ${a}`,{kind:"for",endsAt:new Date(Date.now()+a*1e3).toISOString()});return fe(`for ${o}`,s)}
