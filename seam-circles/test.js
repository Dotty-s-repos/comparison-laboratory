const assert=require('node:assert/strict'),{solve,local,explain}=require('./model');
let rings=0,checks=0,assignments=0;
for(let n=3;n<=8;n++)for(let mask=0;mask<2**n;mask++){
 const rules=Array.from({length:n},(_,i)=>(mask>>i)&1);
 const valid=[];
 for(let word=0;word<2**n;word++){
  const s=Array.from({length:n},(_,i)=>(word>>i)&1);
  // count mountains directly, including the two fixed crease ends.
  const fits=rules.every((r,i)=>{const m=(r===1?2:1)+(s[i]===0?1:0)+(s[(i+n-1)%n]===0?1:0);return m===1||m===3});
  if(fits)valid.push(s);
  assignments++;
 }
 rings++;
 for(let t=0;t<3**n;t++){
  let q=t,pins=[];for(let i=0;i<n;i++){pins.push(q%3-1);q=Math.floor(q/3)}
  const expected=valid.filter(s=>pins.every((p,i)=>p<0||p===s[i])).map(s=>s.join("")).sort();
  assert.deepEqual(solve(rules,pins).map(s=>s.join("")).sort(),expected);
  const d=explain(rules,pins);assert.equal(d.solutions.length,expected.length);
  assert.equal(d.fixed,pins.filter(p=>p>=0).length);
  // Local conflict is a count violation only when both incident pins are known.
  const conflict=rules.map((r,i)=>{const a=pins[(i+n-1)%n],b=pins[i];if(a<0||b<0)return "open";const m=(r?2:1)+(a===0)+(b===0);return m===1||m===3?"valid":"conflict"});
  assert.deepEqual(local(rules,pins),conflict);
  checks+=4;
 }
}
console.log({rings,assignments,checks});
