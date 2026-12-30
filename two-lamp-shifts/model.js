(function(root){
'use strict';
function settings(budget,linked){
  const res=[];
  for(let l=0;l<=budget;l++)for(let r=0;r<=budget-l;r++)if(!linked||l===r)res.push([l,r]);
  return res;
}
function light([l,r]){return [2*l+r,l+2*r]}
function mean2(a,b){const p=light(a),q=light(b);return [p[0]+q[0],p[1]+q[1]]}
function inspect(budget,linked){
  const opts=settings(budget,linked),steady=new Map(),pair=new Map();
  for(const a of opts){
    steady.set(mean2(a,a).join(','),[a,a]);
    for(const b of opts){
      const k=mean2(a,b).join(',');
      if(!pair.has(k))pair.set(k,{count:0,witness:[a,b]});
      pair.get(k).count++;
    }
  }
  return {opts,steady,pair};
}
function feasible(a,b,budget,linked,mode){
  return [a,b].every(([l,r])=>[l,r].every(x=>Number.isInteger(x)&&x>=0&&x<=6)&&l+r<=budget&&(!linked||l===r))&&(mode!=='steady'||a.join(',')===b.join(','));
}
const api={settings,light,mean2,inspect,feasible};
if(typeof module!=='undefined')module.exports=api;else root.LampLab=api;
})(typeof globalThis!=='undefined'?globalThis:this);
