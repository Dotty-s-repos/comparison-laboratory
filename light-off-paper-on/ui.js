const $=id=>document.getElementById(id),make=(tag,txt='',cl='')=>{let e=document.createElement(tag);e.className=cl;e.textContent=txt;return e};
const state=[{ch:[60,30,10],power:100,floor:'black'},{ch:[60,30,10],power:40,floor:'moon'}],cards=[];
const defaults=()=>[{ch:[60,30,10],power:100,floor:'black'},{ch:[60,30,10],power:40,floor:'moon'}];
function attach(i){let parent=make('div','','inputs'),h=make('h2','Lantern '+['A','B'][i]),sliders=[],vals=[];parent.append(h);
 for(let j=0;j<4;j++){let row=make('div','','ctrl'),id='s'+i+'-'+j,l=make('label',['Red','Green','Blue','Power'][j]);l.htmlFor=id;let input=make('input'),out=make('output','','status');input.type='range';input.id=id;input.min='0';input.max=String(j===3?200:100);input.step='1';input.addEventListener('input',()=>{let n=Number(input.value);if(j===3)state[i].power=n;else state[i].ch[j]=n;render()});row.append(l,input,out);parent.append(row);sliders.push(input);vals.push(out)}
 let l=make('label','Background'),sel=make('select');l.htmlFor='floor'+i;sel.id='floor'+i;for(let [v,n] of [['black','Black screen'],['moon','Moonlit floor'],['paper','Warm paper']]){let o=make('option',n);o.value=v;sel.append(o)}sel.addEventListener('change',()=>{state[i].floor=sel.value;render()});parent.append(l,sel);
 let sw=make('div','','swatches'),lit=make('div','','swatch'),normal=make('div','','swatch'),l1=make('span','','badge'),l2=make('span','','badge');lit.append(l1);normal.append(l2);sw.append(lit,normal);parent.append(sw);
 let details=make('div','','details');parent.append(details);$('cards').append(parent);cards.push({sliders,vals,sel,lit,normal,l1,l2,details})
}
for(let i=0;i<2;i++)attach(i);
function repr(v){return v.map(x=>(x/10000).toFixed(4)).join(' / ')}
function render(){let results=state.map(s=>mix(s.ch,s.power,s.floor));for(let i=0;i<2;i++){let s=state[i],r=results[i],c=cards[i];[...s.ch,s.power].forEach((v,j)=>{c.sliders[j].value=String(v);c.vals[j].textContent=v+'%'});c.sel.value=s.floor;
 c.lit.style.backgroundColor=r.hex;c.l1.textContent='Screen '+r.hex;c.lit.setAttribute('aria-label','Displayed swatch '+r.hex);
 c.normal.className='swatch'+(r.normalized?'':' undefined');c.normal.style.backgroundColor=r.normalized?hex(r.normalized):'';
 c.l2.textContent=r.normalized?'Normalized '+hex(r.normalized):'Undefined · no emission';c.normal.setAttribute('aria-label',c.l2.textContent);
 c.details.textContent='Emission '+repr(r.emission)+' · weighted light '+r.weighted.toFixed(4)+' · '+(r.ratios?'RGB proportions '+r.ratios.map(v=>(v*100).toFixed(2)+'%').join(' / '):'No emitted light; no RGB proportions')+' · '+(r.clip.some(Boolean)?'Clipped channels '+r.clip.map((v,j)=>v?'RGB'[j]:'').filter(Boolean).join(', '):'No clipping');
 }
 let [a,b]=results,ratio=sameRatio(a,b),screen=a.hex===b.hex,eq=a.emission.every((v,i)=>v===b.emission[i]);$('comparison').textContent=(ratio===null?'At least one mix is undefined.':ratio?'Same emitted RGB proportions.':'Different emitted RGB proportions.')+' '+(eq?'Emitted light is identical.':'Emitted light differs.')+' '+(screen?'The display swatches match.':'The display swatches differ.')+' '+(a.sum===0&&b.sum===0?'Both lamps are off; any visible color comes from the backgrounds.':'');
 return results}
function preset(a,b){state[0]=a;state[1]=b;render()}
$('off').addEventListener('click',()=>preset({ch:[80,20,40],power:0,floor:'black'},{ch:[0,0,0],power:100,floor:'paper'}));
$('scale').addEventListener('click',()=>preset({ch:[80,40,20],power:100,floor:'black'},{ch:[80,40,20],power:25,floor:'black'}));
$('clip').addEventListener('click',()=>preset({ch:[100,75,0],power:150,floor:'black'},{ch:[100,100,0],power:120,floor:'black'}));
$('swap').addEventListener('click',()=>{[state[0],state[1]]=[state[1],state[0]];render()});$('reset').addEventListener('click',()=>preset(...defaults()));
render();
