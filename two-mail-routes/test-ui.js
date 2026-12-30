const M=require('./model'),vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');let checks=0;const eq=(a,b)=>{assert.deepEqual(a,b);checks++};
function element(){return {value:'',textContent:'',attrs:{},style:{},dataset:{},events:{},children:[],appendChild(x){this.children.push(x)},replaceChildren(){this.children=[]},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,f){this.events[k]=f}}}
const ids='card aMix bMix aNum bNum aRest bRest rows barA barB totalA totalB outcome detail mapcap maphead mapbody challenge show hint match reset'.split(' '),els=Object.fromEntries(ids.map(k=>[k,element()]));
vm.runInNewContext(fs.readFileSync('ui.js','utf8'),{RouteModel:M,document:{getElementById:k=>els[k],createElement:element}});
const run=(k,event,value)=>{if(value!==undefined)els[k].value=String(value);els[k].events[event]()};
for(let i=0;i<3;i++){const c=M.cards[i];run('card','change',i);eq(els.outcome.textContent.startsWith('Reversal!'),true);
 let buttons=els.mapbody.children.flatMap(tr=>tr.children.slice(1).map(td=>td.children[0]));eq(buttons.length,81);
 for(let a=1;a<=9;a++)for(let b=1;b<=9;b++){let r=M.calc(c.a,c.b,a,b),n=(a-1)*9+b-1;buttons[n].events.click();eq(els.aMix.value,String(a));eq(els.bMix.value,String(b));eq(els.totalA.textContent,r.A+' / 100');eq(els.totalB.textContent,r.B+' / 100');eq(els.barA.style.width,r.A+'%');eq(els.barB.style.width,r.B+'%');eq(buttons.filter(x=>x.attrs['aria-pressed']==='true').length,1);eq(buttons[n].attrs['aria-pressed'],'true');eq(els.outcome.textContent.startsWith('Reversal!'),r.reverse)}
 run('aMix','input',3);run('bMix','input',7);eq(els.aNum.textContent,3);eq(els.bNum.textContent,7);
 run('match','click');eq(els.aMix.value,els.bMix.value);eq(els.outcome.textContent.startsWith('A wins'),true);
 run('show','click');eq(els.outcome.textContent.startsWith('Reversal!'),true);eq(Math.abs(Number(els.aMix.value)-Number(els.bMix.value)),M.scan(c.a,c.b).closest);eq(els.hint.textContent.includes('Minimum difference'),true);
 run('reset','click');eq([+els.aMix.value,+els.bMix.value],c.start);eq(els.hint.textContent,'')
}
console.log(checks+' mock UI checks')
