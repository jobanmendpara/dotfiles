"use strict";var Ue=Object.create;var I=Object.defineProperty;var Me=Object.getOwnPropertyDescriptor;var Le=Object.getOwnPropertyNames;var Ne=Object.getPrototypeOf,We=Object.prototype.hasOwnProperty;var Fe=(t,e)=>{for(var n in e)I(t,n,{get:e[n],enumerable:!0})},J=(t,e,n,r)=>{if(e&&typeof e=="object"||typeof e=="function")for(let a of Le(e))!We.call(t,a)&&a!==n&&I(t,a,{get:()=>e[a],enumerable:!(r=Me(e,a))||r.enumerable});return t};var U=(t,e,n)=>(n=t!=null?Ue(Ne(t)):{},J(e||!t||!t.__esModule?I(n,"default",{value:t,enumerable:!0}):n,t)),je=t=>J(I({},"__esModule",{value:!0}),t);var Rt={};Fe(Rt,{default:()=>Pt});module.exports=je(Rt);var w=U(require("react")),h=require("@raycast/api"),ze=require("dequal/lite");var X=U(require("node:child_process")),Q=require("node:buffer"),v=U(require("node:stream")),ee=require("node:util");var te=require("react/jsx-runtime");var M=globalThis;var T=t=>!!t&&typeof t=="object"&&typeof t.removeListener=="function"&&typeof t.emit=="function"&&typeof t.reallyExit=="function"&&typeof t.listeners=="function"&&typeof t.kill=="function"&&typeof t.pid=="number"&&typeof t.on=="function",L=Symbol.for("signal-exit emitter"),W=class{constructor(){if(this.emitted={afterExit:!1,exit:!1},this.listeners={afterExit:[],exit:[]},this.count=0,this.id=Math.random(),M[L])return M[L];Object.defineProperty(M,L,{value:this,writable:!1,enumerable:!1,configurable:!1})}on(e,n){this.listeners[e].push(n)}removeListener(e,n){let r=this.listeners[e],a=r.indexOf(n);a!==-1&&(a===0&&r.length===1?r.length=0:r.splice(a,1))}emit(e,n,r){if(this.emitted[e])return!1;this.emitted[e]=!0;let a=!1;for(let s of this.listeners[e])a=s(n,r)===!0||a;return e==="exit"&&(a=this.emit("afterExit",n,r)||a),a}},F=class{onExit(){return()=>{}}load(){}unload(){}},j=class{#o;#t;#e;#s;#i;#a;#r;#n;constructor(e){this.#o=process.platform==="win32"?"SIGINT":"SIGHUP",this.#t=new W,this.#a={},this.#r=!1,this.#n=[],this.#n.push("SIGHUP","SIGINT","SIGTERM"),globalThis.process.platform!=="win32"&&this.#n.push("SIGALRM","SIGABRT","SIGVTALRM","SIGXCPU","SIGXFSZ","SIGUSR2","SIGTRAP","SIGSYS","SIGQUIT","SIGIOT"),globalThis.process.platform==="linux"&&this.#n.push("SIGIO","SIGPOLL","SIGPWR","SIGSTKFLT"),this.#e=e,this.#a={};for(let n of this.#n)this.#a[n]=()=>{let r=this.#e.listeners(n),{count:a}=this.#t,s=e;if(typeof s.__signal_exit_emitter__=="object"&&typeof s.__signal_exit_emitter__.count=="number"&&(a+=s.__signal_exit_emitter__.count),r.length===a){this.unload();let i=this.#t.emit("exit",null,n),u=n==="SIGHUP"?this.#o:n;i||e.kill(e.pid,u)}};this.#i=e.reallyExit,this.#s=e.emit}onExit(e,n){if(!T(this.#e))return()=>{};this.#r===!1&&this.load();let r=n?.alwaysLast?"afterExit":"exit";return this.#t.on(r,e),()=>{this.#t.removeListener(r,e),this.#t.listeners.exit.length===0&&this.#t.listeners.afterExit.length===0&&this.unload()}}load(){if(!this.#r){this.#r=!0,this.#t.count+=1;for(let e of this.#n)try{let n=this.#a[e];n&&this.#e.on(e,n)}catch{}this.#e.emit=(e,...n)=>this.#u(e,...n),this.#e.reallyExit=e=>this.#c(e)}}unload(){this.#r&&(this.#r=!1,this.#n.forEach(e=>{let n=this.#a[e];if(!n)throw new Error("Listener not defined for signal: "+e);try{this.#e.removeListener(e,n)}catch{}}),this.#e.emit=this.#s,this.#e.reallyExit=this.#i,this.#t.count-=1)}#c(e){return T(this.#e)?(this.#e.exitCode=e||0,this.#t.emit("exit",this.#e.exitCode,null),this.#i.call(this.#e,this.#e.exitCode)):0}#u(e,...n){let r=this.#s;if(e==="exit"&&T(this.#e)){typeof n[0]=="number"&&(this.#e.exitCode=n[0]);let a=r.call(this.#e,e,...n);return this.#t.emit("exit",this.#e.exitCode,null),a}else return r.call(this.#e,e,...n)}},N=null,Ve=(t,e)=>(N||(N=T(process)?new j(process):new F),N.onExit(t,e));function Ke(t,{timeout:e}={}){let n=new Promise((u,o)=>{t.on("exit",(c,f)=>{u({exitCode:c,signal:f,timedOut:!1})}),t.on("error",c=>{o(c)}),t.stdin&&t.stdin.on("error",c=>{o(c)})}),r=Ve(()=>{t.kill()});if(e===0||e===void 0)return n.finally(()=>r());let a,s=new Promise((u,o)=>{a=setTimeout(()=>{t.kill("SIGTERM"),o(Object.assign(new Error("Timed out"),{timedOut:!0,signal:"SIGTERM"}))},e)}),i=n.finally(()=>{clearTimeout(a)});return Promise.race([s,i]).finally(()=>r())}var z=class extends Error{constructor(){super("The output is too big"),this.name="MaxBufferError"}};function Be(t){let{encoding:e}=t,n=e==="buffer",r=new v.default.PassThrough({objectMode:!1});e&&e!=="buffer"&&r.setEncoding(e);let a=0,s=[];return r.on("data",i=>{s.push(i),a+=i.length}),r.getBufferedValue=()=>n?Buffer.concat(s,a):s.join(""),r.getBufferedLength=()=>a,r}async function q(t,e){let n=Be(e);return await new Promise((r,a)=>{let s=i=>{i&&n.getBufferedLength()<=Q.constants.MAX_LENGTH&&(i.bufferedData=n.getBufferedValue()),a(i)};(async()=>{try{await(0,ee.promisify)(v.default.pipeline)(t,n),r()}catch(i){s(i)}})(),n.on("data",()=>{n.getBufferedLength()>8e7&&s(new z)})}),n.getBufferedValue()}async function Z(t,e){t.destroy();try{return await e}catch(n){return n.bufferedData}}async function Ge({stdout:t,stderr:e},{encoding:n},r){let a=q(t,{encoding:n}),s=q(e,{encoding:n});try{return await Promise.all([r,a,s])}catch(i){return Promise.all([{error:i,exitCode:null,signal:i.signal,timedOut:i.timedOut||!1},Z(t,a),Z(e,s)])}}function He(t){let e=typeof t=="string"?`
`:10,n=typeof t=="string"?"\r":13;return t[t.length-1]===e&&(t=t.slice(0,-1)),t[t.length-1]===n&&(t=t.slice(0,-1)),t}function Y(t,e){return t.stripFinalNewline?He(e):e}function Je({timedOut:t,timeout:e,signal:n,exitCode:r}){return t?`timed out after ${e} milliseconds`:n!=null?`was killed with ${n}`:r!=null?`failed with exit code ${r}`:"failed"}function qe({stdout:t,stderr:e,error:n,signal:r,exitCode:a,command:s,timedOut:i,options:u,parentError:o}){let f=`Command ${Je({timedOut:i,timeout:u?.timeout,signal:r,exitCode:a})}: ${s}`,d=n?`${f}
${n.message}`:f,p=[d,e,t].filter(Boolean).join(`
`);return n?n.originalMessage=n.message:n=o,n.message=p,n.shortMessage=d,n.command=s,n.exitCode=a,n.signal=r,n.stdout=t,n.stderr=e,"bufferedData"in n&&delete n.bufferedData,n}function Ze({stdout:t,stderr:e,error:n,exitCode:r,signal:a,timedOut:s,command:i,options:u,parentError:o}){if(n||r!==0||a!==null)throw qe({error:n,exitCode:r,signal:a,stdout:t,stderr:e,command:i,timedOut:s,options:u,parentError:o});return t}var Tt=!!process.env.RAYCASTX;async function V(t,e,n){if(process.platform!=="darwin")throw new Error("AppleScript is only supported on macOS");let{humanReadableOutput:r,language:a,parseOutput:s,timeout:i,...u}=Array.isArray(e)?n||{}:e||{},o=r!==!1?[]:["-ss"];a==="JavaScript"&&o.push("-l","JavaScript"),Array.isArray(e)&&o.push("-",...e);let c=X.default.spawn("osascript",o,{...u,env:{PATH:"/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin"}}),f=i??1e4,d=Ke(c,{timeout:f});c.stdin.end(t);let[{error:p,exitCode:b,signal:E,timedOut:y},R,Te]=await Ge(c,{encoding:"utf8"},d),Oe=Y({stripFinalNewline:!0},R),De=Y({stripFinalNewline:!0},Te);return(s??Ze)({stdout:Oe,stderr:De,error:p,exitCode:b,signal:E,timedOut:y,command:"osascript",options:{humanReadableOutput:r,language:a,...u,timeout:f},parentError:new Error})}var ce=require("@raycast/api");var ne=require("@raycast/api"),re=require("path"),ae=require("fs/promises"),se=require("child_process");async function $(t,...e){if(process.platform!=="win32")return Promise.reject(new Error("Rust functions are not supported on macOS"));let n=(0,re.join)(ne.environment.assetsPath,"compiled_raycast_rust","coffee-rust.exe");return await(0,ae.chmod)(n,"755"),new Promise((r,a)=>{let s=(0,se.spawn)(n,[t],{stdio:["pipe","pipe","pipe"]}),i=[],u=[];s.stdout?.setEncoding("utf8"),s.stderr?.setEncoding("utf8"),s.stdout?.on("data",o=>{i.push(o)}),s.stderr?.on("data",o=>{u.push(o)}),s.on("exit",o=>{if(o===0)try{let c=i.join("").trim();c.length!=0?r(JSON.parse(c)):r(null)}catch(c){let f=new P("Failed to deserialize result from JSON: "+c.message);f.stdout=i.join("").trim(),f.stderr=u.join("").trim(),a(f)}else{let c=new P(u.join("").trim()||i.join("").trim()||"Could not get any data");c.stdout=i.join("").trim(),c.stderr=u.join("").trim(),a(c)}}),s.on("error",o=>{a(o)});try{let o=JSON.stringify(e);s.stdin.write(o),s.stdin.end()}catch(o){a(new P("Failed to serialize input to JSON: "+o.message))}})}var k={start_caffeinate:async t=>await $("start_caffeinate",t),start_caffeinate_worker:async t=>await $("start_caffeinate_worker",t),stop_caffeinate:async()=>await $("stop_caffeinate"),stop_caffeinate_if_matches:async t=>await $("stop_caffeinate_if_matches",t),is_caffeinate_running:async()=>await $("is_caffeinate_running"),get_caffeinate_state:async()=>await $("get_caffeinate_state"),list_processes:async()=>await $("list_processes")},ie=k.start_caffeinate,Dt=k.start_caffeinate_worker,Ye=k.stop_caffeinate,Xe=k.stop_caffeinate_if_matches,Ut=k.is_caffeinate_running,Qe=k.get_caffeinate_state,oe=k.list_processes;var P=class extends Error{constructor(e){super(e),this.name="RustError"}};function et(t,e=Date.now()){if(!Number.isSafeInteger(t)||t<=0)throw new Error("Please enter a duration greater than zero using whole seconds within the supported range");if(!Number.isFinite(new Date(e+t*1e3).getTime()))throw new Error("The duration is too large to represent an end date");return t}function x(t){let e=null;for(let n=0;n<t.length;n++){let r=t[n];if(!r.startsWith("-")||!r.includes("t"))continue;if(r!=="-t")throw new Error("Use a separate -t argument followed by whole seconds");if(e!==null)throw new Error("Specify the caffeination timeout only once");let a=t[++n];if(a===void 0||!/^\d+$/.test(a))throw new Error("The caffeination timeout must be a positive whole number of seconds");e=et(Number(a))}return e}function tt(t){let e=x(t?.trim().split(/\s+/).filter(Boolean)??[]),n=null,r=null;if(t){let a=/-w\s+(\d+)/.exec(t);a&&(n=parseInt(a[1],10));let s=/-wh\s+(\d+)/.exec(t);s&&(r=parseInt(s[1],10))}return{durationSeconds:e,pid:n,windowHandle:r}}async function ue(t,e){let{durationSeconds:n,pid:r,windowHandle:a}=tt(t),{preventDisplay:s,preventSystem:i}=(0,ce.getPreferenceValues)();return{sessionId:await ie({preventDisplay:s,preventSystem:i,durationSeconds:n,endsAt:e??null,pid:r,windowHandle:a}),prevention:{display:s,system:i,systemOnAC:!1}}}async function le(){return(await oe()).map(t=>({...t,path:t.path??null}))}var m=require("@raycast/api");var g=require("@raycast/api"),D=require("node:child_process"),be=require("node:crypto"),l=require("node:fs/promises"),S=require("node:path"),B=require("node:timers/promises");var fe=require("node:child_process"),de=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,nt=`ObjC.import("Foundation");
${de}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,rt=`function activeAssertions(byPid) {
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
}`,at=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,st=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${de}
${rt}
${at}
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
}`,it=`pid=$1 started=$2 uid=$(id -u) armed=1 unknown=0 fresh=60 limit= last=0 slept=0 overran=0 blocked= blocked_for=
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
done`;function he({pid:t,createdAt:e}){let n=r=>console.error("Cannot watch for the screen saver:",r);try{let r=(0,fe.spawn)("/bin/sh",["-c",it,"coffee-screen-saver",String(t),e],{detached:!0,stdio:"ignore",env:{...process.env,PATH:"/usr/bin:/bin:/usr/sbin:/sbin",LC_ALL:"C",TZ:"UTC",COFFEE_IDLE_TIME:nt,COFFEE_DECISION:st}});r.once("error",n),r.unref()}catch(r){n(r)}}var _="caffeinationSession",pe="legacySessionCutoff",ot=/^\/usr\/bin\/caffeinate -u(?: -[dims]+)?(?: -(t|w) (\d+))?$/,A="/usr/bin/caffeinate",ct=5e3,ut=5e3,lt=50,ft=500,dt=40,me=40,ht=25;function ye(t){if(!t||typeof t!="object"||Array.isArray(t))return;let e=t;if(e.kind==="while"&&typeof e.appName=="string")return{kind:"while",appName:e.appName};if(e.kind==="for"&&typeof e.endsAt=="string"&&Number.isFinite(Date.parse(e.endsAt)))return{kind:"for",endsAt:e.endsAt};if(e.kind==="until"&&typeof e.until=="string"&&Number.isFinite(Date.parse(e.until)))return{kind:"until",until:e.until};if(e.kind==="schedule"&&typeof e.day=="string"&&typeof e.from=="string"&&typeof e.to=="string"){let n=e.endsAt,r=typeof n=="string"&&Number.isFinite(Date.parse(n));return{kind:"schedule",day:e.day,from:e.from,to:e.to,...r&&{endsAt:n}}}}function G(t){let e=t?.kind==="until"?t.until:t?.kind==="schedule"?t.endsAt:void 0,n=e===void 0?NaN:Date.parse(e);return Number.isFinite(n)?n:void 0}function we(t){if(!t||typeof t!="object")return;let{display:e,system:n,systemOnAC:r}=t;if(!(typeof e!="boolean"||typeof n!="boolean"||typeof r!="boolean"))return{display:e,system:n,systemOnAC:r}}function pt(t,e){let n=new Set(t.filter(r=>/^-[dimsu]+$/.test(r)).flatMap(r=>[...r.slice(1)]));return n.size===0&&n.add("i"),{display:n.has("d")||e&&n.has("u"),system:n.has("i"),systemOnAC:n.has("s")}}function $e(t,e,n){return new Promise((r,a)=>{(0,D.execFile)("/bin/ps",t,{encoding:"utf8",env:e,timeout:ct,maxBuffer:8*1024*1024},(s,i,u)=>{s&&!(n&&s.code===1&&!i.trim()&&!u.trim())?a(s):!s&&!i.trim()?a(new Error(u.trim()||"Cannot read the macOS process table")):r(i)})})}async function ke(t){let e=t===void 0?["-axww"]:["-ww","-p",String(t)],n=await $e([...e,"-o","pid=,uid=,lstart=,comm="],{...process.env,LC_ALL:"C",TZ:"UTC"},t!==void 0);if(!n.trim())return[];let r=[];for(let a of n.trim().split(`
`)){let s=/^\s*(\d+)\s+(-?\d+)\s+(\w+\s+\w+\s+\d+\s+\d+:\d+:\d+\s+\d+)\s+(.+?)\s*$/.exec(a);if(!s)throw new Error("Cannot read the macOS process table");r.push({pid:Number(s[1]),uid:Number(s[2]),createdAt:s[3].replace(/\s+/g," "),executable:s[4]})}return r}async function mt(t){return(await $e(["-ww","-p",String(t),"-o","args="],{...process.env,LC_ALL:"C"},!0)).trim()||void 0}async function C(t){let e=await ke(t);if(e.some(n=>n.pid!==t))throw new Error("Unexpected process in macOS PID inspection");return e[0]}function gt(t){return JSON.stringify([t.pid,t.uid,t.createdAt,t.executable,t.startedAt])}function Se(){return Number(process.hrtime.bigint()/1000000n)}function ve({monotonicStartMs:t,reason:e}){if(!(e?.kind==="until"||e?.kind==="schedule"||t===void 0))return Se()-t}function ge(t){return t.durationSeconds===null?!1:(ve(t)??Date.now()-t.startedAt)>=t.durationSeconds*1e3}function bt(t){let e=ve(t);return e===void 0?0:Math.round((Date.now()-t.startedAt-e)/1e3)*1e3}function O(t,e){return!!(e&&t.pid===e.pid&&t.uid===e.uid&&t.createdAt===e.createdAt&&t.executable===e.executable)}function K(t){return t.code==="ENOENT"}async function yt(t){await(0,l.mkdir)(g.environment.supportPath,{recursive:!0});let e=(0,S.join)(g.environment.supportPath,"caffeination.lock"),n=await C(process.pid);if(!n)throw new Error("Cannot identify the Coffee command process");let r=(0,be.randomUUID)(),a=(0,S.join)(g.environment.supportPath,`caffeination-${r}.lock`),s=`owner-${r}.json`,i=!1,u,o=0;await(0,l.mkdir)(a,{mode:448});try{await(0,l.writeFile)((0,S.join)(a,s),JSON.stringify(n),{mode:384});let c=Date.now()+ut;for(;!i;){if(Date.now()>=c)throw new Error("Another Coffee command is still updating caffeination; try again");try{await(0,l.rename)(a,e),i=!0}catch(p){if(!["EEXIST","ENOTEMPTY"].includes(p.code??""))throw p;try{let b=await(0,l.readdir)(e);if(b.length===0){await(0,l.rmdir)(e);continue}if(b.length!==1||!/^owner-[\w-]+\.json$/.test(b[0]))throw new Error("Cannot identify the owner of Coffee's session lock");let E=(0,S.join)(e,b[0]),y=JSON.parse(await(0,l.readFile)(E,"utf8"));if(!y||!Number.isSafeInteger(y.pid)||y.pid<=0)throw new Error("Cannot identify the owner of Coffee's session lock");let R=`${b[0]}:${(await(0,l.stat)(E)).mtimeMs}`;if(o=R===u?o+1:0,u=R,o>=dt||!O(y,await C(y.pid))){await(0,l.unlink)(E),await(0,l.rmdir)(e);continue}}catch(b){if(!K(b)&&b.code!=="ENOTEMPTY")throw b;continue}await(0,B.setTimeout)(lt)}}let f=(0,S.join)(e,s),d=setInterval(()=>{let p=new Date;(0,l.utimes)(f,p,p).catch(()=>{})},ft);try{return await t()}finally{clearInterval(d)}}finally{i?(await(0,l.unlink)((0,S.join)(e,s)).catch(c=>{if(!K(c))throw c}),await(0,l.rmdir)(e).catch(c=>{if(!K(c)&&c.code!=="ENOTEMPTY")throw c})):await(0,l.rm)(a,{recursive:!0,force:!0})}}async function xe(t){let e=await g.LocalStorage.getItem(_);if(!e)return;let n;try{let r=JSON.parse(e);r.version===1&&Number.isSafeInteger(r.pid)&&r.pid>0&&r.uid===process.getuid?.()&&r.executable===A&&typeof r.createdAt=="string"&&Number.isFinite(r.startedAt)&&(r.monotonicStartMs===void 0||Number.isFinite(r.monotonicStartMs))&&(r.durationSeconds===null||Number.isSafeInteger(r.durationSeconds)&&r.durationSeconds>0)&&(n={...r,reason:ye(r.reason),prevention:we(r.prevention)})}catch{}if(n){let r=n.pid,a=t?t.find(({pid:s})=>s===r):await C(r);O(n,a)||(n=void 0)}return n||await g.LocalStorage.removeItem(_),n}async function wt(){let t=Number(await g.LocalStorage.getItem(pe));if(Number.isFinite(t)&&t>0)return t;let e=Date.now();return await g.LocalStorage.setItem(pe,String(e)),e}async function $t(t,e,{strict:n=!1}={}){let r=await wt(),a=[];for(let s of t){if(s.executable!==A||s.uid!==process.getuid?.()||s.pid===e?.pid)continue;let i=Date.parse(`${s.createdAt} UTC`);if(!Number.isFinite(i)||i>=r)continue;let u=await mt(s.pid).catch(f=>{if(n)throw f;return null});if(u===null)return;let o=ot.exec(u??"");if(!o)continue;let c=o[1]==="t"?i+Number(o[2])*1e3:null;a.push({...s,endsAt:c})}return a.length===1?a[0]:void 0}function H(t,e,n){let r=t?bt(t):0,a=t?.reason;return{sessionId:t?gt(t):null,isRunning:!!t||!!e,isManaged:!!t,externalCount:e,totalSeconds:t?.durationSeconds??null,startTime:t?t.startedAt+r:null,reason:a?.kind==="for"&&r!==0?{...a,endsAt:new Date(Date.parse(a.endsAt)+r).toISOString()}:a,prevention:t?.prevention,...n&&{legacySession:n}}}async function Ce(){let t=await ke(),e=await xe(t);if(e&&ge(e))return await Pe(ge),Ce();let n=await $t(t,e),r=t.filter(({executable:a,pid:s})=>(a===A||a==="caffeinate")&&s!==e?.pid).length;return H(e,r,n&&{pid:n.pid,createdAt:n.createdAt,endsAt:n.endsAt})}async function Ee(t,e=H(void 0,null)){try{return await t()}catch(n){return console.error("Cannot read Coffee's state:",n),e}}async function Pe(t=()=>!0){let e=await xe();if(!e||!t(e))return!1;let n=!1;if(O(e,await C(e.pid))){if(!t(e))return!1;try{process.kill(e.pid,"SIGTERM"),n=!0}catch(r){if(r.code!=="ESRCH")throw r}for(let r=0;r<me&&O(e,await C(e.pid));r++){if(r===me-1)throw new Error("Coffee's caffeinate process did not stop");await(0,B.setTimeout)(ht)}}return await g.LocalStorage.removeItem(_),n}async function _e(t,e,n){let r=x(t),a=r===null?void 0:G(e);return yt(async()=>{await Pe();let s=Date.now(),i=t,u=r;a!==void 0&&(u=Math.max(1,Math.ceil((a-s)/1e3)),i=t.map((d,p)=>t[p-1]==="-t"?String(u):d));let o=Se(),c=(0,D.spawn)(A,i,{detached:!0,stdio:"ignore"});await new Promise((d,p)=>{c.once("error",p),c.once("spawn",d)});let f;try{let d=c.pid===void 0?void 0:await C(c.pid);if(!d||d.executable!==A||d.uid!==process.getuid?.())throw new Error("Cannot identify Coffee's caffeinate process");f={...d,version:1,startedAt:s,monotonicStartMs:o,durationSeconds:u,reason:e,prevention:pt(t,u!==null)},await g.LocalStorage.setItem(_,JSON.stringify(f)),c.unref()}catch(d){throw c.kill("SIGTERM"),await g.LocalStorage.removeItem(_),d}return n?.allowScreenSaver&&he(f),Ee(Ce,H(f,null))})}var fn=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],dn={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null},kt="caffeinationReason";async function St(t,e){await m.LocalStorage.setItem(kt,JSON.stringify({sessionId:t,...e}))}async function Re(t,e,n,r){let a=n?.split(/\s+/).filter(Boolean)??[],s=x(a),i;if(process.platform==="win32"){let o=await ue(n,s===null?void 0:G(r));await St(o.sessionId,{reason:r,prevention:o.prevention}),i=o}else{let{preventDisplay:o,allowScreenSaver:c}=(0,m.getPreferenceValues)(),{sessionId:f,prevention:d}=await _e(xt(s!==null,a),r,{allowScreenSaver:o&&c});i={sessionId:f,prevention:d}}let u=vt(t);return e&&await(0,m.showHUD)(e),await u,i}async function vt(t){let e=[];t.menubar&&e.push(Ae("index",{})),t.status&&e.push(Ae("status",{skipScheduleMonitorHeartbeat:!0})),await Promise.all(e)}async function Ae(t,e){try{await(0,m.launchCommand)({name:t,type:m.LaunchType.Background,context:e})}catch{}}function xt(t,e){let n=(0,m.getPreferenceValues)(),r=[];n.preventDisplay&&r.push("d"),n.preventDisk&&r.push("m"),n.preventSystem&&r.push("i"),n.preventSleepOnAC&&r.push("s");let a=[];return(t?n.preventDisplay:r.length===0)&&a.push("-u"),r.length>0&&a.push(`-${r.join("")}`),a.push(...e),a}function Ct(){return process.platform==="win32"?"PC":"Mac"}function Et({display:t,system:e,systemOnAC:n}){let r="because Prevent display sleep and Prevent system sleep are off for this session";if(process.platform==="win32")return e?void 0:`it isn't keeping your PC awake ${t?"because Prevent system sleep is off for this session":r}`;if(!(t||e))return n?`it keeps your Mac awake only on AC power ${r}`:`it isn't keeping your Mac awake ${r}`}function Ie(t,e){let n=e&&Et(e);return n?`Coffee is active ${t}, but ${n}`:e?`${Ct()} will stay awake ${t}`:`Coffee is active ${t}`}async function Pt(t){let{application:e}=t,n=await _t(),r=At(n,e);if(!r)throw new Error(`Application "${e}" is not currently running`);let a=r.windowHandle?` -wh ${r.windowHandle}`:"",{prevention:s}=await Re({menubar:!0,status:!0},void 0,`-w ${r.id}${a}`,{kind:"while",appName:e});return Ie(`while ${e} is running`,s)}async function _t(){if(process.platform==="win32")return(await le()).map(r=>({id:String(r.pid),name:r.name.toLowerCase(),windowHandle:r.windowHandle}));let t=(await V('tell application "System Events" to get the unix id of every process whose background only is false')).split(", ");return(await V('tell application "System Events" to get the name of every process whose background only is false')).split(", ").map((n,r)=>({id:t[r],name:n.toLowerCase()}))}function At(t,e){let n=e.toLowerCase(),r=t.find(a=>a.name===n);return r||t.find(a=>a.name.includes(n)||n.includes(a.name))}
