const assert=require("node:assert/strict"),M=require("./model.js"),f=require("./fixtures.json");
let tests=0;
function close(a,b,t=1e-8){assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);tests++}
const previous=new Map();let reversals=[];
for(const x of f){
 const c=M.compare(x.shape,x.n,x.r);
 for(const [a,b] of [[c.initial,x.initial],[c.outline,x.outline],[c.gap,x.hole],[c.material,x.material],[c.error,x.error],[x.exact,x.initial+x.hole]])close(a,b);
 assert.equal(c.n,4*x.n);
 for(let i=0;i<c.n;i++){
   const [a,b]=c.before[i],[u,v]=c.after[i];
   close(u*u+v*v-a*a-b*b,x.r*x.r,1e-9);
   close(a*v-b*u,0,1e-9);
 }
 const k=x.shape+":"+x.r,old=previous.get(k);
 if(old!==undefined&&Math.abs(c.error)>old+1e-10)reversals.push([x.shape,x.r,x.n]);
 if(x.shape==="around")for(let i=0;i<c.after.length;i++){
  const a=c.after[i],b=c.after[(i+1)%c.after.length],dx=b[0]-a[0],dy=b[1]-a[1];
  const t=Math.max(0,Math.min(1,-(a[0]*dx+a[1]*dy)/(dx*dx+dy*dy)));
  assert.ok(Math.hypot(a[0]+t*dx,a[1]+t*dy)>=x.r-1e-10);
 }
 if(x.n===128)assert.ok(Math.abs(c.error)<0.002);
 previous.set(k,Math.abs(c.error));
}
assert.throws(()=>M.compare("unknown",1,0));assert.throws(()=>M.compare("side",3,0));assert.throws(()=>M.compare("side",4,36));assert.throws(()=>M.push([0,0],1));
assert.deepEqual(reversals,Array.from({length:15},(_,i)=>["around",i+21,4]));console.log({cases:f.length,numericChecks:tests,nonmonotoneSteps:reversals.length,convergence:"all fine meshes < 0.002% error"});
