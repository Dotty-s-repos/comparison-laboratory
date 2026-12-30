"use strict";
const R=JSON.parse(document.getElementById("report").textContent);
const by=id=>document.getElementById(id);
const format=n=>BigInt(n).toLocaleString("en-US");
const ceiling=(f,a,b)=>R.openFrameCeilings[f-1][a+b].allSplits[a];
function witness(f,a,b){
 const frames=Array.from({length:10},(_,i)=>i===9?[10,10,10]:[10]);frames[f-1]=[a,b];
 const flat=frames.flat();let start=0,running=0;
 return frames.map((balls,i)=>{
  let points;if(i===9) points=balls.reduce((s,n)=>s+n,0);
  else if(balls[0]===10)points=10+flat[start+1]+flat[start+2];
  else points=balls[0]+balls[1];
  running+=points;start+=balls.length;
  return {balls,points,running};
 });
}
function el(tag,text){const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);return e}
function render(){
 const frame=Number(by("frame").value),total=Number(by("total").value);
 let first=Math.min(Number(by("first").value),total);
 if(by("first").options.length!==total+1){
  by("first").replaceChildren(...Array.from({length:total+1},(_,i)=>{const o=el("option",i);o.value=String(i);return o}));by("first").value=String(first);
 }
 const second=total-first,c=ceiling(frame,first,second),best=R.openFrameCeilings[frame-1][total].max;
 by("split").textContent="Second ball: "+second+" pin"+(second===1?"":"s")+".";
 by("ceiling").textContent=c;by("cost").textContent=300-c;by("best").textContent=best;
 by("why").textContent=frame===1?"No earlier strike bonus is affected.":frame===2?"One earlier strike loses its bonus.":"Two earlier strikes lose bonuses; the first ball also counts toward the strike two frames earlier.";
 by("positionRows").replaceChildren(...Array.from({length:10},(_,i)=>{
  const n=ceiling(i+1,first,second),row=el("div");row.className="row";row.dataset.selected=String(i+1===frame);
  const track=el("div");track.className="track";track.setAttribute("aria-hidden","true");const bar=el("div");bar.className="fill";bar.style.width=(n/3)+"%";track.append(bar);
  const name=el("span","Frame "+(i+1)+(i+1===frame?" •":""));row.append(name,track,el("span",n));return row
 }));
 by("scoreBody").replaceChildren(...witness(frame,first,second).map(({balls,points,running},i)=>{
  const tr=el("tr");tr.dataset.open=String(i+1===frame);const th=el("th",i+1===frame?" "+(i+1)+" (open)":i+1);th.scope="row";
  tr.append(th,el("td",balls.map(n=>n===10?"X":n===0?"–":n).join(" ")),el("td",points),el("td",running));return tr
 }));
}
function drawScore(){
 const n=Number(by("score").value),count=R.countsByScore[n],x=48+n*580/300,y=216-206*Math.log10(Number(count))/18;
 by("scoreValue").textContent=n;by("scoreCount").textContent=format(count);
 by("marker").setAttribute("x1",x);by("marker").setAttribute("x2",x);by("point").setAttribute("cx",x);by("point").setAttribute("cy",y);
}
for(const id of ["frame","total","first"])by(id).addEventListener("change",render);
by("score").addEventListener("input",drawScore);
by("useCeiling").addEventListener("click",()=>{by("score").value=by("ceiling").textContent;drawScore()});
by("example").addEventListener("click",()=>{by("frame").value="1";by("total").value="4";if(by("first").options.length<3){render()}by("first").value="2";render();by("score").value="274";drawScore()});
by("allCount").textContent=format(R.totalScorecards);render();drawScore();
