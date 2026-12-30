(() => {
const f=FallingOrder,$=id=>document.getElementById(id),W=5,H=5,names=['Empty','Grain','Wall'],icons=['·','●','▧'];
let ink=1,initial=f.preset('Single fall'),states={},history=[],round=0;
const editCells=[],display={};
const label=(i,v)=>'Row '+(Math.floor(i/W)+1)+', column '+(i%W+1)+': '+names[v];
function cell(node,v){node.className='cell'+(v===1?' grain':v===2?' wall':'');node.textContent=icons[v];}
function initStates(){states=Object.fromEntries(f.MODES.map(m=>[m,{board:initial.slice(),moves:0}]));history=[];round=0;}
function render(message){
 initial.forEach((v,i)=>{cell(editCells[i],v);editCells[i].setAttribute('aria-label',label(i,v));});
 let s=f.stats(initial,W,H);
 $('edit-count').textContent=s.grains+' grains · '+s.walls+' walls';
 for(const m of f.MODES){
  const {board,moves}=states[m],t=f.stats(board,W,H);
  board.forEach((v,i)=>cell(display[m][i],v));
  $('grid-'+m).setAttribute('aria-label',m+' tray. '+board.map((v,i)=>label(i,v)).join('; '));
  $('count-'+m).textContent=t.grains+' grains · '+t.walls+' walls · '+t.bottom+' on floor · depth '+t.depth+' · last moves '+moves;
 }
 $('round').textContent='Tick '+round;
 $('undo').disabled=history.length===0;$('reset').disabled=round===0;
 $('status').textContent=message;
}
function reset(message){initStates();render(message);}
function advance(k){
 for(let i=0;i<k;i++){history.push(states);states=Object.fromEntries(f.MODES.map(m=>[m,f.tick(states[m].board,W,H,m)]));round++;}
 const patterns=f.MODES.map(m=>states[m].board.join(''));
 render(new Set(patterns).size===1?'All three trays match.':new Set(patterns).size+' different trays after '+round+' tick'+(round===1?'':'s')+'.');
}
for(let i=0;i<W*H;i++){
 const b=document.createElement('button');b.type='button';b.addEventListener('click',()=>{if(initial[i]!==ink){initial=initial.slice();initial[i]=ink;reset('Starting tray edited. All three clocks reset.');}});$('edit-grid').append(b);editCells.push(b);
}
for(const m of f.MODES){display[m]=[];for(let i=0;i<W*H;i++){const span=document.createElement('span');span.setAttribute('aria-hidden','true');$('grid-'+m).append(span);display[m].push(span);}}
for(const v of [0,1,2])$('ink'+v).addEventListener('click',()=>{ink=v;for(const j of [0,1,2])$('ink'+j).setAttribute('aria-pressed',String(j===v));});
$('load').addEventListener('click',()=>{initial=f.preset($('preset').value);reset('Loaded '+$('preset').value+'.');});
$('step').addEventListener('click',()=>advance(1));$('five').addEventListener('click',()=>advance(5));
$('undo').addEventListener('click',()=>{if(history.length){states=history.pop();round--;render('Undid one tick.');}});
$('reset').addEventListener('click',()=>reset('Reset to starting tray.'));
reset('Ready. All three trays start identical.');
})();
