(function(){
"use strict";
const G=Garden, s=G.session(), $=id=>document.getElementById(id), svg=$("scene"), status=$("status"), buttons=$("plots");
const NS="http://www.w3.org/2000/svg";
const labels={empty:"Bare soil",plume:"Silver plume",heart:"Quaking heart",oat:"Golden oat"};
function n(tag,attrs={}){const el=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,String(v));return el}
function add(tag,attrs){const el=n(tag,attrs);svg.append(el);return el}
function line(x1,y1,x2,y2,stroke,width=.045){add("line",{x1,y1,x2,y2,stroke,"stroke-width":width,"stroke-linecap":"round"})}
function plant(x,y,type){
 const cx=x+.5;
 [0,.22,-.22].forEach((dx,i)=>{
 const top=y-.91+(i? .19:0);
 add("path",{d:"M"+cx+" "+(y+.35)+" Q "+(cx+dx*.45)+" "+(y-.35)+" "+(cx+dx)+" "+top,stroke:"#5b754e","stroke-width":.065,fill:"none"});
 if(type==="plume"){
  add("ellipse",{cx:cx+dx,cy:top-.13,rx:.115,ry:.22,fill:"#f7e9d1",stroke:"#a88d76","stroke-width":.025,transform:"rotate("+dx*70+" "+(cx+dx)+" "+(top-.13)+")"});
 }else if(type==="heart"){
  const h=cx+dx;add("path",{d:`M${h} ${top+.11} C${h-.25} ${top-.02},${h-.16} ${top-.28},${h} ${top-.13} C${h+.16} ${top-.28},${h+.25} ${top-.02},${h} ${top+.11}Z`,fill:"#e69a79",stroke:"#8e5541","stroke-width":.025});
 }else{
  for(let j=0;j<3;j++)add("ellipse",{cx:cx+dx+(j%2?.065:-.065),cy:top-j*.11,rx:.09,ry:.055,fill:"#e3bb67",stroke:"#876735","stroke-width":.025,transform:"rotate(-30 "+(cx+dx)+" "+(top-j*.11)+")"});
 }
 });
}
function draw(){
 const r=s.result(),c=G.cameras[r.view];
 svg.replaceChildren();svg.setAttribute("viewBox",[c.x,c.y,c.w,c.h].join(" "));
 add("rect",{x:0,y:0,width:12,height:8,fill:"#dcece4"});
 add("circle",{cx:9.9,cy:1.1,r:.72,fill:"#fff1bd"});
 add("path",{d:"M0 4 Q3 1.6 6 3 Q9 1.5 12 3 L12 8H0Z",fill:"#c2d8c5"});
 for(let x=0;x<G.W;x++){
  let y=G.ground[x];
  add("rect",{x,y,width:1,height:8-y,fill:x%2?"#b1a18a":"#bba98d"});
  add("rect",{x:x+.04,y:y+.04,width:.92,height:.92,rx:.1,fill:"#9cb884",stroke:"#58754f","stroke-width":.035});
  line(x,y,x+1,y,"#4e7555",.05);
  if(r.slots[x]!=="empty")plant(x,y,r.slots[x]);
  const t=add("text",{x:x+.5,y:y+.88,"text-anchor":"middle","font-size":.2,fill:"#264330","font-family":"system-ui"});t.textContent=String(x+1);
 }
 $("view").value=r.view;$("tool").value=r.tool;$("undo").disabled=!r.undo;
 $("summary").textContent=r.slots.filter(x=>x!=="empty").length+" / 12 planted · "+r.undo+" undoable edits";
 buttons.replaceChildren();
 for(let x=0;x<G.W;x++){
  if(!G.center(r.view,x))continue;
  let b=document.createElement("button");b.type="button";b.dataset.plot=String(x);b.textContent=(x+1)+" · "+labels[r.slots[x]];b.addEventListener("click",()=>{let o=s.paint(x);render(o.changed?"Plot "+(x+1)+" updated.":"Plot "+(x+1)+" already matches.",x)});buttons.append(b)
 }
 $("ledger").textContent=r.slots.map((a,i)=>(i+1)+": "+labels[a]).join(" · ");
}
function render(message,focus){draw();status.textContent=message;if(focus!==undefined){let b=buttons.querySelector('[data-plot="'+focus+'"]');if(b)b.focus()}}
$("view").addEventListener("change",()=>{s.chooseView($("view").value);render("Camera changed. All garden plots preserved.")});
$("tool").addEventListener("change",()=>{s.chooseTool($("tool").value);status.textContent="Selected "+labels[s.result().tool]+"."});
$("undo").addEventListener("click",()=>{s.undo();render("Last edit undone.");if($("undo").disabled)$("view").focus()});
$("reset").addEventListener("click",()=>{const hadPlants=s.result().slots.some(v=>v!=="empty");s.reset();render(hadPlants?"Garden cleared. Undo restores the plants.":"Garden already clear.")});
svg.addEventListener("click",event=>{
 // preserveAspectRatio=none: normalized pointer maps exactly to the current rectangular camera.
 const b=svg.getBoundingClientRect();if(b.width<=0||b.height<=0)return;
 const o=s.pointer((event.clientX-b.left)/b.width,(event.clientY-b.top)/b.height);
 render(o.zone==="ground"?(o.changed?"Planted or cleared plot "+(o.column+1)+".":"Plot already matches."):"No change: "+o.zone+(o.column===null?".":" over plot "+(o.column+1)+"."));
});
draw();status.textContent="Choose a seed, then click a numbered ground bed or use the plot buttons.";
})();
