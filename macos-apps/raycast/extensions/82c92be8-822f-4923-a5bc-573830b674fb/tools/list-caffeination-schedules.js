"use strict";var a=Object.defineProperty;var S=Object.getOwnPropertyDescriptor;var g=Object.getOwnPropertyNames;var h=Object.prototype.hasOwnProperty;var b=(t,n)=>{for(var e in n)a(t,e,{get:n[e],enumerable:!0})},C=(t,n,e,r)=>{if(n&&typeof n=="object"||typeof n=="function")for(let o of g(n))!h.call(t,o)&&o!==e&&a(t,o,{get:()=>n[o],enumerable:!(r=S(n,o))||r.enumerable});return t};var I=t=>C(a({},"__esModule",{value:!0}),t);var x={};b(x,{default:()=>y});module.exports=I(x);var w=require("@raycast/api");var i=require("@raycast/api");var s=require("@raycast/api");var d=require("@raycast/api");var f=require("@raycast/api");var u=`function lockScreenDelay(domain) {
  const valid = Ref();
  const seconds = $.CFPreferencesGetAppIntegerValue($("idleTime"), $(domain), valid);
  return valid[0] ? Math.max(seconds, 0) : 1200;
}`,R=`ObjC.import("Foundation");
${u}
function run(argv) {
  return String(lockScreenDelay(argv[0]));
}`,v=`function activeAssertions(byPid) {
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
}`,k=`function launchVerdict(pid, state) {
  const keepsDisplayOn = (type) => type === "PreventUserIdleDisplaySleep" || type === "NoDisplaySleepAssertion";
  if (!state.onConsole || state.locked || state.displays === 0) return "blocked";
  if (state.assertions.some((a) => a.pid !== pid && (keepsDisplayOn(a.type) || a.type === "DisplayWake"))) {
    return "blocked";
  }
  if (!state.assertions.some((a) => a.pid === pid && keepsDisplayOn(a.type))) return "unowned";
  return state.delay > 0 && state.idle >= state.delay ? "launch" : "active";
}`,N=`ObjC.import("CoreGraphics");
ObjC.import("IOKit");
${u}
${v}
${k}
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
}`;var Ie=[{label:"10 Minutes",seconds:600},{label:"30 Minutes",seconds:1800},{label:"1 Hour",seconds:1*3600},{label:"2 Hours",seconds:2*3600},{label:"4 Hours",seconds:4*3600},{label:"8 Hours",seconds:8*3600},{label:"12 Hours",seconds:12*3600}],Pe={isRunning:!1,isManaged:!1,sessionId:null,externalCount:process.platform==="win32"?null:0,totalSeconds:null,startTime:null};function l(t){return["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"][t]}function p(t){if(typeof t=="string")try{let n=JSON.parse(t);if(!n||typeof n!="object"||Array.isArray(n))return;let e=n;if(typeof e.day=="string"&&typeof e.from=="string"&&typeof e.to=="string"&&typeof e.IsManuallyDecafed=="boolean"&&typeof e.IsRunning=="boolean")return{day:e.day,from:e.from,to:e.to,IsManuallyDecafed:e.IsManuallyDecafed,IsRunning:e.IsRunning}}catch{}}async function y(){let t=await w.LocalStorage.allItems(),n=Object.values(t).map(p).filter(e=>e!==void 0).sort((e,r)=>m(e.day)-m(r.day));return{schedules:n.map(e=>({day:e.day,from:e.from,to:e.to,paused:e.IsManuallyDecafed,running:e.IsRunning})),count:n.length}}function m(t){return Array.from({length:7},(n,e)=>l(e).toLowerCase()).indexOf(t.toLowerCase())}
