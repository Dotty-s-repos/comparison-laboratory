const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const {inspect,matches,cards}=require('./model.js');
let checks=0;
const eq=(x,y)=>{assert.deepEqual(x,y);checks++};
for(let a=0;a<=12;a++)for(let b=0;b<=12;b++){
 const m=inspect(a,b);
 eq(m.sumGroups.reduce((x,y)=>x+y,0),m.sum);
 eq(m.productGroups.flatMap(n=>Array(n).fill(1)).length,m.product);
 eq(m.comparison,(m.product-m.sum===0?'same':m.product>m.sum?'multiply':'add'));
 eq(m.comparison==='same',(a-1)*(b-1)===1);
}
eq(matches(),[[0,0],[2,2]]);
for(const p of [[NaN,2],[-1,0],[13,1],[1,1.5],['2',2]]){assert.throws(()=>inspect(...p));checks++}
let modelChecks=checks;
class E{constructor(){this.children=[];this.handlers={};this.attributes={};this.hidden=false;this.textContent='';this.className='';this.value='';this.disabled=false;this.dataset={}}
 setAttribute(k,v){this.attributes[k]=v}getAttribute(k){return this.attributes[k]}
 removeAttribute(k){delete this.attributes[k]}
 append(...el){this.children.push(...el)}replaceChildren(...el){this.children=el}
 addEventListener(k,f){this.handlers[k]=f}
 click(){if(!this.disabled)this.handlers.click?.()}get valueAsNumber(){return this.value.trim()===''?NaN:Number(this.value)}
 input(v){this.value=String(v);this.handlers.input()}
}
let ids='a b swap inputStatus cases results piles trays addition multiplication explain meaning guessStatus reveal showMap map matchText grid'.split(' '),els=Object.fromEntries(ids.map(k=>[k,new E()]));els.a.value=els.b.value='2';
const choices=['add','same','multiply'].map(g=>{let el=new E();el.dataset.guess=g;return el});
const document={getElementById:id=>els[id]||(()=>{throw Error(id)})(),querySelectorAll:s=>{assert.equal(s,'[data-guess]');return choices},createElement:()=>new E()};
const html=fs.readFileSync(__dirname+'/desk.html','utf8');
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
eq(scripts.length,2);
vm.runInNewContext(scripts.join('\n'),{document,console});
eq(els.results.hidden,true);eq(els.cases.children.length,6);
const countTickets=el=>el.children.flatMap(tray=>tray.children).filter(t=>t.className==='ticket').length;
for(let a=0;a<=12;a++)for(let b=0;b<=12;b++){
 els.a.input(a);els.b.input(b);
 eq(els.results.hidden,true);eq(els.reveal.disabled,false);
 const m=inspect(a,b);
 for(let g of choices){g.click();eq(els.results.hidden,true);els.reveal.click();eq(els.results.hidden,false);
 eq(els.addition.textContent,`${a} + ${b} = ${m.sum}`);
 eq(els.multiplication.textContent,`${a} × ${b} = ${m.product}`);
 eq(els.guessStatus.textContent.startsWith('Correct!'),g.dataset.guess===m.comparison);
 eq(countTickets(els.piles),m.sum);eq(countTickets(els.trays),m.product);}
}
els.a.input(2);els.b.input(2);els.showMap.click();
eq(els.map.hidden,false);eq(els.grid.children.length,169);eq(els.grid.children.filter(e=>e.textContent==='✓').length,2);eq(els.grid.children.filter(e=>e.className.includes('chosen')).length,1);
els.a.input('');eq(els.a.getAttribute('aria-invalid'),'true');eq(els.reveal.disabled,true);
els.a.input(1.5);eq(els.reveal.disabled,true);
els.cases.children[3].click();eq(els.a.value,'0');eq(els.b.value,'0');eq(els.a.getAttribute('aria-invalid'),undefined);eq(els.reveal.disabled,false);
els.cases.children[1].click();els.swap.click();eq(els.a.value,'2');eq(els.b.value,'3');eq(els.results.hidden,true);els.showMap.click();eq(els.map.hidden,true);
console.log(JSON.stringify({modelChecks,uiChecks:checks-modelChecks,total:checks,pairs:169,guessTrials:507}));
