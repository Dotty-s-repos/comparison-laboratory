const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),M=require('./model.js'),oracle=require('./oracle.json');
let n=0,max=0,ui=0;
function close(a,b){let err=Math.abs(a-b);max=Math.max(max,err);assert.ok(err<2e-8,JSON.stringify([a,b,err]));n++}
for(const [lat,h,m,w,a,y,map,ratio,center] of oracle){const x=M.patch(lat,h,m);for(const [v,e] of [[x.width,w],[x.area,a],[x.height,y],[x.mapArea,map],[x.inflation,ratio],[x.center,center]])close(v,e);
 const ref=M.patch(0,h,m);close(x.area,ref.area);if(m==='equal'){close(x.inflation,1);close(x.mapArea,ref.mapArea)}if(lat===0)close(x.mapArea,ref.mapArea);else if(m!=='equal')assert.ok(x.mapArea>ref.mapArea);
 close(M.patch(-lat,h,m).mapArea,x.mapArea);
}
for(const v of [[71,5,'equal'],[0,3,'equal'],[0,5,'bad'],[NaN,2,'mercator']]){assert.throws(()=>M.patch(...v));n++}
class E{constructor(dataset={}){this.dataset=dataset;this.style={};this.events={};this.attrs={};this.hidden=false}setAttribute(k,v){this.attrs[k]=v}addEventListener(k,v){this.events[k]=v}fire(k){this.events[k]()}}
const els={latitude:new E(),half:new E()};els.latitude.value="60";els.half.value="5";
const mode=['mercator','plate','equal'].map(mode=>new E({mode})),lat=[0,45,60,70].map(lat=>new E({lat:String(lat)})),guess=['more','less','same'].map(guess=>new E({guess}));
const document={getElementById:k=>els[k]??=new E(),querySelectorAll:q=>({'[data-mode]':mode,'[data-lat]':lat,'[data-guess]':guess})[q]};
vm.runInNewContext(fs.readFileSync('desk.html','utf8').match(/<script>([\s\S]*)<\/script>/)[1],{document});
function eq(a,b){assert.equal(a,b);ui++}
for(const [phi,h,m] of oracle.map(x=>x.slice(0,3))){
 els.latitude.value=String(phi);els.half.value=String(h);const opt=mode.find(x=>x.dataset.mode===m);opt.fire('click');eq(opt.attrs['aria-pressed'],'true');
 const p=M.patch(phi,h,m),a=M.patch(0,h,m);
 eq(els.actual.textContent,'Both surfaces: '+a.area.toFixed(6)+' square units (unit sphere)');eq(els.otherArea.textContent,p.inflation.toFixed(3)+'×');eq(els.center.textContent,p.center.toFixed(3)+'×');eq(els.mapRatio.textContent,(p.mapArea/a.mapArea).toFixed(3)+'×');
 eq(els.diagram.innerHTML.match(/<rect/g).length,2);eq(els.visualResults.hidden,false);
 const correct=m==='equal'||phi===0?'same':'more';guess.find(x=>x.dataset.guess===correct).fire('click');eq(els.guessStatus.textContent.startsWith('Correct.'),true);
}
els.predict.fire('click');eq(els.visualResults.hidden,true);eq(els.numberResults.hidden,true);eq(els.predict.attrs['aria-pressed'],'true');guess[2].fire('click');eq(els.numberResults.hidden,false);eq(els.visualResults.hidden,false);
lat[1].fire('click');eq(els.latitude.value,'45');eq(els.numberResults.hidden,true);mode[0].fire('click');guess[1].fire('click');eq(els.guessStatus.textContent.startsWith('Not this time.'),true);eq(els.numberResults.hidden,false);
els.predict.fire('click');eq(els.predict.attrs['aria-pressed'],'false');eq(els.visualResults.hidden,false);els.half.value='10';els.half.fire('change');els.latitude.value='-70';els.latitude.fire('input');eq(els.latlabel.textContent,'70° S');
console.log({modelAssertions:n,maxAbsoluteDifference:max,inlineMockAssertions:ui})
