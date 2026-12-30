(()=>{
const M=Marble,el=x=>document.getElementById(x);
let seed=20261225,rolls=[],layouts=[M.BASE.slice(),M.FEST.slice()],bests=new Map(),target=20;
const fmt=x=>String(x.toLocaleString('en-US')),pct=x=>(100*x).toFixed(2)+'%';
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
const name=(i)=>i===0?'Lantern':M.layoutKey(layouts[1])===M.layoutKey(M.FEST)?'Festival':'Custom';
const inputs=[];
for(let i=0;i<6;i++){
 const l=make('label','','Slot '+(i+1)),inp=make('input');inp.type='number';inp.min='0';inp.max='9';inp.step='1';inp.value=String(layouts[1][i]);inp.setAttribute('aria-label','Cabinet B slot '+(i+1)+' points');l.append(inp);el('custom').append(l);inputs.push(inp)
}
function card(i){
 const a=make('article','cabinet'+(i?' b':'')),h=make('h3','',name(i));a.append(h);return a
}
function renderPlay(){
 const finished=rolls.length===M.N;el('drop').disabled=finished;el('all').disabled=finished;
 el('status').textContent=finished?'All five drops completed. Fresh run keeps layout-specific bests.':rolls.length+' of 5 drops completed.';
 el('rolls').textContent='';
 for(let i=0;i<5;i++)el('rolls').append(make('span','marble'+(i>=rolls.length?' empty':''),i>=rolls.length?'—':'Slot '+(rolls[i]+1)));
 el('play').textContent='';
 for(let i=0;i<2;i++){
  const a=card(i),s=layouts[i],key=M.layoutKey(s),score=M.score(s,rolls),best=bests.get(key);
  const slots=make('div','slots');
  s.forEach((v,j)=>{const d=make('div','slot'+(rolls.at(-1)===j?' hit':''));d.append(make('small','','Slot '+(j+1)));d.append(make('span','',v+'pt'));slots.append(d)});
  a.append(slots,make('div','score',score+' points'),make('p','subtle','Layout best: '+(best===undefined?'—':best+' points')));
  if(finished){let t=M.compare(M.histogram(s),score);a.append(make('p','','Chance to match or beat: '+pct(t.tail)))}
  el('play').append(a)
 }
}
function renderComparison(){
 el('target-value').textContent=String(target);el('distributions').textContent='';
 const tails=[],hists=layouts.map(s=>M.histogram(s)),max=Math.max(...hists.flat());
 for(let i=0;i<2;i++){
  const a=card(i),h=hists[i],t=M.compare(h,target);
  tails.push(t.tail);
  const stats=make('div','stats');
  for(const [label,value]of [['Match or beat',pct(t.tail)],['Midpoint percentile',pct(t.mid)]]){
   const box=make('div');box.append(make('small','',label),make('strong','',value));stats.append(box)
  }
  a.append(stats,make('p','subtle',fmt(t.lower)+' lower · '+fmt(t.equal)+' tied · '+fmt(t.above)+' higher'));
  const chart=make('div','hist');chart.setAttribute('aria-hidden','true');

  for(let j=0;j<46;j++){
   const d=make('div','bin'+(j===target?' mark':''));d.style.height=(100*(h[j]||0)/max)+'%';if(j===target)d.style.minHeight='2px';d.title=j+' points: '+fmt(h[j]||0)+' paths';chart.append(d);
  }
  const axis=make('div','axis');axis.append(make('span','','0'),make('span','','15'),make('span','','30'),make('span','','45'));
  a.append(chart,axis,make('p','subtle','Shared chart height: '+pct(max/M.D)+' probability.'));el('distributions').append(a)
 }
 const [a,b]=tails,harder=a<b?'Lantern':name(1);
 el('finding').textContent=a===b?'At '+target+' points, both have the same chance to match or beat.':target+' points is rarer in '+harder+' (chance to match or beat '+pct(Math.min(a,b))+' vs '+pct(Math.max(a,b))+').';
}
function drop(){
 if(rolls.length>=5)return;
 const r=M.roll(seed);seed=r.seed;rolls.push(r.index);
 if(rolls.length===5)layouts.forEach(s=>{const k=M.layoutKey(s);bests.set(k,Math.max(bests.get(k)??-Infinity,M.score(s,rolls)))});
 renderPlay()
}
function fresh(){rolls=[];renderPlay()}
function apply(list){
 if(!list.every(x=>Number.isInteger(x)&&x>=0&&x<=9)){el('edit-status').textContent='Use whole numbers from 0 to 9. Nothing changed.';return}
 if(M.layoutKey(layouts[1])===M.layoutKey(list)){el('edit-status').textContent='The layout is unchanged. Current run preserved.';return}
 layouts[1]=list.slice();inputs.forEach((x,i)=>x.value=String(list[i]));
 fresh();renderComparison();el('edit-status').textContent='Configuration applied. A fresh run has begun.'
}
el('drop').addEventListener('click',drop);el('all').addEventListener('click',()=>{while(rolls.length<5)drop()});el('restart').addEventListener('click',fresh);
el('target').addEventListener('input',()=>{target=Number(el('target').value);renderComparison()});
el('example').addEventListener('click',()=>{target=20;el('target').value='20';renderComparison()});
el('apply').addEventListener('click',()=>apply(inputs.map(x=>x.value.trim()===''?NaN:Number(x.value))));
el('festival').addEventListener('click',()=>{inputs.forEach((x,i)=>x.value=String(M.FEST[i]));apply(M.FEST)});
el('same').addEventListener('click',()=>{inputs.forEach((x,i)=>x.value=String(M.BASE[i]));apply(M.BASE)});
renderPlay();renderComparison()
})();
