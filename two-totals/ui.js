'use strict';
const $=id=>document.getElementById(id);
let current=inspect(2,2),guess=null,revealed=false,mapOpen=false;
const choices=[...document.querySelectorAll('[data-guess]')];
function text(id,s){$(id).textContent=s}
function setPair(a,b){$('a').value=String(a);$('b').value=String(b);update()}
function update(){
  const a=$('a').valueAsNumber,b=$('b').valueAsNumber;
  if(![a,b].every(n=>Number.isInteger(n)&&n>=0&&n<=MAX)){
    text('inputStatus','Enter whole numbers from 0 to 12. The previous valid pair is retained.');
    $('a').setAttribute('aria-invalid',String(!Number.isInteger(a)||a<0||a>MAX));
    $('b').setAttribute('aria-invalid',String(!Number.isInteger(b)||b<0||b>MAX));
    $('reveal').disabled=true;choices.forEach(c=>c.disabled=true);$('swap').disabled=true;
    return;
  }
  $('a').removeAttribute('aria-invalid');$('b').removeAttribute('aria-invalid');text('inputStatus','');
  $('reveal').disabled=false;choices.forEach(c=>c.disabled=false);$('swap').disabled=false;
  current=inspect(a,b);guess=null;revealed=false;render();
}
function tileGroups(el,sizes,emptyMessage){
  el.replaceChildren();
  if(!sizes.length){const p=document.createElement('span');p.textContent=emptyMessage;el.append(p);return}
  for(const n of sizes){const tray=document.createElement('div');tray.className='tray';
    if(n===0){const e=document.createElement('span');e.textContent='0';tray.append(e)}
    for(let i=0;i<n;i++){const ticket=document.createElement('span');ticket.className='ticket';tray.append(ticket)}el.append(tray)}
}
function render(){
  const {a,b,sum,product,comparison,sumGroups,productGroups}=current;
  choices.forEach(c=>c.setAttribute('aria-pressed',String(c.dataset.guess===guess)));
  $('results').hidden=!revealed;
  text('guessStatus',revealed?(guess?((guess===comparison?'Correct! ':'Not quite. ')+`Loose piles: ${sum}; equal trays: ${product}.`):`Loose piles: ${sum}; equal trays: ${product}.`):(guess?'Prediction saved. Reveal to check.':'Choose a prediction, or reveal without guessing.'));
  text('addition',`${a} + ${b} = ${sum}`);
  text('multiplication',`${a} × ${b} = ${product}`);
  tileGroups($('piles'),sumGroups,'No piles');tileGroups($('trays'),productGroups,'No trays to fill.');
  text('explain',comparison==='same'?`Same count: both have ${sum} tickets. That does not make the operations interchangeable.`:comparison==='add'?`Moss has ${sum-product} more ${sum-product===1?'ticket':'tickets'}.`:`Nib has ${product-sum} more ${product-sum===1?'ticket':'tickets'}.`);
  text('meaning',`Moss combines a pile of ${a} and a pile of ${b}. Nib fills ${a} ${a===1?'tray':'trays'} with ${b} ${b===1?'ticket':'tickets'} each.`);
  $('showMap').setAttribute('aria-expanded',String(mapOpen));$('map').hidden=!mapOpen;
  if(mapOpen){const m=matches();text('matchText',`${m.length} of 169 pairs: ${m.map(p=>'('+p.join(', ')+')').join(' and ')}.`);$('grid').replaceChildren();
    for(let r=0;r<=MAX;r++)for(let c=0;c<=MAX;c++){const s=document.createElement('span');const yes=inspect(r,c).comparison==='same';s.className=(yes?'yes ':'')+(r===a&&c===b?'chosen':'');s.textContent=yes?'✓':'';$('grid').append(s)}}
}
for(const card of cards){const b=document.createElement('button');b.textContent=card.name+' ('+card.a+', '+card.b+')';b.addEventListener('click',()=>setPair(card.a,card.b));$('cases').append(b)}
for(const id of ['a','b'])$(id).addEventListener('input',update);
$('swap').addEventListener('click',()=>setPair(current.b,current.a));
choices.forEach(c=>c.addEventListener('click',()=>{guess=c.dataset.guess;revealed=false;render()}));
$('reveal').addEventListener('click',()=>{revealed=true;render()});
$('showMap').addEventListener('click',()=>{mapOpen=!mapOpen;render()});
render();
