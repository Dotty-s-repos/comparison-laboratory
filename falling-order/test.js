const assert=require('node:assert/strict'),crypto=require('node:crypto'),f=require('./model'),oracle=require('./oracle.json');
const hash=crypto.createHash('sha256');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
for(const [n,base] of [[3,3],[4,2]]){
 const counts={boards:0,all_same:0,top_bottom_differ:0,bottom_snapshot_differ:0,top_snapshot_differ:0};
 for(let k=0;k<base**(n*n);k++){
  const cells=Array.from(k.toString(base).padStart(n*n,'0'),Number),s=f.stats(cells,n,n);
  const ans=f.MODES.map(m=>f.tick(cells,n,n,m));
  for(const {board,moves} of ans){
   hash.update(board.join('')+':'+moves+'\n');
   const t=f.stats(board,n,n);
   eq(t.grains,s.grains);eq(t.walls,s.walls);eq(t.depth-s.depth,moves);
   eq(board.map((v,i)=>v===2?i:-1).filter(x=>x>=0),cells.map((v,i)=>v===2?i:-1).filter(x=>x>=0));
  }
  const [a,b,c]=ans.map(x=>x.board.join(''));
  counts.boards++;counts.all_same+=Number(a===b&&b===c);counts.top_bottom_differ+=Number(a!==b);
  counts.bottom_snapshot_differ+=Number(b!==c);counts.top_snapshot_differ+=Number(a!==c);
 }
 eq(counts,oracle.counts[n+'x'+n]);
}
eq(hash.digest('hex'),oracle.sha256);
eq(f.MODES.map(m=>f.tick(f.preset('Single fall'),5,5,m).moves),[4,1,1]);
eq(f.MODES.map(m=>f.tick(f.preset('Shared gap'),5,5,m).moves),[1,1,1]);
console.log(checks,'model assertions passed');
