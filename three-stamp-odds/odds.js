'use strict';
// A tree with k leaves on the left and n-k on the right admits
// C(n-2,k-1) interleavings of the pre-root merges.
function choose(n,k){let r=1;for(let i=1;i<=k;i++)r=r*(n-i+1)/i;return r}
function factorial(n){let r=1;for(let i=2;i<=n;i++)r*=i;return r}
function distributions(q){
  if(!Array.isArray(q)||q.length<1||q.length>10)throw Error('Expected 1–10 piles');
  const memo=new Map();
  function solve(lo,hi){
    const id=lo+':'+hi;
    if(memo.has(id))return memo.get(id);
    const result=new Map();
    if(hi-lo===1)result.set(key(q[lo]),[1,1]);
    else for(let mid=lo+1;mid<hi;mid++){
      const weight=choose(hi-lo-2,mid-lo-1);
      for(const [a,[at,as]] of solve(lo,mid))for(const [b,[bt,bs]] of solve(mid,hi)){
        const out=key(merge(a.split(',').map(Number),b.split(',').map(Number)));
        const old=result.get(out)||[0,0];
        result.set(out,[old[0]+at*bt,old[1]+as*bs*weight]);
      }
    }
    memo.set(id,result);return result
  }
  const rows=Array.from(solve(0,q.length),([k,[trees,schedules]])=>({pile:k.split(',').map(Number),trees,schedules}));
  rows.sort((a,b)=>a.pile[1]===b.pile[1]?a.pile[0]-b.pile[0]:a.pile[1]-b.pile[1]);
  return {rows,trees:rows.reduce((n,r)=>n+r.trees,0),schedules:rows.reduce((n,r)=>n+r.schedules,0)}
}
function compare(a,b,totalA,totalB){return Math.sign(a*totalB-b*totalA)}
if(typeof module!=='undefined')module.exports={choose,factorial,distributions,compare};
