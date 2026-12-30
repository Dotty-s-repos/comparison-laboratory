'use strict';
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
const options=(id,max)=>{for(let i=1;i<=max;i++){let el=document.createElement('option');el.value=String(i);el.textContent=String(i);$(id).append(el)}};
for(const id of ['m','n'])options(id,6);for(const id of ['x','y'])options(id,15);
let locked=false,points=[];
for(let y=1;y<=15;y++)for(let x=1;x<=15;x++){
 const el=document.createElementNS(NS,'rect');for(const [k,v] of Object.entries({x:15+(x-1)*22,y:15+(y-1)*22,width:22,height:22,'data-x':x,'data-y':y}))el.setAttribute(k,String(v));
 $('cells').append(el);points.push(el)
}
function values(){return ['m','n','angle','x','y'].map(id=>Number($(id).value))}
function nice(v,d=3){return Math.abs(v)<1e-10?(0).toFixed(d):v.toFixed(d)}
function text(id,v){$(id).textContent=v}
function render(){
 const [m,n,dial,x,y]=values(),solution=locked?pin(m,n,x,y,dial):{coeff:free(dial),kind:'free'},r=field(m,n,solution.coeff);
 const [a,b]=solution.coeff;
 for(let i=0;i<r.values.length;i++){
  let sq=r.values[i]**2,level=Math.min(1,sq/2);const v=r.values[i]===0;
  const rgb=[Math.round(31+level*157),Math.round(59+level*157),Math.round(48+level*119)];
  points[i].setAttribute('fill',v?'#57451d':'rgb('+rgb.join(',')+')');points[i].setAttribute('class',v?'node':'')
 }
 const xpx=15+(x-1)*22,ypx=15+(y-1)*22;
 $('selection').setAttribute('x',String(xpx));$('selection').setAttribute('y',String(ypx));
 $('pinMarker').setAttribute('cx',String(xpx+11));$('pinMarker').setAttribute('cy',String(ypx+11));$('pinMarker').setAttribute('visibility',locked?'visible':'hidden');
 text('energy',nice(r.relative));text('nodes',r.nodes+' / 225');text('activeAngle',nice(angleOf(solution.coeff),2)+'°');text('residual',nice(cell(m,n,solution.coeff,x,y),6));text('dial',dial+'°');
 $('angle').disabled=locked;$('clear').disabled=!locked;$('lock').setAttribute('aria-pressed',String(locked));
 text('dialHint',locked?'Pin locked. The free angle is preserved.':'Choose the balance of the two modes.');
 text('message',(solution.kind==='shared node'?'Both modes already vanish at the selected point; the mix is not uniquely constrained. ':solution.kind==='pin solved'?'Locked point ('+x+', '+y+') is quiet. ':'Free mixing. ')+(r.zero?'The entire sampled field vanishes. ':m===n?'Identical basis functions: energy changes with their sum. ':'Distinct basis functions: relative energy remains 1. ')+'Coefficients '+nice(a)+', '+nice(b)+'.');
}
function preset(m,n,a,x,y,l=false){
 for(const [id,v] of Object.entries({m,n,angle:a,x,y}))$(id).value=String(v);
 locked=l;render()
}
for(const id of ['m','n','x','y'])$(id).addEventListener('change',render);
$('angle').addEventListener('input',render);
$('different').addEventListener('click',()=>preset(2,3,-45,7,5));
$('add').addEventListener('click',()=>preset(2,2,45,7,5));
$('cancel').addEventListener('click',()=>preset(2,2,-45,7,5));
$('shared').addEventListener('click',()=>preset(2,4,35,8,8,true));
$('lock').addEventListener('click',()=>{locked=true;render()});
$('clear').addEventListener('click',()=>{locked=false;render()});
$('plate').addEventListener('click',e=>{
 const x=e.target.getAttribute('data-x'),y=e.target.getAttribute('data-y');
 if(x!==null&&y!==null){$('x').value=x;$('y').value=y;render()}
});
preset(2,3,-45,7,5)
