'use strict';
const $=id=>document.getElementById(id);
const pct=(n,d)=>(100*n/d).toFixed(2)+'%';
const option=(value,text)=>{let o=document.createElement('option');o.value=value;o.textContent=text;return o};
const setText=(id,v)=>{$(id).textContent=v};
let active=4,answer=null;
const questions=['tree','order','same'];
for(let i=0;i<cards.length;i++)$('card').append(option(i,cards[i].name));
$('card').value=String(active);
function draw(){
  const c=cards[active];
  $('queue').replaceChildren(...c.q.map(v=>{
    let el=document.createElement('span');el.className='stamp ink'+v[0];el.textContent=label(v);return el
  }));
  setText('goal','Invoice asks for '+label(c.goal)+'.');
  questions.forEach(id=>$(id).setAttribute('aria-pressed','false'));
  $('results').hidden=true;setText('feedback','Choose a prediction or reveal the figures.');
  answer=null
}
function winners(rows,k){let hi=Math.max(...rows.map(r=>r[k]));return rows.filter(r=>r[k]===hi).map(r=>label(r.pile)).join(' / ')}
function show(guess){
  const c=cards[active],d=distributions(c.q);
  const g=d.rows.find(r=>key(r.pile)===key(c.goal))||{trees:0,schedules:0};
  const sign=compare(g.trees,g.schedules,d.trees,d.schedules);
  const correct=sign>0?'tree':sign<0?'order':'same';
  answer=guess;
  questions.forEach(id=>$(id).setAttribute('aria-pressed',String(id===guess)));
  setText('feedback',(guess?(guess===correct?'Correct! ':'Not quite. '):'')+
    (correct==='tree'?'Uniform tree favors this invoice. ':correct==='order'?'Uniform merge order favors this invoice. ':'Both give the same chance. ')+
    'Tree '+g.trees+'/'+d.trees+' ('+pct(g.trees,d.trees)+'); order '+g.schedules+'/'+d.schedules+' ('+pct(g.schedules,d.schedules)+').');
  setText('totals',d.trees+' equally likely trees · '+d.schedules+' equally likely schedules');
  const all=d.rows.slice();if(!d.rows.some(r=>key(r.pile)===key(c.goal)))all.push({pile:c.goal,trees:0,schedules:0});
  $('rows').replaceChildren(...all.map(r=>{
    const row=document.createElement('div');row.className='row'+(key(r.pile)===key(c.goal)?' goal':'');
    const pile=document.createElement('strong');pile.className='pile';pile.textContent=label(r.pile)+(key(r.pile)===key(c.goal)?' · goal':'');row.append(pile);
    for(const [k,total,lab] of [['trees',d.trees,'Tree'],['schedules',d.schedules,'Order']]){
      const cell=document.createElement('div'),t=document.createElement('strong'),sub=document.createElement('small'),track=document.createElement('div'),bar=document.createElement('span');
      t.textContent=pct(r[k],total);sub.textContent=lab+' '+r[k]+'/'+total;
      track.className='track';track.setAttribute('aria-hidden','true');bar.className='bar'+(k==='schedules'?' orderbar':'');bar.style.width=pct(r[k],total);track.append(bar);cell.append(t,sub,track);row.append(cell)
    }return row
  }));
  setText('mode','Most likely pile: tree → '+winners(d.rows,'trees')+'; order → '+winners(d.rows,'schedules')+'.');
  $('results').hidden=false
}
$('card').addEventListener('change',()=>{active=Number($('card').value);draw()});
questions.forEach(id=>$(id).addEventListener('click',()=>show(id)));
$('reveal').addEventListener('click',()=>show(null));
draw();
