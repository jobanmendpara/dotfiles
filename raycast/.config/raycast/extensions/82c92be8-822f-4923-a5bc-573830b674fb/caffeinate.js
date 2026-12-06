"use strict";var x=Object.defineProperty;var ue=Object.getOwnPropertyDescriptor;var de=Object.getOwnPropertyNames;var le=Object.prototype.hasOwnProperty;var pe=(t,e)=>{for(var n in e)x(t,n,{get:e[n],enumerable:!0})},me=(t,e,n,i)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of de(e))!le.call(t,a)&&a!==n&&x(t,a,{get:()=>e[a],enumerable:!(i=ue(e,a))||i.enumerable});return t};var we=t=>me(x({},"__esModule",{value:!0}),t);var Ye={};pe(Ye,{default:()=>Be});module.exports=we(Ye);var d=require("@raycast/api");var U=require("@raycast/api");var M=require("@raycast/api"),R=require("path"),L=require("fs/promises"),F=require("child_process");async function h(t,...e){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,R.join)(M.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,L.chmod)(n,"755"),new Promise((i,a)=>{let o=(0,F.spawn)(n,[t],{stdio:["pipe","pipe","pipe"]}),r=[],u=[];o.stdout?.on("data",c=>{r.push(c.toString())}),o.stderr?.on("data",c=>{u.push(c.toString())}),o.on("exit",c=>{if(c===0)try{let s=r.join("").trim();s.length!=0?i(JSON.parse(s)):i(null)}catch(s){let l=new I("Failed to deserialize result from JSON: "+s.message);l.stdout=r.join("").trim(),l.stderr=u.join("").trim(),a(l)}else{let s=new I(u.join("").trim()||r.join("").trim()||"Could not get any data");s.stdout=r.join("").trim(),s.stderr=u.join("").trim(),a(s)}}),o.on("error",c=>{a(c)});try{let c=JSON.stringify(e);o.stdin.write(c),o.stdin.end()}catch(c){a(new I("Failed to serialize input to JSON: "+c.message))}})}var S={start_caffeinate:async t=>await h("start_caffeinate",t),start_caffeinate_worker:async t=>await h("start_caffeinate_worker",t),stop_caffeinate:async()=>await h("stop_caffeinate"),stop_caffeinate_if_matches:async t=>await h("stop_caffeinate_if_matches",t),is_caffeinate_running:async()=>await h("is_caffeinate_running"),get_caffeinate_state:async()=>await h("get_caffeinate_state"),list_processes:async()=>await h("list_processes")},j=S.start_caffeinate,ze=S.start_caffeinate_worker,ye=S.stop_caffeinate,he=S.stop_caffeinate_if_matches,qe=S.is_caffeinate_running,Se=S.get_caffeinate_state,ge=S.list_processes;var I=class extends Error{constructor(e){super(e),this.name="RustError"}};function be(t,e=Date.now()){if(!Number.isSafeInteger(t)||t<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(e+t*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return t}function b(t){let e=null;for(let n=0;n<t.length;n++){let i=t[n];if(!i.startsWith("-")||!i.includes("t"))continue;if(i!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(e!==null)throw new Error("Specify the caffeination timeout only once");let a=t[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");e=be(Number(a))}return e}function Ce(t){let e=b(t?.trim().split(/\s+/).filter(Boolean)??[]),n=null,i=null;if(t){let a=/-w\s+(\d+)/.exec(t);a&&(n=parseInt(a[1],10));let o=/-wh\s+(\d+)/.exec(t);o&&(i=parseInt(o[1],10))}return{durationSeconds:e,pid:n,windowHandle:i}}async function J(t,e){let{durationSeconds:n,pid:i,windowHandle:a}=Ce(t),{preventDisplay:o,preventSystem:r}=(0,U.getPreferenceValues)();return{sessionId:await j({preventDisplay:o,preventSystem:r,durationSeconds:n,endsAt:e??null,pid:i,windowHandle:a}),prevention:{display:o,system:r,systemOnAC:!1}}}var m=require("@raycast/api"),k=require("node:child_process"),V=require("node:crypto"),f=require("node:fs/promises"),g=require("node:path"),T=require("node:timers/promises");var G=require("node:child_process"),W=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,ve=`ObjC.import("Foundation");
${W}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,Ie=`function activeAssertions(byPid) {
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
}`,Pe=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,_e=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${W}
${Ie}
${Pe}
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
done`;function H({pid:t,createdAt:e}){let n=i=>console.error("Cannot watch for the screen saver:",i);try{let i=(0,G.spawn)("/bin/sh",["-c",$e,"coffee-screen-saver",String(t),e],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:ve,COFFEE_DECISION:_e}});i.once("error",n),i.unref()}catch(i){n(i)}}var P="caffeinationSession",K="legacySessionCutoff",ke=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,_="/usr/bin/caffeinate",Ee=5e3,xe=5e3,Ae=50,Te=500,De=40,B=40,Oe=25;function z(t){if(!t||typeof t!="object"||Array.isArray(t))return;let e=t;if(e.kind==="while"&&typeof e.appName=="string")return{kind:"while",appName:e.appName};if(e.kind==="for"&&typeof e.endsAt=="string"&&Number.isFinite(Date.parse(e.endsAt)))return{kind:"for",endsAt:e.endsAt};if(e.kind==="until"&&typeof e.until=="string"&&Number.isFinite(Date.parse(e.until)))return{kind:"until",until:e.until};if(e.kind==="schedule"&&typeof e.day=="string"&&typeof e.from=="string"&&typeof e.to=="string"){let n=e.endsAt,i=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:e.day,from:e.from,to:e.to,...i&&{endsAt:n}}}}function D(t){let e=t?.kind==="until"?t.until:t?.kind==="schedule"?t.endsAt:void 0,n=e===void 0?NaN:Date.parse(e);return Number.isFinite(n)?n:void 0}function q(t){if(!t||typeof t!="object")return;let{display:e,system:n,systemOnAC:i}=t;if(!(typeof e!="boolean"||typeof n!="boolean"||typeof i!="boolean"))return{display:e,system:n,systemOnAC:i}}function Ne(t,e){let n=new Set(t.filter(i=>/^-[dimsu]+$/.test(i)).flatMap(i=>[...i.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||e&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function X(t,e,n){return new Promise((i,a)=>{(0,k.execFile)("/bin/ps",t,{encoding:"utf8",env:e,timeout:Ee,maxBuffer:8*1024*1024},(o,r,u)=>{o&&!(n&&o.code===1&&!r.trim()&&!u.trim())?a(o):!o&&!r.trim()?a(new Error(u.trim()||"Cannot read the macOS process table")):i(r)})})}async function Z(t){let e=t===void 0?["-axww"]:["-ww","-p",String(t)],n=await X([...e,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},t!==void 0);if(!n.trim())return[];let i=[];for(let a of n.trim().split(`
`)){let o=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!o)throw new Error("Cannot read the macOS process table");i.push({pid:Number(o[1]),uid:Number(o[2]),createdAt:o[3].replace(/\s+/g," "),executable:o[4]})}return i}async function Me(t){return(await X(["-ww","-p",String(t),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(t){let e=await Z(t);if(e.some(n=>n.pid!==t))throw new Error("Unexpected process in macOS PID inspection");return e[0]}function Re(t){return JSON.stringify([t.pid,t.uid,t.createdAt,t.executable,t.startedAt])}function Q(){return Number(process.hrtime.bigint()/1000000n)}function Y({durationSeconds:t,monotonicStartMs:e,reason:n,startedAt:i}){return t===null?!1:(n?.kind==="until"||n?.kind==="schedule"||e===void 0?Date.now()-i:Q()-e)>=t*1e3}function $(t,e){return!!(e&&t.pid===e.pid&&t.uid===e.uid&&t.createdAt===e.createdAt&&t.executable===e.executable)}function A(t){return t.code==="ENOENT"}async function Le(t){await(0,f.mkdir)(m.environment.supportPath,{recursive:!0});let e=(0,g.join)(m.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let i=(0,V.randomUUID)(),a=(0,g.join)(m.environment.supportPath,`caffeination-${i}.lock`),o=`owner-${i}.json`,r=!1,u,c=0;await(0,f.mkdir)(a,{mode:448});try{await(0,f.writeFile)((0,g.join)(a,o),JSON.stringify(n),{mode:384});let s=Date.now()+xe;for(;!r;){if(Date.now()>=s)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,f.rename)(a,e),r=!0}catch(w){if(!["EEXIST","ENOTEMPTY"].includes(w.code??""))throw w;try{let y=await(0,f.readdir)(e);if(y.length===0){await(0,f.rmdir)(e);continue}if(y.length!==1||!/^owner-[\w-]+\.json$/.test(y[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,g.join)(e,y[0]),v=JSON.parse(await(0,f.readFile)(E,"utf8"));if(!v||!Number.isSafeInteger(v.pid)||v.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let N=`${y[0]}:${(await(0,f.stat)(E)).mtimeMs}`;if(c=N===u?c+1:0,u=N,c>=De||!$(v,await C(v.pid))){await(0,f.unlink)(E),await(0,f.rmdir)(e);continue}}catch(y){if(!A(y)&&y.code!=="ENOTEMPTY")throw y;continue}await(0,T.setTimeout)(Ae)}}let l=(0,g.join)(e,o),p=setInterval(()=>{let w=new Date;(0,f.utimes)(l,w,w).catch(()=>{})},Te);try{return await t()}finally{clearInterval(p)}}finally{r?(await(0,f.unlink)((0,g.join)(e,o)).catch(s=>{if(!A(s))throw s}),await(0,f.rmdir)(e).catch(s=>{if(!A(s)&&s.code!=="ENOTEMPTY")throw s})):await(0,f.rm)(a,{recursive:!0,force:!0})}}async function ee(t){let e=await m.LocalStorage.getItem(P);if(!e)return;let n;try{let i=JSON.parse(e);i.version===1&&Number.isSafeInteger(i.pid)&&i.pid>0&&i.uid===process.getuid?.()&&i.executable===_&&typeof i.createdAt=="string"&&Number.isFinite(i.startedAt)&&(i.monotonicStartMs===void 0||Number.isFinite(i.monotonicStartMs))&&(i.durationSeconds===null||Number.isSafeInteger(i.durationSeconds)&&i.durationSeconds>0)&&(n={...i,reason:z(i.reason),prevention:q(i.prevention)})}catch{}if(n){let i=n.pid,a=t?t.find(({pid:o})=>o===i):await C(i);$(n,a)||(n=void 0)}return n||await m.LocalStorage.removeItem(P),n}async function Fe(){let t=Number(await m.LocalStorage.getItem(K));if(Number.isFinite(t)&&t>0)return t;let e=Date.now();return await m.LocalStorage.setItem(K,String(e)),e}async function je(t,e,{strict:n=!1}={}){let i=await Fe(),a=[];for(let o of t){if(o.executable!==_||o.uid!==process.getuid?.()||o.pid===e?.pid)continue;let r=Date.parse(`${o.createdAt} UTC`);if(!Number.isFinite(r)||r>=i)continue;let u=await Me(o.pid).catch(l=>{if(n)throw l;return null});if(u===null)return;let c=ke.exec(u??"");if(!c)continue;let s=c[1]==="t"?r+Number(c[2])*1e3:null;a.push({...o,endsAt:s})}return a.length===1?a[0]:void 0}function O(t,e,n){return{sessionId:t?Re(t):null,isRunning:!!t||!!e,isManaged:!!t,externalCount:e,totalSeconds:t?.durationSeconds??null,startTime:t?.startedAt??null,reason:t?.reason,prevention:t?.prevention,...n&&{legacySession:n}}}async function te(){let t=await Z(),e=await ee(t);if(e&&Y(e))return await ie(Y),te();let n=await je(t,e),i=t.filter(({executable:a,pid:o})=>(a===_||a==="caffeinate")&&o!==e?.pid).length;return O(e,i,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function ne(t,e=O(void 0,null)){try{return await t()}catch(n){return console.error("Cannot read Coffee's state:",n),e}}async function ie(t=()=>!0){let e=await ee();if(!e||!t(e))return!1;let n=!1;if($(e,await C(e.pid))){if(!t(e))return!1;try{process.kill(e.pid,"SIGTERM"),n=!0}catch(i){if(i.code!=="ESRCH")throw i}for(let i=0;i<B&&$(e,await C(e.pid));i++){if(i===B-1)throw new Error("Coffee's caffeinate process did not stop");await(0,T.setTimeout)(Oe)}}return await m.LocalStorage.removeItem(P),n}async function ae(t,e,n){let i=b(t),a=i===null?void 0:D(e);return Le(async()=>{await ie();let o=Date.now(),r=t,u=i;a!==void 0&&(u=Math.max(1,Math.ceil((a-o)/1e3)),r=t.map((p,w)=>t[w-1]==="-t"?String(u):p));let c=Q(),s=(0,k.spawn)(_,r,{detached:!0,stdio:"ignore"});await new Promise((p,w)=>{s.once("error",w),s.once("spawn",p)});let l;try{let p=s.pid===void 0?void 0:await C(s.pid);if(!p||p.executable!==_||p.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");l={...p,version:1,startedAt:o,monotonicStartMs:c,durationSeconds:u,reason:e,prevention:Ne(t,u!==null)},await m.LocalStorage.setItem(P,JSON.stringify(l)),s.unref()}catch(p){throw s.kill("SIGTERM"),await m.LocalStorage.removeItem(P),p}return n?.allowScreenSaver&&H(l),ne(te,O(l,null))})}var Ue="caffeinationReason";async function Je(t,e){await d.LocalStorage.setItem(Ue,JSON.stringify({sessionId:t,...e}))}async function se(t,e,n,i){let a=n?.split(/\s+/).filter(Boolean)??[],o=b(a),r;if(process.platform==="win32"){let c=await J(n,o===null?void 0:D(i));await Je(c.sessionId,{reason:i,prevention:c.prevention}),r=c}else{let{preventDisplay:c,allowScreenSaver:s}=(0,d.getPreferenceValues)(),{sessionId:l,prevention:p}=await ae(We(o!==null,a),i,{allowScreenSaver:c&&s});r={sessionId:l,prevention:p}}let u=Ge(t);return e&&await(0,d.showHUD)(e),await u,r}async function Ge(t){let e=[];t.menubar&&e.push(oe("index",{})),t.status&&e.push(oe("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(e)}async function oe(t,e){try{await(0,d.launchCommand)({name:t,type:d.LaunchType.Background,context:e})}catch{}}function We(t,e){let n=(0,d.getPreferenceValues)(),i=[];n.preventDisplay&&i.push("d"),n.preventDisk&&i.push("m"),n.preventSystem&&i.push("i"),n.preventSleepOnAC&&i.push("s");let a=[];return(t?n.preventDisplay:i.length===0)&&a.push("-u"),i.length>0&&a.push(`-${i.join("")}`),a.push(...e),a}function re(){return process.platform==="win32"?"PC":"Mac"}function He(t){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][t]}async function ce(){let e=He(new Date().getDay()).toLowerCase(),n=await d.LocalStorage.getItem(e);return Ke(n)}function Ke(t){if(typeof t=="string")try{let e=JSON.parse(t);if(!e||typeof e!="object"||Array.isArray(e))return;let n=e;if(typeof n.day=="string"&&typeof n.from=="string"&&typeof n.to=="string"&&typeof n.IsManuallyDecafed=="boolean"&&typeof n.IsRunning=="boolean")return{day:n.day,from:n.from,to:n.to,IsManuallyDecafed:n.IsManuallyDecafed,IsRunning:n.IsRunning}}catch{}}async function fe(t,e){switch(t){case"caffeinate":{e.IsManuallyDecafed=!1,e.IsRunning=!1,await d.LocalStorage.setItem(e.day,JSON.stringify(e));break}case"decaffeinate":{e.IsManuallyDecafed=!0,e.IsRunning=!1,await d.LocalStorage.setItem(e.day,JSON.stringify(e));break}default:break}}var Be=async()=>{let t=await ce();t?.IsRunning&&await fe("decaffeinate",t),await se({menubar:!0,status:!0},`Your ${re()} is now caffeinated`)};
