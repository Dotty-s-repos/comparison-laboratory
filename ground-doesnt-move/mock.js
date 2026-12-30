const assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
class El{
 constructor(tag){this.tag=tag;this.attrs={};this.children=[];this.events={};this.dataset={};this.textContent="";this.value="";this.disabled=false}
 setAttribute(k,v){this.attrs[k]=String(v)}
 replaceChildren(){this.children=[]}
 append(e){this.children.push(e)}
 addEventListener(type,fn){this.events[type]=fn}
 querySelector(sel){const m=sel.match(/data-plot="(\d+)"/);return this.children.find(e=>e.dataset.plot===m[1])}
 focus(){doc.activeElement=this}
 getBoundingClientRect(){return {left:100,top:80,width:600,height:400}}
 fire(type,e={}){this.events[type](e)}
}
const ids=Object.fromEntries(['scene','status','plots','view','tool','undo','reset','summary','ledger'].map(id=>[id,new El(id)]))
const doc={getElementById:id=>ids[id],createElementNS:(_,tag)=>new El(tag),createElement:tag=>new El(tag)}
const html=fs.readFileSync('play.html','utf8'),ctx=vm.createContext({document:doc});for(const m of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(m[1],ctx)
function change(id,v){ids[id].value=v;ids[id].fire('change')}
function click(x,y){ids.scene.fire('click',{clientX:100+600*x,clientY:80+400*y})}
function plant(x){ids.plots.querySelector('[data-plot="'+x+'"]').fire('click')}
function summary(words){eq(ids.summary.textContent,words)}
function svg(el,root=false){const tag=root?'svg':el.tag;const at={...el.attrs,...(root?{xmlns:'http://www.w3.org/2000/svg',width:720,height:480}: {})};const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');return '<'+tag+Object.entries(at).map(([k,v])=>' '+k+'="'+esc(v)+'"').join('')+'>'+esc(el.textContent)+el.children.map(c=>svg(c)).join('')+'</'+tag+'>'}
summary('0 / 12 planted · 0 undoable edits');eq(ids.plots.children.length,12);eq(ids.undo.disabled,true);
plant(0);summary('1 / 12 planted · 1 undoable edits');eq(doc.activeElement.dataset.plot,'0');plant(0);summary('1 / 12 planted · 1 undoable edits');
change('tool','plume');click((4.5)/12,(4.5)/8);summary('2 / 12 planted · 2 undoable edits');
click(4.5/12,1/8);summary('2 / 12 planted · 2 undoable edits');eq(ids.status.textContent,'No change: sky over plot 5.');
click(4.5/12,7/8);summary('2 / 12 planted · 2 undoable edits');eq(ids.status.textContent,'No change: under soil over plot 5.');
change('view','west');eq(ids.plots.children.length,6);summary('2 / 12 planted · 2 undoable edits');
eq(ids.plots.children[4].textContent,'5 · Silver plume');change('view','east');eq(ids.plots.children[0].dataset.plot,'6');summary('2 / 12 planted · 2 undoable edits');
change('tool','oat');plant(9);summary('3 / 12 planted · 3 undoable edits');
change('view','middle');eq(ids.plots.children[0].dataset.plot,'3');eq(ids.plots.children[1].textContent,'5 · Silver plume');
change('view','overview');eq(ids.plots.children[0].textContent,'1 · Quaking heart');eq(ids.plots.children[9].textContent,'10 · Golden oat');
fs.writeFileSync('overview.svg',svg(ids.scene,true));
change('view','west');fs.writeFileSync('detail.svg',svg(ids.scene,true));
ids.reset.fire('click');summary('0 / 12 planted · 4 undoable edits');ids.reset.fire('click');eq(ids.status.textContent,'Garden already clear.');summary('0 / 12 planted · 4 undoable edits');
ids.undo.fire('click');summary('3 / 12 planted · 3 undoable edits');ids.undo.fire('click');summary('2 / 12 planted · 2 undoable edits');
ids.undo.fire('click');ids.undo.fire('click');summary('0 / 12 planted · 0 undoable edits');eq(doc.activeElement,ids.view);eq(ids.undo.disabled,true);
change('tool','heart');click(0.5/6,(4.5-2)/4);summary('1 / 12 planted · 1 undoable edits');eq(ids.plots.children[0].textContent,'1 · Quaking heart');
change('tool','empty');plant(0);summary('0 / 12 planted · 2 undoable edits');ids.undo.fire('click');summary('1 / 12 planted · 1 undoable edits');
console.log(checks,'mock UI checks passed');
