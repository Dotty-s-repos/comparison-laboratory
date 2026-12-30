const $=i=>document.getElementById(i),targets=[4,6,8,9,10,12,15,16,18,20,25,30,36];
const state=presets.map(p=>({s:p.start.slice(),t:p.target,k:p.span,undo:[],reveal:false}));let ix=0;
const card=()=>state[ix];
function button(text,fn){const b=document.createElement('button');b.type='button';b.textContent=text;b.addEventListener('click',fn);return b}
function opt(s,v,text){const o=document.createElement('option');o.value=String(v);o.textContent=text;s.append(o)}
function change(fn){const r=card();const old={s:r.s.slice(),t:r.t,k:r.k};fn(r);if(JSON.stringify(old)!==JSON.stringify({s:r.s,t:r.t,k:r.k})){r.undo.push(old);r.reveal=false}render()}
const cards=presets.map((p,i)=>{const b=button(p.name,()=>{ix=i;render()});$('cards').append(b);return b});
const names=['Stage 1 pinion A','Stage 1 wheel B','Stage 2 pinion C','Stage 2 wheel D'];
const select=names.map((name,i)=>{const label=document.createElement('label'),s=document.createElement('select');label.textContent=name;label.append(s);for(let n=12;n<=72;n++)opt(s,n,n+' teeth');s.addEventListener('change',()=>change(r=>r.s[i]=Number(s.value)));$('gearInputs').append(label);return s});
for(const v of targets)opt($('target'),v,v+':1');
opt($('span'),0,'Any shared sum');for(let k=25;k<=143;k++)opt($('span'),k,k+' teeth');
$('target').addEventListener('change',()=>change(r=>r.t=Number($('target').value)));
$('span').addEventListener('change',()=>change(r=>r.k=Number($('span').value)));
$('undo').addEventListener('click',()=>{let r=card(),prev=r.undo.pop();if(prev){Object.assign(r,prev);r.reveal=false;render()}});
$('reset').addEventListener('click',()=>{const p=presets[ix];state[ix]={s:p.start.slice(),t:p.target,k:p.span,undo:[],reveal:false};render()});
$('reveal').addEventListener('click',()=>{card().reveal=!card().reveal;render()});
$('nearest').addEventListener('click',()=>{let r=card(),q=search(r.t,r.k);if(q.nearest.length)change(r=>r.s=q.nearest[0].slice())});
const pretty=(n,d)=>d===1?n+':1':n+'/'+d+' : 1';
function diagram(s){
 const colors=['#82c9cd','#e6ad76','#b4adb9','#e6d59c'],scale=1.65,start=118;
 let out='<title>Stage pitch circles, pinion centers aligned</title><rect width="480" height="300" rx="14" fill="#152e33"/><line x1="'+start+'" x2="'+start+'" y1="22" y2="283" stroke="#b9cec9" stroke-dasharray="5 4"/>';
 for(let j=0;j<2;j++){
 const a=s[j*2],b=s[j*2+1],x=start,y=82+j*136,d=(a+b)*scale/2;
 out+='<line x1="'+x+'" x2="'+(x+d)+'" y1="'+y+'" y2="'+y+'" stroke="#e8d7bb" stroke-width="2"/>';
 for(let i=0;i<2;i++){
 const cx=x+(i?d:0),rr=(i?b:a)*scale/2,c=colors[j*2+i];
 out+='<circle cx="'+cx+'" cy="'+y+'" r="'+rr+'" fill="'+c+'" fill-opacity=".2" stroke="'+c+'" stroke-width="2"/><circle cx="'+cx+'" cy="'+y+'" r="4" fill="'+c+'"/><text x="'+cx+'" y="'+(y+4)+'" dx="8" fill="#fff" font-size="13">'+names[j*2+i].slice(-1)+'</text>';
 }
 out+='<text x="10" y="'+(y-48)+'" fill="#f0e2c5" font-size="14">Stage '+(j+1)+'</text><text x="318" y="'+(y-5)+'" fill="#f0e2c5" font-size="15">'+a+' + '+b+' = '+(a+b)+'</text><text x="318" y="'+(y+15)+'" fill="#a6ccc9" font-size="12">distance '+((a+b)/2)+' modules</text>';
 }
 let [a,b]=spans(s);out+='<line x1="'+(start+a*scale/2)+'" x2="'+(start+b*scale/2)+'" y1="82" y2="218" stroke="'+(a===b?'#7af0bd':'#ffb498')+'" stroke-dasharray="5 4" stroke-width="2"/>';
 return out;
}
function render(){
 const r=card(),a=assess(r.s,r.t,r.k),q=search(r.t,r.k);
 cards.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===ix)));
 select.forEach((s,i)=>s.value=String(r.s[i]));$('target').value=String(r.t);$('span').value=String(r.k);
 $('ratio').textContent=pretty(...a.ratio);$('spans').textContent=a.spans.join(' / ');
 $('result').textContent=!a.legal?'Each wheel must have more teeth than its pinion.':a.matchesRatio&&a.matchesSpan?'Exact ratio and shared bracket!':a.matchesRatio?'Ratio matches, but center distances or the requested bracket do not.':a.matchesSpan?'Bracket matches, but reduction is different.':'Neither target reduction nor bracket matches yet.';
 $('result').className=a.legal&&a.matchesRatio&&a.matchesSpan?'ok':'bad';
 $('diagram').innerHTML=diagram(r.s);$('diagram').setAttribute('aria-label','Pitch circles with aligned pinion centers. Stage tooth sums '+a.spans.join(' and ')+'. '+(a.spans[0]===a.spans[1]?'Equal nominal center distances.':'Unequal nominal center distances.'));
 const error=q.error;let err='';if(error){const [n,d]=error,g=gcd(n,d);err=n===0?'':(' Best absolute ratio error: '+n/g+'/'+d/g+'.')}
 $('count').textContent=q.total.toLocaleString('en-US')+' valid equal-span ordered layouts to search; '+q.exact.length+' exact '+r.t+':1 '+(q.exact.length===1?'match.':'matches.')+err;
 $('reveal').setAttribute('aria-expanded',String(r.reveal));$('reveal').textContent=r.reveal?'Hide layouts':'Reveal matching layouts';
 $('solutions').hidden=!r.reveal;$('solutions').replaceChildren();
 if(r.reveal){
  const rows=q.exact.length?q.exact:q.nearest;
  const tag=document.createElement('p');tag.textContent=q.exact.length?'Exact matches':'No exact match. Closest layouts:';$('solutions').append(tag);
  rows.forEach(s=>{let p=document.createElement('p');p.textContent=s[0]+' → '+s[1]+' and '+s[2]+' → '+s[3]+' · sum '+(s[0]+s[1])+' · '+pretty(...ratio(s));let b=button('Use this',()=>{change(r=>r.s=s.slice());$('reveal').focus()});b.setAttribute('aria-label','Use '+s.join(', ')+' tooth layout');p.append(b);$('solutions').append(p)})
 }
 $('nearest').disabled=!q.nearest.length;$('undo').disabled=!r.undo.length;
}
render();
