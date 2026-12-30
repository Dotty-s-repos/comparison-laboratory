const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync('inspect.html','utf8'),fixture=JSON.parse(fs.readFileSync('fixtures.json','utf8'));
const embedded=html.match(/<script type="application\/json" id="report">([\s\S]*?)<\/script>/)[1];
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const r=JSON.parse(embedded);
assert.deepEqual(r,JSON.parse(fs.readFileSync('report.json','utf8')));
let checks=0;function eq(a,b){assert.deepEqual(a,b);checks++}
class E{
 constructor(tag){this.tagName=tag;this._text="";this.value="";this.children=[];this.dataset={};this.style={};this.attrs={};this.events={};}
 get textContent(){return this._text}set textContent(n){this._text=String(n)}
 get options(){return this.children}
 replaceChildren(...els){this.children=els;if(this.tagName==='select')this.value=els[0]?.value??""}
 append(...els){this.children.push(...els)}
 setAttribute(k,v){this.attrs[k]=String(v)}
 addEventListener(k,fn){this.events[k]=fn}
 fire(k){this.events[k]()}
}
const ids={};for(const id of ['report','frame','total','first','split','example','ceiling','cost','best','why','positionRows','scoreBody','allCount','marker','point','score','scoreValue','scoreCount','useCeiling']){ids[id]=new E(['frame','total','first'].includes(id)?'select':'div')}
ids.report.textContent=embedded;ids.frame.value='1';ids.total.value='4';ids.first.value='2';ids.score.value='274';ids.first.children=Array.from({length:5},(_,i)=>({value:String(i)}));
vm.runInNewContext(script,{document:{getElementById:id=>ids[id],createElement:t=>new E(t)},BigInt});
const n=id=>Number(ids[id].textContent),getRows=()=>ids.scoreBody.children;
eq(n('ceiling'),274);eq(n('cost'),26);
for(const q of fixture.cases){
 ids.frame.value=String(q.f);ids.frame.fire('change');
 ids.total.value=String(q.s);ids.total.fire('change');
 eq(ids.first.options.length,q.s+1);
 ids.first.value=String(q.a);ids.first.fire('change');
 eq(n('ceiling'),q.ceiling);eq(n('cost'),300-q.ceiling);
 eq(n('best'),r.openFrameCeilings[q.f-1][q.s].max);
 eq(ids.split.textContent,'Second ball: '+q.b+' pin'+(q.b===1?'':'s')+'.');
 eq(ids.positionRows.children.map(e=>Number(e.children[2].textContent)),q.positions);
 eq(ids.positionRows.children.filter(e=>e.dataset.selected==='true').length,1);
 eq(ids.positionRows.children[q.f-1].dataset.selected,'true');
 eq(getRows().map(row=>Number(row.children[2].textContent)),q.points);
 eq(getRows().map(row=>Number(row.children[3].textContent)),q.cumulative);
 eq(getRows().filter(row=>row.dataset.open==='true').length,1);
 eq(getRows()[q.f-1].dataset.open,'true');
 ids.useCeiling.fire('click');eq(n('scoreValue'),q.ceiling);
 eq(ids.scoreCount.textContent,fixture.chart[q.ceiling].formatted);
}
for(const q of fixture.chart){
 ids.score.value=String(q.score);ids.score.fire('input');
 eq(n('scoreValue'),q.score);eq(ids.scoreCount.textContent,q.formatted);
 for(const [val,exp] of [[ids.marker.attrs.x1,q.x],[ids.marker.attrs.x2,q.x],[ids.point.attrs.cx,q.x],[ids.point.attrs.cy,q.y]]){assert.ok(Math.abs(Number(val)-exp)<1e-9);checks++;}
}
ids.total.value='0';ids.total.fire('change');eq(ids.first.options.length,1);eq(ids.first.value,'0');ids.example.fire('click');
eq(ids.frame.value,'1');eq(ids.total.value,'4');eq(ids.first.value,'2');eq(n('ceiling'),274);eq(n('scoreValue'),274);
eq(ids.allCount.textContent,'5,726,805,883,325,784,576');
console.log(checks,'exact-page mock DOM checks for',fixture.cases.length,'splits and',fixture.chart.length,'exact counts/marker coordinates');
