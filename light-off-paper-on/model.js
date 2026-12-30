'use strict';
const floors={black:[0,0,0],moon:[200,400,800],paper:[1200,600,200]};
function encode(x){let p=Math.max(0,Math.min(1,x));let s=p<=.0031308?12.92*p:1.055*Math.pow(p,1/2.4)-.055;return Math.floor(s*255+.5)}
function hex(rgb){return '#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join('').toUpperCase()}
function mix(ch,power,floor){
 if(ch.length!==3||ch.some(v=>!Number.isInteger(v)||v<0||v>100)||!Number.isInteger(power)||power<0||power>200||!Object.hasOwn(floors,floor))throw Error('invalid control');
 const emission=ch.map(v=>v*power),sum=emission.reduce((a,b)=>a+b,0),screen=emission.map((v,i)=>v+floors[floor][i]),peak=Math.max(...emission);
 const rgb=screen.map(v=>encode(v/10000)),normalized=peak?emission.map(v=>encode(v/peak)):null;
 return {emission,sum,screen,rgb,hex:hex(rgb),ratios:sum?emission.map(v=>v/sum):null,normalized,clip:screen.map(v=>v>10000),weighted:emission.reduce((a,v,i)=>a+v*[2126,7152,722][i],0)/1e8};
}
function sameRatio(a,b){if(!a.sum||!b.sum)return null;return a.emission.every((v,i)=>v*b.sum===b.emission[i]*a.sum)}
if(typeof module==='object')module.exports={floors,encode,hex,mix,sameRatio};
