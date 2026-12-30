'use strict';
(()=>{
const $=id=>document.getElementById(id);
const names=['blank','coral','gold','pond'];let n=4,ink=3,cursor=0,grid=Array(16).fill(0),buttons=[];
const cards=[['Blank slip',''],['One corner','1'],['Far corner','///...2'],['Two scattered inks','1..3//.2']];
const repr=s=>s===''?'(empty string)':s;
function setInk(v){ink=v;[...$('palette').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===v)));updateCursor()}
function updateCursor(){$('cursor').textContent='Row '+(Math.floor(cursor/n)+1)+', column '+(cursor%n+1)+' · '+names[grid[cursor]]+' · selected ink '+names[ink]}
function render(){buttons.forEach((b,i)=>{let v=grid[i];b.className='pixel v'+v;b.textContent=v||'·';b.setAttribute('aria-label','Row '+(Math.floor(i/n)+1)+', column '+(i%n+1)+', '+names[v]);b.tabIndex=i===cursor?0:-1});
 const s=Receipt.canonical(grid,n);$('canon').textContent=repr(s);$('length').textContent=String(s.length);$('count').textContent=String(Receipt.count(grid,n));$('id').textContent='0x'+Receipt.id(grid,n);updateCursor()}
function paint(i){cursor=i;grid[i]=ink;render();inspect()}
function createGrid(){$('editor').replaceChildren();$('editor').style.gridTemplateColumns='repeat('+n+',1fr)';buttons=[];
 for(let i=0;i<n*n;i++){let b=document.createElement('button');b.type='button';b.addEventListener('focus',()=>{cursor=i;buttons.forEach((x,j)=>x.tabIndex=j===i?0:-1);updateCursor()});b.addEventListener('click',()=>paint(i));b.addEventListener('keydown',e=>{
  let x=i%n,y=Math.floor(i/n),v={ArrowLeft:[x-1,y],ArrowRight:[x+1,y],ArrowUp:[x,y-1],ArrowDown:[x,y+1]}[e.key];if(v){e.preventDefault();cursor=Math.max(0,Math.min(n-1,v[1]))*n+Math.max(0,Math.min(n-1,v[0]));buttons[cursor].focus()}});buttons.push(b);$('editor').append(b)}render()}
function inspect(){let r=$('raw').value;$('rawlen').textContent=String(r.length);$('preview').replaceChildren();$('preview').style.gridTemplateColumns='repeat('+n+',1fr)';
 try{let a=Receipt.stats(r,n);for(let v of a.grid){let div=document.createElement('div');div.className='v'+v;div.textContent=v||'·';$('preview').append(div)}$('parsed').textContent=repr(a.short);$('extra').textContent=String(a.extra);$('rawcount').textContent=a.aliases;$('status').className='result';$('status').textContent=(a.short===Receipt.canonical(grid,n)?'Same picture as the editor. ':'Different picture from the editor. ')+(a.extra?'Can shorten.':'Already shortest.');$('adopt').disabled=false;$('normalize').disabled=false}
 catch(e){$('parsed').textContent='—';$('extra').textContent='—';$('rawcount').textContent='—';$('status').className='result error';$('status').textContent=e.message;$('adopt').disabled=true;$('normalize').disabled=true}}
function replace(g){grid=g;render();inspect()}
function resize(k){n=k;$('size').value=String(n);cursor=0;grid=Array(n*n).fill(0);createGrid();inspect()}
function raw(s){$('raw').value=s;inspect()}
for(let v=0;v<4;v++){let b=document.createElement('button');b.textContent=v+' '+names[v];b.className='v'+v;b.addEventListener('click',()=>setInk(v));$('palette').append(b)}
$('size').addEventListener('change',()=>resize(Number($('size').value)));
$('clear').addEventListener('click',()=>replace(Array(n*n).fill(0)));
$('diagonal').addEventListener('click',()=>replace(Array.from({length:n*n},(_,i)=>i%n===Math.floor(i/n)?1:0)));
$('frog').addEventListener('click',()=>replace(Receipt.decode(n===4?'3..3/3333/3113/.33':'..3..3/.323323/.333333/..3223/.322223/.321123/..3333/.33..33',n)));
$('raw').addEventListener('input',inspect);$('sendshort').addEventListener('click',()=>raw(Receipt.canonical(grid,n)));$('sendfull').addEventListener('click',()=>raw(Receipt.full(grid,n)));
$('adopt').addEventListener('click',()=>replace(Receipt.decode($('raw').value,n)));$('normalize').addEventListener('click',()=>raw(Receipt.canonical(Receipt.decode($('raw').value,n),n)));
const card=()=>cards[Number($('challenge').value)||0];
function question(){$('question').textContent='4 × 4 tile: '+card()[0]+'. Shortest receipt: '+repr(card()[1])+'. Count all legal strings, including the shortest.';$('guess').value='';$('answer').textContent=''}
$('challenge').addEventListener('change',question);
$('load').addEventListener('click',()=>{resize(4);replace(Receipt.decode(card()[1],4));raw(card()[1])});
$('check').addEventListener('click',()=>{let s=$('guess').value.trim(),want=Receipt.count(Receipt.decode(card()[1],4),4);$('answer').textContent=/^\d+$/.test(s)&&BigInt(s)===want?'Correct! Exactly '+want+' legal spellings.':'Not quite. Count row-length choices for every permissible row count.'});
$('explain').addEventListener('click',()=>{let g=Receipt.decode(card()[1],4),lens=Receipt.lengths(g,4),terms=[],p=1,min=4;while(min>1&&!lens[min-1])min--;for(let i=0;i<4;i++){p*=5-lens[i];if(i+1>=min)terms.push(p)}$('answer').textContent=terms.join(' + ')+' = '+Receipt.count(g,4)+' legal spellings.'});
$('challenge').value='0';setInk(3);resize(4);question();
})();
