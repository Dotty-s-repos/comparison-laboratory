const M=require('./model'),assert=require('node:assert/strict'),crypto=require('node:crypto'),cp=require('node:child_process');let checks=0,reverse=0,ties=0,assertions=0;const h=crypto.createHash('sha256');
function eq(a,b){assert.deepEqual(a,b);assertions++}function line(x){h.update(JSON.stringify(x)+'\n')}
for(let a0=0;a0<=10;a0++)for(let b0=0;b0<a0;b0++)for(let a1=0;a1<=10;a1++)for(let b1=0;b1<a1;b1++){
 let a=[a0,a1],b=[b0,b1],counts=[0,0,0],closest=null,nearest=[];
 for(let x=1;x<=9;x++)for(let y=1;y<=9;y++){
  let r=M.calc(a,b,x,y);checks++;counts[r.total+1]++;
  eq(r.aGroups.reduce((s,p)=>s+p[0],0),r.A);eq(r.bGroups.reduce((s,p)=>s+p[0],0),r.B);eq(r.aGroups.reduce((s,p)=>s+p[1],0),100);eq(r.bGroups.reduce((s,p)=>s+p[1],0),100);eq(r.reverse,r.total===-1);
  if(x===y)eq(r.total,1);
  if(r.total===0)ties++;
  if(r.reverse){reverse++;let d=Math.abs(x-y);if(closest===null||d<closest){closest=d;nearest=[]}if(d===closest)nearest.push([x,y])}
  line([a0,b0,a1,b1,x,y,r.A,r.B,r.total])
 }
 let scan=M.scan(a,b);eq(scan,{counts:{A:counts[2],B:counts[0],T:counts[1],reverse:counts[0]},closest,nearest});line([counts,scan.closest,scan.nearest])
}
const result={checks,reverse,ties,hash:h.digest('hex')};eq(result,JSON.parse(cp.execFileSync('python',['oracle.py'],{encoding:'utf8'})));
for(let c of M.cards){eq(M.calc(c.a,c.b,...c.start).reverse,true);let t=M.scan(c.a,c.b);console.log(c.name,M.calc(c.a,c.b,...c.start).A,M.calc(c.a,c.b,...c.start).B,t)}
for(let args of [[[11,1],[2,3],1,2],[[1,1],[2,3],0,2],[[1,1],[2,3],1,10],[[1,1],[2,3],1.5,2]]){assert.throws(()=>M.calc(...args));assertions++}
console.log(JSON.stringify({...result,assertions}))
