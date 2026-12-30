'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const model=require('./model');let mc=0,uc=0,shared=0,pinned=0,zero=0;
function ok(v,ui=false){assert.ok(v);ui?uc++:mc++}
function eq(a,b,ui=false){assert.equal(a,b);ui?uc++:mc++}
function near(a,b,t=1e-9){ok(Math.abs(a-b)<=t)}
const fixtures=JSON.parse(fs.readFileSync('reference.json'));
for(const [m,n,angle,e,nodes] of fixtures){
 const c=model.free(angle),r=model.field(m,n,c);near(r.relative,e);eq(r.nodes,nodes);
 let rev=model.field(m,n,model.free(angle+180));near(r.relative,rev.relative);
 for(let i=0;i<r.values.length;i++)near(r.values[i]**2,rev.values[i]**2);
}
for(let m=1;m<=6;m++)for(let n=1;n<=6;n++)for(let y=1;y<=15;y++)for(let x=1;x<=15;x++){
 for(const dial of [-45,20,89]){
  const p=model.pin(m,n,x,y,dial),[a,b]=p.coeff;near(a*a+b*b,1);
  near(model.cell(m,n,p.coeff,x,y),0);
  const angle=model.angleOf(p.coeff);ok(angle>=-90-1e-9&&angle<90);
  if(Math.hypot(model.basis(m,n,x,y),model.basis(n,m,x,y))<1e-10){
   eq(p.kind,'shared node');shared++;near(a,model.free(dial)[0]);near(b,model.free(dial)[1]);
  }else{eq(p.kind,'pin solved');pinned++}
  const f=model.field(m,n,p.coeff);near(f.relative,m===n?(a+b)**2:1);
  if(f.zero){eq(f.nodes,225);zero++}
 }
}
class El{
 constructor(){this.value='';this.children=[];this.attrs={};this.events={};this.textContent='';this.disabled=false;}
 append(...c){this.children.push(...c)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 getAttribute(k){return this.attrs[k]??null}
 addEventListener(k,f){this.events[k]=f}
 fire(k,e={target:this}){this.events[k](e)}
}
const ids=[...fs.readFileSync('desk.html','utf8').matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]),el=Object.fromEntries(ids.map(id=>[id,new El()]));
let ctx=vm.createContext({document:{getElementById:id=>el[id],createElement:()=>new El(),createElementNS:()=>new El()}});
for(const [,script] of fs.readFileSync('desk.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
eq(el.cells.children.length,225,true);
function read(m,n,dial,x,y,locked){
 const p=locked?model.pin(m,n,x,y,dial):{coeff:model.free(dial)},r=model.field(m,n,p.coeff);
 eq(el.energy.textContent,r.relative.toFixed(3),true);
 eq(el.nodes.textContent,r.nodes+' / 225',true);
 eq(el.angle.disabled,locked,true);eq(el.clear.disabled,!locked,true);eq(el.lock.attrs['aria-pressed'],String(locked),true);
 eq(el.pinMarker.attrs.visibility,locked?'visible':'hidden',true);eq(el.selection.attrs.x,String(15+(x-1)*22),true);eq(el.selection.attrs.y,String(15+(y-1)*22),true);
 eq(el.cells.children.filter(e=>e.attrs.class==='node').length,r.nodes,true);
 if(locked)eq(el.residual.textContent,'0.000000',true);
}
read(2,3,-45,7,5,false);
el.add.fire('click');read(2,2,45,7,5,false);eq(el.energy.textContent,'2.000',true);
el.cancel.fire('click');read(2,2,-45,7,5,false);eq(el.nodes.textContent,'225 / 225',true);ok(el.message.textContent.includes('entire sampled field vanishes'),true);
el.shared.fire('click');read(2,4,35,8,8,true);ok(el.message.textContent.includes('not uniquely constrained'),true);
el.clear.fire('click');read(2,4,35,8,8,false);eq(el.dial.textContent,'35°',true);
for(let m=1;m<=6;m++)for(let n=1;n<=6;n++){
 el.m.value=String(m);el.m.fire('change');el.n.value=String(n);el.n.fire('change');
 for(let j of [0,8,78,112,178,224]){
  let x=j%15+1,y=Math.floor(j/15)+1;el.plate.fire('click',{target:el.cells.children[j]});
  read(m,n,35,x,y,false);el.lock.fire('click');read(m,n,35,x,y,true);el.clear.fire('click');read(m,n,35,x,y,false)
 }
}
el.different.fire('click');el.angle.value='88';el.angle.fire('input');read(2,3,88,7,5,false);
el.lock.fire('click');el.x.value='14';el.x.fire('change');read(2,3,88,14,5,true);el.clear.fire('click');read(2,3,88,14,5,false);eq(el.dial.textContent,'88°',true);
const report={fixtures:fixtures.length,pinTrials:pinned+shared,shared,pinned,zero,modelChecks:mc,uiChecks:uc};
fs.writeFileSync('check.json',JSON.stringify(report,null,2)+'\n');console.log(report)
