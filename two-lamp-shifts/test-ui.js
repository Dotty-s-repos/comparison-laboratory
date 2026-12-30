const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),M=require('./model');
const markup=fs.readFileSync(__dirname+'/desk.html','utf8');
const code=[...markup.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
function start(){
 const elements={},doc={activeElement:null,getElementById:id=>elements[id],createElement:t=>make(t)};
 function make(id){return {id,value:'',disabled:false,textContent:'',innerHTML:'',style:{},children:[],events:{},replaceChildren(...x){this.children=x},
 addEventListener(e,f){this.events[e]=f},focus(){doc.activeElement=this}}}
 for(const m of markup.matchAll(/\sid="([^"]+)"/g))elements[m[1]]=make(m[1]);
 const ctx=vm.createContext({document:doc});
 code.forEach(s=>vm.runInContext(s,ctx));
 function change(id,value){const e=elements[id];assert(!e.disabled);e.value=String(value);e.focus();e.events.change()}
 function click(id){const e=elements[id];assert(!e.disabled);e.focus();e.events.click()}
 return {e:elements,doc,change,click};
}
let n=0;
const goals=[[12,12],[20,10],[23,13],[26,10]];
for(let budget=0;budget<=6;budget++)for(const linked of [false,true])for(const mode of ['steady','alternate']){
  const data=M.inspect(budget,linked),m=mode==='steady'?data.steady:data.pair;
  const {e,doc,change,click}=start();
  change('budget',budget);change('linked',linked?'linked':'split');change('mode',mode);
  assert.equal(e.first.children.length,data.opts.length);assert.equal(e.second.disabled,mode==='steady');n+=2;
  for(let goal=0;goal<4;goal++){
    change('goal',goal);
    const target=goals[goal].join(','),possible=m.has(target);
    assert.equal(e.availability.textContent.includes('is reachable'),possible);
    assert.equal(e.witness.disabled,!possible||e.status.textContent.includes('Exact match!'));
    n+=2;
    if(!e.witness.disabled){
      const before=[e.first.value,e.second.value];click('witness');
      assert(e.status.textContent.includes('Exact match!'));assert.equal(doc.activeElement,e.first);
      assert.equal(e.left.textContent,String(goals[goal][0]/2));assert.equal(e.right.textContent,String(goals[goal][1]/2));
      click('undo');assert.deepEqual([e.first.value,e.second.value],before);n+=5;
    }
  }
  const key=a=>a.join(',');
  for(const a of data.opts){
    change('first',key(a));
    for(const b of mode==='steady'?[a]:data.opts){
      if(mode==='alternate')change('second',key(b));
      const g=M.mean2(a,b);
      assert.equal(e.left.textContent,String(g[0]/2));assert.equal(e.right.textContent,String(g[1]/2));
      assert.equal(e.first.value,key(a));assert.equal(e.second.value,key(b));
      assert.equal((e.plot.innerHTML.match(/<circle /g)||[]).length,m.size+1);
      n+=5;
    }
  }
  if(!e.reset.disabled){const before=[e.first.value,e.second.value];click('reset');assert.equal(e.first.value,'0,0');assert.equal(e.second.value,'0,0');assert.equal(doc.activeElement,e.first);click('undo');assert.deepEqual([e.first.value,e.second.value],before);n+=4}
}
const {e,doc,change,click}=start();
change('goal',2);change('mode','alternate');click('witness');assert.equal(e.left.textContent,'11.5');assert.equal(e.right.textContent,'6.5');
change('linked','linked');assert.equal(e.availability.textContent.includes('impossible'),true);click('undo');assert(e.status.textContent.includes('Exact match!'));assert.equal(e.linked.value,'split');n+=5;
console.log(n,'mock UI checks passed');
if(process.argv.includes('--samples')){
  const {e,change,click}=start();
  change('goal',2);fs.writeFileSync(__dirname+'/steady.svg',e.plot.innerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
  change('mode','alternate');click('witness');fs.writeFileSync(__dirname+'/alternate.svg',e.plot.innerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
  change('linked','linked');fs.writeFileSync(__dirname+'/linked.svg',e.plot.innerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
}
