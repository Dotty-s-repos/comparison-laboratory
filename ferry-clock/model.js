/* The ferry doesn't count frames. Integer-time educational toy; no real sailing physics. */
(function(root){
"use strict";
const STEP=20, DURATION=6000;
const INPUTS=[
  {at:0,throttle:6,rudder:0},
  {at:731,throttle:6,rudder:1},
  {at:1697,throttle:4,rudder:-1},
  {at:2331,throttle:8,rudder:0},
  {at:3579,throttle:7,rudder:-1},
  {at:4123,throttle:5,rudder:1},
  {at:5033,throttle:3,rudder:0}
];
const CADENCES={
 "60-ish fps":[16,17,17],
 "30-ish fps":[33,33,34],
 "15-ish fps":[66,67,67],
 "Uneven":[9,41,13,37,29,71],
 "Stall across turn":[16,17,17]
};
function frames(name,duration=DURATION){
 if(!Object.hasOwn(CADENCES,name)||!Number.isSafeInteger(duration)||duration<0)throw Error("Invalid cadence or duration");
 const pattern=CADENCES[name], out=[];let t=0,i=0;
 while(t<duration){
   let d=name==="Stall across turn"&&t===1600?480:pattern[i%pattern.length];
   d=Math.min(d,duration-t);out.push(d);t+=d;i++;
 }
 return out;
}
function control(t,events){let c=events[0];for(const e of events){if(e.at>t)break;c=e}return c}
function approach(v,target){return v+Math.sign(target-v)}
function advance(s,c){const vx=approach(s.vx,c.throttle),vy=approach(s.vy,c.rudder*3);
 return {tick:s.tick+1,x:s.x+vx,y:s.y+vy,vx,vy}}
function run(ds,mode="fixed",events=INPUTS){
 if(!["fixed","rounded","snapshot"].includes(mode))throw Error("Invalid mode");
 if(!Array.isArray(ds)||ds.some(d=>!Number.isSafeInteger(d)||d<=0))throw Error("Invalid frame duration");
 if(!events.length||events[0].at!==0||events.some((e,i)=>!Number.isSafeInteger(e.at)||(i&&e.at<=events[i-1].at)||!Number.isInteger(e.throttle)||e.throttle<0||e.throttle>8||![-1,0,1].includes(e.rudder)))throw Error("Invalid inputs");
 let t=0,carry=0,s={tick:0,x:0,y:0,vx:0,vy:0};
 const trace=[s],samples=[{time:0,carry:0,updates:0,...s}];
 for(const d of ds){
   t+=d;
   let n;
   if(mode==="rounded"){n=Math.floor((d+STEP/2)/STEP);carry=0}
   else {carry+=d;n=Math.floor(carry/STEP);carry-=n*STEP}
   for(let j=0;j<n;j++){
     const c=control(mode==="snapshot"?t:s.tick*STEP,events);
     s=advance(s,c);trace.push(s);
   }
   samples.push({time:t,carry,updates:n,...s});
 }
 return {trace,samples,final:s,wall:t,sim:s.tick*STEP,mode}
}
const api={STEP,DURATION,INPUTS,CADENCES,frames,control,advance,run};
if(typeof module!=="undefined")module.exports=api;else root.FerryClock=api;
})(typeof globalThis==="undefined"?this:globalThis);
