const Marble=(()=>{
 const BASE=[0,0,1,2,3,6],FEST=[1,3,4,6,8,9],N=5,D=6**N;
 function histogram(slots,n=N){
  let h=[1];
  for(let i=0;i<n;i++){
   const next=Array(h.length+Math.max(...slots)).fill(0);
   for(let j=0;j<h.length;j++)for(const v of slots)next[j+v]+=h[j];
   h=next;
  }
  return [...h,...Array(Math.max(0,46-h.length)).fill(0)];
 }
 function compare(h,score){
  const lower=h.slice(0,score).reduce((a,b)=>a+b,0),equal=h[score]||0,above=D-lower-equal;
  return {lower,equal,above,mid:(lower+equal/2)/D,tail:(equal+above)/D};
 }
 function score(slots,rolls){return rolls.reduce((a,i)=>a+slots[i],0)}
 function layoutKey(slots){return slots.join(',')}
 function nextSeed(s){return ((s>>>0)+0x6D2B79F5)>>>0}
 function mix(s){let t=s;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return (t^(t>>>14))>>>0}
 // Deterministic illustrative pseudo-random samples; exact distribution assumes independent uniform slots.
 function roll(s){
  let x;do{s=nextSeed(s);x=mix(s)}while(x>=4294967292);
  return {seed:s,index:x%6}
 }
 return {BASE,FEST,N,D,histogram,compare,score,layoutKey,nextSeed,roll}
})();
if(typeof module!=='undefined')module.exports=Marble;
