"use strict";
const $=id=>document.getElementById(id),labels=["M","V"],color=["#a1422f","#276c74"];
let n=5,rules=[],pins=[],revealed=false,choice=0;
const initial=()=>{rules=Array(n).fill(1);pins=Array(n).fill(-1);revealed=false;choice=0;};
function prepare(){const rows=$("rows");rows.innerHTML="";for(let i=0;i<n;i++){
 const row=document.createElement("div");row.className="row";
 const num=document.createElement("span");num.className="num";num.textContent="J"+(i+1);row.append(num);
 const rule=document.createElement("button");rule.id="rule"+i;rule.onclick=()=>{rules[i]^=1;hide();render()};row.append(rule);
 const pin=document.createElement("button");pin.id="pin"+i;pin.onclick=()=>{pins[i]=(pins[i]+2)%3-1;hide();render()};row.append(pin);rows.append(row);
}}
function hide(){revealed=false;choice=0;}
function changeSize(v){n=v;$("size").value=String(n);initial();prepare();render();}
function diagram(s){
 const points=Array.from({length:n},(_,i)=>{const t=-Math.PI/2+2*Math.PI*i/n;return [180+112*Math.cos(t),180+112*Math.sin(t)]});
 let out='<svg viewBox="0 0 360 360" role="img" aria-label="Ring diagram; all junction and seam values are listed beside it"><circle cx="180" cy="180" r="132" fill="#dbe6d3" stroke="#8a9e8e" stroke-dasharray="3 6"/><circle cx="180" cy="180" r="82" fill="#fffdf6"/>';
 for(let i=0;i<n;i++){const [x,y]=points[i],[u,v]=points[(i+1)%n],p=pins[i]<0&&s?s[i]:pins[i],mx=(x+u)/2,my=(y+v)/2;
 out+=`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${p<0?"#768577":color[p]}" stroke-width="5" ${p===1?'stroke-dasharray="8 5"':p<0?'stroke-dasharray="2 6"':""}/><rect x="${mx-24}" y="${my-13}" width="48" height="26" rx="7" fill="#fffdf6" stroke="#b4c0b2"/><text x="${mx}" y="${my+4}" text-anchor="middle" font-size="12" font-weight="bold" fill="#203b36">S${i+1} ${p<0?"?":labels[p]}${pins[i]>=0?"*":""}</text>`;
 }
 for(let i=0;i<n;i++){const [x,y]=points[i];out+=`<circle cx="${x}" cy="${y}" r="21" fill="${rules[i]?"#ffe1a3":"#cbe6dc"}" stroke="#203b36" stroke-width="1.5"/><text x="${x}" y="${y-2}" font-size="11" font-weight="bold" text-anchor="middle">J${i+1}</text><text x="${x}" y="${y+10}" font-size="11" text-anchor="middle">${rules[i]?"≠":"="}</text>`;}
 return out+'</svg>';
}
function render(){
 const d=Seam.explain(rules,pins),s=revealed?d.solutions[choice]:null;
 $("picture").innerHTML=diagram(s);
 $("count").textContent=d.solutions.length+" completion"+(d.solutions.length===1?"":"s");
 $("reason").textContent=d.reason;
 $("result").className="result"+(d.solutions.length?"":" bad");
 $("reveal").disabled=!d.solutions.length;$("reveal").textContent=revealed?"Hide completion":"Show a completion";
 $("next").disabled=!revealed||d.solutions.length<2;
 $("shown").textContent=s?s.map((x,i)=>"S"+(i+1)+"="+labels[x]).join(" · ")+" (* = pinned)":"Asterisks mark pinned seams. Reveal only if you want the answer.";
 for(let i=0;i<n;i++){
  $("rule"+i).innerHTML=(rules[i]?"Different ≠":"Same =")+"<small>fixed "+(rules[i]?"M/M":"M/V")+"</small>";
  $("rule"+i).setAttribute("aria-label","Junction "+(i+1)+": "+(rules[i]?"different":"same")+"; toggle rule");
  const p=pins[i],status=d.local[i];
  $("pin"+i).innerHTML="S"+(i+1)+" · "+(p<0?"? unpinned":labels[p]+" pinned")+"<small>"+(status==="conflict"?"✕ junction conflict":status==="valid"?"✓ junction valid":"junction incomplete")+"</small>";
  $("pin"+i).setAttribute("aria-label","Seam "+(i+1)+": "+(p<0?"unpinned":labels[p]+" pinned")+"; cycle pin");
 }
 $("local").textContent=d.local.filter(x=>x==="conflict").length+" local conflicts · "+rules.filter(x=>x===1).length+" different rules · "+d.fixed+" pinned seams";
}
$("size").onchange=()=>changeSize(Number($("size").value));
$("odd").onclick=()=>{rules=Array(n).fill(1);if(n%2===0)rules[0]=0;pins.fill(-1);hide();render()};
$("even").onclick=()=>{rules=Array(n).fill(1);if(n%2===1)rules[0]=0;pins.fill(-1);hide();render()};
$("clear").onclick=()=>{pins.fill(-1);hide();render()};
$("reset").onclick=()=>changeSize(5);
$("reveal").onclick=()=>{if(Seam.solve(rules,pins).length){revealed=!revealed;choice=0;render()}};
$("next").onclick=()=>{if(revealed&&Seam.solve(rules,pins).length===2){choice^=1;render()}};
changeSize(5);
