'use strict';
const LIMIT=[12,72];
const gcd=(a,b)=>b?gcd(b,a%b):a;
function ratio(s){let n=s[1]*s[3],d=s[0]*s[2],g=gcd(n,d);return [n/g,d/g]}
const spans=s=>[s[0]+s[1],s[2]+s[3]];
const legal=s=>s.length===4&&s.every(x=>Number.isInteger(x)&&x>=12&&x<=72)&&s[0]<s[1]&&s[2]<s[3];
const groups=new Map();
for(let a=12;a<=72;a++)for(let b=a+1;b<=72;b++){let k=a+b;if(!groups.has(k))groups.set(k,[]);groups.get(k).push([a,b])}
function search(target,span=0){
 let exact=[],nearest=[],error=null,total=0;
 for(const [k,pairs] of groups)if(!span||k===span)for(const [a,b] of pairs)for(const [c,d] of pairs){
  let n=b*d,den=a*c,err=Math.abs(n-target*den),s=[a,b,c,d];total++;
  if(!err)exact.push(s);
  if(!error||err*error[1]<error[0]*den){nearest=[s];error=[err,den]}
  else if(err*error[1]===error[0]*den)nearest.push(s)
 }
 return {exact,nearest,total,error};
}
const presets=[
 {name:'The eighty-tooth bracket',target:12,span:80,start:[16,60,20,64]},
 {name:'Only one shared span',target:20,span:0,start:[12,48,14,70]},
 {name:'The impossible bracket',target:20,span:84,start:[12,72,14,70]},
];
function assess(s,t,k){
 let [a,b]=spans(s);return {legal:legal(s),ratio:ratio(s),spans:[a,b],matchesRatio:s[1]*s[3]===t*s[0]*s[2],matchesSpan:a===b&&(!k||a===k)};
}
if(typeof module!=='undefined')module.exports={ratio,spans,legal,search,presets,assess};
