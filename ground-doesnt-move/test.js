const assert=require('node:assert/strict'),G=require('./model'),ref=require('./reference.json');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
for(let [view,i,j,column,zone] of ref){
 const u=(2*i+1)/96,v=(2*j+1)/64;
 eq(G.hit(view,u,v),{column,zone});
 for(let sp of G.species){
  const old=G.fresh(), e=G.edit(old,view,u,v,sp), expected=old.slice();
  if(zone==='ground')expected[column]=sp;
  eq(e.slots,expected);eq(old,G.fresh());
 }
}
for(let c of Object.keys(G.cameras)){
 const box=G.cameras[c];
 for(let x=0;x<12;x++){
  const center=G.center(c,x),visible=x>=box.x&&x<box.x+box.w;
  eq(center!==null,visible);
  if(visible)eq(G.hit(c,center.u,center.v),{column:x,zone:'ground'});
  if(visible){
   const sc=(x+.5-box.x)/box.w, y=G.ground[x];
   eq(G.hit(c,sc,(y-box.y)/box.h),{column:x,zone:'ground'});
   const lower=(y+1-box.y)/box.h;
   if(lower<1)eq(G.hit(c,sc,lower),{column:x,zone:'under soil'});
   eq(G.hit(c,sc,(y-box.y)/box.h-1e-8),{column:x,zone:'sky'});
  }
 }
 for(let [u,v] of [[-1,.5],[1,.5],[.5,-1],[.5,1],[NaN,.5],[.5,Infinity]])eq(G.hit(c,u,v),{column:null,zone:'outside'});
}
eq(G.center('toString',2),null);eq(G.hit('toString',.5,.5),{column:null,zone:'outside'});
for(let seed=0;seed<256;seed++){
 let s=G.session(), exp=G.fresh(),hist=[], view='overview', sp='heart';
 // deterministic operation choices; independent pointer-free edits via explicit file ledger.
 for(let k=0;k<80;k++){
  const n=(seed*37+k*53+((seed+k)%7)*13)%101;
  if(n<20){view=Object.keys(G.cameras)[n%4];s.chooseView(view)}
  else if(n<38){sp=G.species[n%4];s.chooseTool(sp)}
  else if(n<78){let x=((seed+3)*11+k*7)%12, b=G.cameras[view];let visible=x>=b.x&&x<b.x+b.w;let changed=visible&&exp[x]!==sp;
   if(changed){hist.push(exp.slice());exp[x]=sp;}
   eq(s.paint(x).changed,changed);
  }else if(n<91){if(hist.length)exp=hist.pop();s.undo()}
  else{if(exp.some(x=>x!=='empty')){hist.push(exp.slice());exp=G.fresh()}s.reset()}
  eq(s.result(),{slots:exp,view,tool:sp,undo:hist.length});
 }
}
console.log(checks,'model checks passed');
