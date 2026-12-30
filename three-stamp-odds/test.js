'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
let modelChecks=0,uiChecks=0;
function check(a,b,ui=false){assert.equal(JSON.stringify(a),JSON.stringify(b));ui?uiChecks++:modelChecks++}
class El{
 constructor(){this.children=[];this.textContent='';this.value='';this.hidden=false;this.attrs={};this.style={};this.handlers={}}
 append(...kids){this.children.push(...kids)}
 replaceChildren(...kids){this.children=kids}
 setAttribute(k,v){this.attrs[k]=v}
 addEventListener(k,v){this.handlers[k]=v}
 fire(k){this.handlers[k]()}
}
const ids=['card','queue','goal','tree','order','same','reveal','feedback','results','totals','rows','mode'];
const elements=Object.fromEntries(ids.map(id=>[id,new El()]));
const ctx=vm.createContext({console,document:{getElementById:id=>elements[id],createElement:()=>new El()}});
const scripts=[...fs.readFileSync('desk.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
check(scripts.length,3);
for(let script of scripts)vm.runInContext(script,ctx);
const run=(s)=>vm.runInContext(s,ctx);
const fixtures=JSON.parse(fs.readFileSync('fixtures.json','utf8'));
for(const [q,expected] of fixtures){
 ctx.q=q;
 const d=run('distributions(q)');
 const rows=Array.from(d.rows,r=>[Array.from(r.pile),r.trees,r.schedules]).sort((a,b)=>a[0][0]-b[0][0]||a[0][1]-b[0][1]);
 check(rows,expected);
 check(d.trees,expected.reduce((n,r)=>n+r[1],0));
 check(d.schedules,expected.reduce((n,r)=>n+r[2],0));
 check(d.schedules,run('factorial(q.length-1)'));
 check(Array.from(run('outcomes(q)')).sort(),expected.map(r=>[r[0].join(','),r[1]]).sort());
}
const cards=run('cards');
check(elements.card.value,'4',true);
check(elements.results.hidden,true,true);
for(let i=0;i<cards.length;i++){
 const c=cards[i];ctx.q=c.q;
 const d=run('distributions(q)'),g=d.rows.find(r=>r.pile.join(',')===c.goal.join(','))||{trees:0,schedules:0};
 const sign=Math.sign(g.trees*d.schedules-g.schedules*d.trees);
 const correct=sign>0?'tree':sign<0?'order':'same';
 elements.card.value=String(i);elements.card.fire('change');
 check(elements.results.hidden,true,true);
 check(elements.queue.children.length,c.q.length,true);
 for(const id of ['tree','order','same','reveal']){
   elements[id].fire('click');
   check(elements.results.hidden,false,true);
   check(elements.totals.textContent,d.trees+' equally likely trees · '+d.schedules+' equally likely schedules',true);
   check(elements.feedback.textContent.includes('Tree '+g.trees+'/'+d.trees),true,true);
   check(elements.feedback.textContent.includes('order '+g.schedules+'/'+d.schedules),true,true);
   if(id!=='reveal')check(elements.feedback.textContent.startsWith(id===correct?'Correct!':'Not quite.'),true,true);
   for(const k of ['tree','order','same'])check(elements[k].attrs['aria-pressed'],String(id===k),true);
   const rows=elements.rows.children;
   check(rows.length,d.rows.length+(d.rows.some(r=>r.pile.join(',')===c.goal.join(','))?0:1),true);
   check(rows.filter(r=>r.className==='row goal').length,1,true);
   for(const row of rows){
     const r=d.rows.find(x=>row.children[0].textContent.startsWith((x.pile[1]?['Reed','Plum','Gold'][x.pile[0]]+' '+x.pile[1]:'Blank 0'))) || {trees:0,schedules:0};
     check(row.children[1].children[0].textContent,(100*r.trees/d.trees).toFixed(2)+'%',true);
     check(row.children[2].children[0].textContent,(100*r.schedules/d.schedules).toFixed(2)+'%',true);
     check(row.children[1].children[2].children[0].style.width,row.children[1].children[0].textContent,true);
   }
 }
}
elements.card.value='4';elements.card.fire('change');elements.reveal.fire('click');
check(elements.mode.textContent,'Most likely pile: tree → Gold 2; order → Blank 0.',true);
let result={fixtures:fixtures.length,trees:fixtures.reduce((n, f)=>n+f[1].reduce((a,r)=>a+r[1],0),0),schedules:fixtures.reduce((n,f)=>n+f[1].reduce((a,r)=>a+r[2],0),0),modelChecks,uiChecks,goal:elements.feedback.textContent,mode:elements.mode.textContent};
fs.writeFileSync('check.json',JSON.stringify(result,null,2)+'\n');console.log(result)
