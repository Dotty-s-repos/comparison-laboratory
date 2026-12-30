const F=require('fs'),vm=require('vm'),assert=require('assert/strict'),M=require('./model.js'),O=require('./oracle.json');let checks=0;
const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
for(const [key,v] of Object.entries(O)){
 let [t,k]=key.split(',').map(Number),q=M.search(t,k);
 eq(q.total,v.total);eq(q.exact,v.exact);eq(q.nearest,v.nearest);
 const g=(a,b)=>b?g(b,a%b):a;const err=q.error;
 eq(err?(err[0]===0?'0':err[0]/g(...err)+'/'+err[1]/g(...err)).replace(/\/1$/,''):null,v.error);
 for(const s of q.nearest){const a=M.assess(s,t,k);eq(a.legal,true);eq(a.matchesSpan,true);eq(a.matchesRatio,q.exact.length>0)}
}
let mockChecks=0;const meq=(a,b)=>{assert.deepEqual(a,b);mockChecks++};
const n={};let document;
class Node {constructor(){this.children=[];this.attrs={};this.handlers={};this.value='';this.disabled=false;this.textContent='';} append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.handlers[k]=v}click(){if(!this.disabled){document.activeElement=this;this.handlers.click?.()}}focus(){document.activeElement=this}set(v){this.value=String(v);this.handlers.change?.()}}
document={getElementById(k){return n[k]??=new Node()},createElement(){return new Node()},activeElement:null};
const ctx=vm.createContext({document});vm.runInContext(F.readFileSync('model.js','utf8')+'\n'+F.readFileSync('ui.js','utf8'),ctx);
const val=e=>JSON.parse(vm.runInContext('JSON.stringify('+e+')',ctx));
function current(){return val('({s:card().s,t:card().t,k:card().k})')}
function check(){let {s,t,k}=current(),a=M.assess(s,t,k),q=M.search(t,k);meq(n.ratio.textContent,a.ratio[1]===1?a.ratio[0]+':1':a.ratio.join('/')+' : 1');meq(n.spans.textContent,a.spans.join(' / '));meq(n.count.textContent.startsWith(q.total.toLocaleString('en-US')+' valid equal-span ordered layouts to search; '+q.exact.length+' exact'),true);meq(n.diagram.attrs['aria-label'].includes(a.spans.join(' and ')),true);meq(n.result.className,a.legal&&a.matchesRatio&&a.matchesSpan?'ok':'bad')}
function undo(){n.undo.click();check()}
for(let i=0;i<3;i++){n.cards.children[i].click();check();let start=current();if(i===1)F.writeFileSync('sample-mismatch.svg','<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">'+n.diagram.innerHTML+'</svg>');n.reveal.click();let r=M.search(start.t,start.k);meq(n.solutions.hidden,false);meq(n.solutions.children.length,1+(r.exact.length||r.nearest.length));
 n.nearest.click();check();meq(current().s,r.nearest[0]);undo();meq(current(),start);
 // Every gear select and its Undo restores exact prior value.
 for(let j=0;j<4;j++)for(let v=12;v<=72;v++){if(v===start.s[j])continue;n.gearInputs.children[j].children[0].set(v);check();meq(current().s[j],v);undo();meq(current(),start)}
 for(const v of [4,6,8,9,10,12,15,16,18,20,25,30,36]){if(v===start.t)continue;n.target.set(v);check();undo();meq(current(),start)}
 for(const v of [0,25,36,76,80,84,108,143]){if(v===start.k)continue;n.span.set(v);check();undo();meq(current(),start)}
 n.nearest.click();check();F.writeFileSync('sample-'+i+'.svg','<svg xmlns="http://www.w3.org/2000/svg" width="480" height="300" viewBox="0 0 480 300">'+n.diagram.innerHTML+'</svg>');
}
for(let i=0;i<3;i++){n.cards.children[i].click();check();meq(current().s,M.search(current().t,current().k).nearest[0])}
n.reset.click();meq(current().s,M.presets[2].start);
console.log('model',checks,'mock UI',mockChecks)
