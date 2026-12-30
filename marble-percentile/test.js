const A=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs'),vm=require('node:vm'),M=require('./model');
let checks=0;
function eq(a,b){A.deepEqual(a,b);checks++}
const hash=crypto.createHash('sha256');let layouts=0;
function visit(slots=[],min=0){
 if(slots.length===6){
  const h=M.histogram(slots);eq(h.length,46);eq(h.reduce((a,b)=>a+b),7776);eq(h,M.histogram([...slots].reverse()));
  hash.update(slots.join(',')+':'+h.join(',')+'\n');layouts++;
  for(let score=0;score<46;score++){const t=M.compare(h,score);eq(t.lower+t.equal+t.above,7776);eq(t.equal,h[score]);close(t.mid+t.tail,1+t.equal/(2*7776));}
  return
 }
 for(let i=min;i<10;i++)visit([...slots,i],i)
}
// Rounding: midpoint identity is mathematical, tolerate machine epsilon.
function close(a,b){A(Math.abs(a-b)<1e-12);checks++}
visit();eq(layouts,5005);eq(hash.digest('hex'),fs.readFileSync('oracle.sha256','utf8').trim());
for(const slots of [M.BASE,M.FEST,[0,0,0,0,0,0],[9,9,9,9,9,9],[0,9,2,7,4,1]]){
 const h=Array(46).fill(0);
 for(let n=0;n<7776;n++){let i=n,rolls=[];for(let j=0;j<5;j++){rolls.push(i%6);i=Math.floor(i/6)}h[M.score(slots,rolls)]++}
 eq(h,M.histogram(slots));
}
eq(M.compare(M.histogram(M.BASE),20).above+M.compare(M.histogram(M.BASE),20).equal,236);
eq(M.compare(M.histogram(M.FEST),20).above+M.compare(M.histogram(M.FEST),20).equal,6544);
let s=20261225,seen=Array(6).fill(0);for(let i=0;i<30000;i++){const r=M.roll(s);eq(r,M.roll(s));A(r.index>=0&&r.index<6);seen[r.index]++;s=r.seed}
console.log('Illustrative sample slot counts',seen);
class E{
 constructor(){this.children=[];this.attrs={};this.events={};this.style={};this.value='';this._text=''}
 set textContent(t){this._text=String(t);this.children=[]}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('')}
 append(...xs){this.children.push(...xs)}
 setAttribute(k,v){this.attrs[k]=v}addEventListener(k,f){this.events[k]=f}
 click(){if(!this.disabled)this.events.click?.({})}
}
const ids=['drop','all','restart','status','rolls','play','target','target-value','example','distributions','finding','custom','apply','festival','same','edit-status'];
const els=Object.fromEntries(ids.map(x=>[x,new E()]));
const doc={createElement:()=>new E(),getElementById:id=>els[id]};
const ctx=vm.createContext({document:doc});for(const[,s]of fs.readFileSync('desk.html','utf8').matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(s,ctx);
function text(id,part){A(els[id].textContent.includes(part),els[id].textContent);checks++}
function input(i,val){els.custom.children[i].children[0].value=String(val)}
text('finding','3.03% vs 84.16%');text('distributions','7,540 lower · 80 tied · 156 higher'); // 236 isn't necessarily directly displayed; below counts separately
els.drop.click();text('status','1 of 5');const original=els.play.textContent;
els.apply.click();text('edit-status','unchanged');eq(els.play.textContent,original);
input(0,10);els.apply.click();text('edit-status','Nothing changed');eq(els.play.textContent,original);
els.all.click();text('status','All five');eq(els.drop.disabled,true);eq(els.all.disabled,true);
const old=els.play.children[1].textContent.match(/Layout best: (\d+) points/)[1];
els.same.click();text('status','0 of 5');text('finding','same chance');eq(els.play.children[0].textContent,els.play.children[1].textContent.replace('Custom','Lantern'));
els.festival.click();text('play','Layout best: '+old+' points');text('finding','3.03% vs 84.16%');
for(let i=0;i<46;i++){els.target.value=String(i);els.target.events.input();eq(els['target-value'].textContent,String(i));eq(els.distributions.children.length,2);for(const box of els.distributions.children){const h=box.children[3];eq(h.children.length,46);eq(h.children.filter(x=>x.className.includes('mark')).length,1)}}
els.example.click();eq(els['target-value'].textContent,'20');els.drop.click();els.restart.click();text('status','0 of 5');
input(0,0);input(1,1);input(2,2);input(3,3);input(4,4);input(5,5);els.apply.click();text('edit-status','Configuration applied');text('play','Custom');text('play','Layout best: —');els.all.click();text('status','All five');
console.log(checks+' independent numerical, deterministic sample and DOM-mock checks');
