const assert=require('node:assert/strict'),fs=require('node:fs'),M=require('./model');
let checks=0;
for(const rec of JSON.parse(fs.readFileSync(__dirname+'/oracle.json'))){
  const a=M.inspect(rec.budget,rec.linked);
  assert.equal(a.opts.length,rec.states);
  const parse=k=>k.split(',').map(Number);
  const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
  assert.deepEqual([...a.steady.keys()].map(parse).sort(cmp),rec.steady);
  assert.deepEqual([...a.pair].map(([k,v])=>[...parse(k),v.count]).sort(cmp),rec.pairs);
  for(const [k,o] of a.pair){assert(M.feasible(...o.witness,rec.budget,rec.linked,'alternate'));assert.equal(M.mean2(...o.witness).join(','),k);checks+=2}
  for(const p of a.opts)for(const q of a.opts){assert(M.feasible(p,q,rec.budget,rec.linked,'alternate'));assert.equal(M.feasible(p,q,rec.budget,rec.linked,'steady'),p.join(',')===q.join(','));checks+=2}
  checks+=3;
}
for(const [goal,s,p,l] of [[[12,12],true,true,true],[[20,10],true,true,false],[[23,13],false,true,false],[[26,10],false,false,false]]){
 const a=M.inspect(6,false),b=M.inspect(6,true),k=goal.join(',');
 assert.equal(a.steady.has(k),s);assert.equal(a.pair.has(k),p);assert.equal(b.pair.has(k),l);checks+=3;
}
console.log(checks,'independent model assertions passed');
