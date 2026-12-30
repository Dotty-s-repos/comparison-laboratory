'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),m=require('./model');
let model=0,ui=0;
function eq(a,b,u=false){assert.equal(JSON.stringify(a),JSON.stringify(b));u?ui++:model++}
const fixtures=JSON.parse(fs.readFileSync('fixtures.json'));
for(let [n,g,s,c] of fixtures){
 eq(m.canonical(g,n),s);eq(m.count(g,n).toString(),String(c));eq(m.decode(s,n),g);eq(m.decode(m.full(g,n),n),g);
 eq(m.canonical(m.decode(m.full(g,n),n),n),s);
}
let rows=[''];for(let len=1;len<=3;len++){for(let i=0;i<4**len;i++){let word=i.toString(4).padStart(len,'0').replaceAll('0','.');rows.push(word)}}
let bins=new Map,raws=0;
function explore(prefix,left){
 if(prefix.length){const raw=prefix.join('/'),g=m.decode(raw,3),id=g.join(''),old=bins.get(id);
 if(!old)bins.set(id,{g,c:1,short:raw,ties:1});else{old.c++;if(raw.length<old.short.length){old.short=raw;old.ties=1}else if(raw.length===old.short.length)old.ties++}
 raws++}
 if(left)for(let r of rows)explore([...prefix,r],left-1)
}
explore([],3);eq(bins.size,4**9);eq(raws,85+85**2+85**3);
for(let {g,c,short,ties} of bins.values()){eq(m.canonical(g,3),short);eq(m.count(g,3).toString(),String(c));eq(ties,1)}
let rng=39849;function next(){rng=(Math.imul(rng,1664525)+1013904223)>>>0;return rng}
for(let k=0;k<2000;k++){let n=k%2?8:4,g=Array.from({length:n*n},()=>next()%7<4?0:1+next()%3),s=m.canonical(g,n);eq(m.decode(s,n),g);eq(m.canonical(m.decode(s,n),n),s);eq(m.stats(m.full(g,n),n).extra,n*n+n-1-s.length)}
for(let bad of ['x','1 2','1\n','.....','////','1/.x']){assert.throws(()=>m.decode(bad,4));model++}
class E{constructor(){this.children=[];this.style={};this.attrs={};this.events={};this.value='';this.textContent='';this.disabled=false;this.className='';this.tabIndex=0}append(...x){this.children.push(...x)}replaceChildren(...x){this.children=x}setAttribute(k,v){this.attrs[k]=String(v)}addEventListener(k,f){this.events[k]=f}fire(k,e){if(!this.disabled)this.events[k]?.(e)}focus(){this.fire('focus')}}
let html=fs.readFileSync('desk.html','utf8'),els=Object.fromEntries([...html.matchAll(/\bid="([^"]+)"/g)].map(a=>[a[1],new E()])),ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new E()}});
for(let [,script]of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(script,ctx);
let e=els;eq(e.count.textContent,'780',true);eq(e.canon.textContent,'(empty string)',true);
for(let n of [4,8]){
 e.size.value=String(n);e.size.fire('change');eq(e.editor.children.length,n*n,true);
 e.palette.children[1].fire('click');let b=e.editor.children[0];b.focus();b.fire('keydown',{key:'ArrowRight',preventDefault(){}});eq(e.editor.children[1].tabIndex,0,true);e.editor.children[1].fire('click');eq(e.canon.textContent,'.1',true);eq(e.editor.children[1].attrs['aria-label'],'Row 1, column 2, coral',true);
 e.sendfull.fire('click');eq(e.raw.value.length,n*n+n-1,true);eq(e.status.textContent,'Same picture as the editor. Can shorten.',true);e.normalize.fire('click');eq(e.raw.value,'.1',true);
 for(let v of ['invalid','1 2','.'.repeat(n+1),'/'.repeat(n)]){e.raw.value=v;e.raw.fire('input');eq(e.adopt.disabled,true,true);eq(e.normalize.disabled,true,true);eq(e.canon.textContent,'.1',true)}
 e.raw.value='3';e.raw.fire('input');eq(e.status.textContent,'Different picture from the editor. Already shortest.',true);e.adopt.fire('click');eq(e.canon.textContent,'3',true);
 e.frog.fire('click');e.sendshort.fire('click');eq(e.status.textContent,'Same picture as the editor. Already shortest.',true);
 e.clear.fire('click');eq(e.canon.textContent,'(empty string)',true);
}
for(let [i,w] of [780,624,125,90].entries()){e.challenge.value=String(i);e.challenge.fire('change');e.load.fire('click');eq(e.count.textContent,String(w),true);e.guess.value=String(w);e.check.fire('click');eq(e.answer.textContent,'Correct! Exactly '+w+' legal spellings.',true);e.explain.fire('click');eq(e.answer.textContent.endsWith('= '+w+' legal spellings.'),true)}
let report={independentFixtures:fixtures.length,independentRawReceipts:fixtures.reduce((a,b)=>a+b[3],0),allThreeByThreePictures:bins.size,allThreeByThreeRawReceipts:raws,modelChecks:model,mockUIChecks:ui,challengeCounts:[780,624,125,90]};fs.writeFileSync('check.json',JSON.stringify(report,null,2)+'\n');console.log(report)
