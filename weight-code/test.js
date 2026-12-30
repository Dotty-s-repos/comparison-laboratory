const assert=require("node:assert/strict"),W=require("./circuit");
let assignments=0,checks=0,realGates=0;function ck(a,b){assert.deepEqual(a,b);checks++}
for(let n=1;n<=8;n++){
 const c=W.build(n);ck(c.counts.NOT,Math.ceil(Math.log2(n+1)));
 const seen=new Set(c.used);
 const count={AND:0,OR:0,NOT:0};
 c.nodes.forEach((g,i)=>{if(g.a!==undefined)assert.ok(g.a<i);if(g.b!==undefined)assert.ok(g.b<i);if(seen.has(i)&&Object.hasOwn(count,g.op)){count[g.op]++;realGates++;}});
 ck(count,c.counts);
 for(let mask=0;mask<2**n;mask++){
  const a=Array.from({length:n},(_,i)=>(mask>>i)&1),w=a.reduce((s,x)=>s+x,0),v=W.evaluate(c,a);
  // independent expected inverse using bitwise complement.
  ck(c.outputs.map(o=>v[o.gate]),a.map(x=>1-x));
  ck(c.bits.map(b=>v[b.inverted]),w.toString(2).padStart(c.k,"0").split("").map(x=>1-Number(x)));
  for(const b of c.bits){ck(v[b.positive],(w>>b.j)&1);ck(b.terms.reduce((s,t)=>s+v[t.gate],0),(w>>b.j)&1)}
  // Unambiguous one hot weight term when and only when x_i is zero.
  for(const o of c.outputs){ck(o.terms.filter(t=>v[t.gate]).map(t=>t.w),a[o.i]===0?[w]:[])}
  assignments++;
 }
}
console.log({assignments,checks,realGates});
