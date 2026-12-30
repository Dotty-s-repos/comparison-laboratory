'use strict';
(()=>{const M=RouteModel,$=id=>document.getElementById(id),txt=(id,s)=>$(id).textContent=s,win=s=>s>0?'A':s<0?'B':'Tie';let i=0,x=2,y=8,map=[];
function el(tag,s){const e=document.createElement(tag);if(s!==undefined)e.textContent=s;return e}
function card(){return M.cards[i]}
function render(){
 const c=card(),r=M.calc(c.a,c.b,x,y);$('aMix').value=String(x);$('bMix').value=String(y);txt('aNum',x);txt('bNum',y);txt('aRest',c.group[0]+': '+x+' batches; '+c.group[1]+': '+(10-x)+'.');txt('bRest',c.group[0]+': '+y+' batches; '+c.group[1]+': '+(10-y)+'.');$('rows').replaceChildren();
 for(let j=0;j<2;j++){let tr=el('tr'),h=el('th',c.group[j]);h.setAttribute('scope','row');tr.appendChild(h);tr.appendChild(el('td',r.aGroups[j].join('/')+' ('+c.a[j]*10+'%)'));tr.appendChild(el('td',r.bGroups[j].join('/')+' ('+c.b[j]*10+'%)'));tr.appendChild(el('td',win(r.within[j])));$('rows').appendChild(tr)}
 txt('totalA',r.A+' / 100');txt('totalB',r.B+' / 100');$('barA').style.width=r.A+'%';$('barB').style.width=r.B+'%';txt('outcome',r.reverse?'Reversal! A wins in both lanes, B wins overall.':r.total===0?'Overall tie; A wins in both lanes.':'A wins in both lanes and overall.');txt('detail','A: '+r.aGroups[0][0]+' + '+r.aGroups[1][0]+' = '+r.A+'; B: '+r.bGroups[0][0]+' + '+r.bGroups[1][0]+' = '+r.B+'. Each has 100 attempts.');
 map.forEach(({u,v,btn})=>btn.setAttribute('aria-pressed',String(u===x&&v===y)));txt('hint','')
}
function switchMap(){
 const c=card(),s=M.scan(c.a,c.b);map=[];$('maphead').replaceChildren();$('mapbody').replaceChildren();let row=el('tr');row.appendChild(el('th','A / B'));for(let j=1;j<=9;j++){let h=el('th',j);h.setAttribute('scope','col');row.appendChild(h)}$('maphead').appendChild(row);
 for(let u=1;u<=9;u++){let tr=el('tr'),h=el('th',u);h.setAttribute('scope','row');tr.appendChild(h);for(let v=1;v<=9;v++){let r=M.calc(c.a,c.b,u,v),cell=el('td'),b=el('button',r.total===0?'=':win(r.total));b.type='button';b.dataset.win=r.total===0?'T':win(r.total);b.setAttribute('aria-label','A '+u+' batches, B '+v+' batches: '+(r.total===0?'tie':win(r.total)+' wins'));b.addEventListener('click',()=>{x=u;y=v;render()});map.push({u,v,btn:b});cell.appendChild(b);tr.appendChild(cell)}$('mapbody').appendChild(tr)}
 txt('mapcap','Overall results: A '+s.counts.A+', B '+s.counts.B+', tie '+s.counts.T+'; '+s.counts.reverse+' reversals.');txt('challenge','Challenge: find a reversal with the smallest possible difference between the two first-lane batch counts.');$('show').disabled=s.closest===null;
}
function restore(){[x,y]=card().start;render()}
 M.cards.forEach((c,j)=>{let o=el('option',c.name);o.value=String(j);$('card').appendChild(o)});$('card').addEventListener('change',()=>{i=Number($('card').value);switchMap();restore()});$('aMix').addEventListener('input',()=>{x=Number($('aMix').value);render()});$('bMix').addEventListener('input',()=>{y=Number($('bMix').value);render()});$('match').addEventListener('click',()=>{y=x;render()});$('reset').addEventListener('click',restore);$('show').addEventListener('click',()=>{let s=M.scan(card().a,card().b);[x,y]=s.nearest[0];render();txt('hint','Minimum difference: '+s.closest+' batches. '+s.nearest.length+' allocation(s) reach this minimum.')});switchMap();restore()
})();
