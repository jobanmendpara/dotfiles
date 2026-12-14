"use strict";var s=Object.defineProperty;var w=Object.getOwnPropertyDescriptor;var y=Object.getOwnPropertyNames;var S=Object.prototype.hasOwnProperty;var h=(t,n)=>{for(var e in n)s(t,e,{get:n[e],enumerable:!0})},g=(t,n,e,o)=>{if(n&&typeof n=="object"||typeof n=="function")for(let a of y(n))!S.call(t,a)&&a!==e&&s(t,a,{get:()=>n[a],enumerable:!(o=w(n,a))||o.enumerable});return t};var b=t=>g(s({},"__esModule",{value:!0}),t);var P={};h(P,{default:()=>m});module.exports=b(P);var p=require("@raycast/api");var i=require("@raycast/api");var C=require("@raycast/api");var u=require("@raycast/api");var c=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,T=`ObjC.import("Foundation");
${c}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,I=`function activeAssertions(byPid) {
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
}`,v=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,M=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${c}
${I}
${v}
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
}`;var re=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],ce={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null};function d(t){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][t]}function f(t){if(typeof t=="string")try{let n=JSON.parse(t);if(!n||typeof n!="object"||Array.isArray(n))return;let e=n;if(typeof e.day=="string"&&typeof e.from=="string"&&typeof e.to=="string"&&typeof e.IsManuallyDecafed=="boolean"&&typeof e.IsRunning=="boolean")return{day:e.day,from:e.from,to:e.to,IsManuallyDecafed:e.IsManuallyDecafed,IsRunning:e.IsRunning}}catch{}}async function m(){let t=await p.LocalStorage.allItems(),n=Object.values(t).map(f).filter(e=>e!==void 0).sort((e,o)=>l(e.day)-l(o.day));return{schedules:n.map(e=>({day:e.day,from:e.from,to:e.to,paused:e.IsManuallyDecafed,running:e.IsRunning})),count:n.length}}function l(t){return Array.from({length:7},(n,e)=>d(e).toLowerCase()).indexOf(t.toLowerCase())}
