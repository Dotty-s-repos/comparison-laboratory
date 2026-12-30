(function(root){
"use strict";
function solve(rules,pins){
 const n=rules.length;
 if(n<3||n>8||pins.length!==n||rules.some(x=>x!==0&&x!==1)||pins.some(x=>x!==-1&&x!==0&&x!==1))throw Error("Invalid ring");
 let solutions=[];
 for(let first=0;first<2;first++){
  const s=[first];
  for(let i=1;i<n;i++)s.push(s[i-1]^rules[i]);
  if((s[n-1]^s[0])!==rules[0])continue;
  if(pins.every((p,i)=>p===-1||p===s[i]))solutions.push(s);
 }
 return solutions;
}
function local(rules,pins){return rules.map((r,i)=>{const a=pins[(i+pins.length-1)%pins.length],b=pins[i];return a<0||b<0?"open":(a^b)===r?"valid":"conflict";});}
function explain(rules,pins){
 const s=solve(rules,pins),odd=rules.reduce((a,b)=>a^b,0),fixed=pins.filter(x=>x>=0).length;
 return {solutions:s,odd,fixed,local:local(rules,pins),reason:odd?"Odd number of opposite rules: walking around the loop reverses its starting seam.":s.length===0?"The loop is consistent, but the pinned seams disagree after propagation.":fixed?"The pins agree with the propagated loop. One completion remains.":"An even number of opposite rules leaves two complementary completions."};
}
const api={solve,local,explain};if(typeof module!=="undefined")module.exports=api;else root.Seam=api;
})(globalThis);
