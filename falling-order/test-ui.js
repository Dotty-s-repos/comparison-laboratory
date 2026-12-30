const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),f=require('./model');let checks=0;
function eq(a,b){assert.deepEqual(a,b);checks++}
class Node{constructor(){this.children=[];this.attrs={};this.events={};this.value='Single fall';this.textContent='';this.className='';this.disabled=false}
 append(n){this.children.push(n)}setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,v){this.events[k]=v}click(){if(!this.disabled)this.events.click?.()}}
const nodes={};function get(id){return nodes[id]??=new Node()}
const page=fs.readFileSync('desk.html','utf8');const scripts=[...page.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
const ctx=vm.createContext({document:{getElementById:get,createElement:()=>new Node()}});
scripts.forEach(s=>vm.runInContext(s,ctx));
function board(id){return get(id).children.map(x=>['·','●','▧'].indexOf(x.textContent))}
function check(start,states,tick){
 eq(board('edit-grid'),start);eq(get('round').textContent,'Tick '+tick);
 const s=f.stats(start,5,5);eq(get('edit-count').textContent,s.grains+' grains · '+s.walls+' walls');
 eq(get('undo').disabled,tick===0);eq(get('reset').disabled,tick===0);
 for(const m of f.MODES){
  const b=states[m].board,t=f.stats(b,5,5);eq(board('grid-'+m),b);
  eq(get('count-'+m).textContent,t.grains+' grains · '+t.walls+' walls · '+t.bottom+' on floor · depth '+t.depth+' · last moves '+states[m].moves);
  eq(get('grid-'+m).children.every(c=>c.attrs['aria-hidden']==='true'),true);
  for(const [i,v] of b.entries())eq(get('grid-'+m).attrs['aria-label'].includes('Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+': '+['Empty','Grain','Wall'][v]),true);
 }
 start.forEach((v,i)=>eq(get('edit-grid').children[i].attrs['aria-label'],'Row '+(Math.floor(i/5)+1)+', column '+(i%5+1)+': '+['Empty','Grain','Wall'][v]));
}
for(const name of Object.keys(f.presets)){
 get('preset').value=name;get('load').click();let start=f.preset(name);
 let states=Object.fromEntries(f.MODES.map(m=>[m,{board:start,moves:0}]));
 let history=[];
 check(start,states,0);
 for(let k=0;k<10;k++){
  get('step').click();history.push(states);
  states=Object.fromEntries(f.MODES.map(m=>[m,f.tick(states[m].board,5,5,m)]));check(start,states,k+1);
 }
 for(let k=9;k>=0;k--){get('undo').click();check(start,history.pop(),k)}
 get('five').click();check(start,f.MODES.reduce((o,m)=>{let state={board:start,moves:0};for(let i=0;i<5;i++)state=f.tick(state.board,5,5,m);o[m]=state;return o},{}),5);
 // Actual edit updates all trays and counts while stopped. Same ink is a no-op.
 for(const [i,v] of [[0,2],[1,1],[0,0]]) {
  get('ink'+v).click();for(const j of [0,1,2])eq(get('ink'+j).attrs['aria-pressed'],String(j===v));
  get('edit-grid').children[i].click();start=start.slice();start[i]=v;check(start,Object.fromEntries(f.MODES.map(m=>[m,{board:start,moves:0}])),0);
 }
 get('step').click();get('edit-grid').children[0].click();eq(get('round').textContent,'Tick 1');
 get('reset').click();check(start,Object.fromEntries(f.MODES.map(m=>[m,{board:start,moves:0}])),0);
}
console.log(checks,'DOM-mock assertions passed');
