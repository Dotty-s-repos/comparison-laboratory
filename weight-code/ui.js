"use strict";
const W=WeightCode,$=id=>document.getElementById(id);
let c=W.build(3),inputs=[0,1,0],which=0;
const name=i=>i===0||i===1?String(i):c.nodes[i].op==="I"?"x"+(c.nodes[i].i+1):"g"+i;
function prepare(){
 $("inputs").innerHTML="";$("which").innerHTML="";
 for(let i=0;i<c.n;i++){
  const b=document.createElement("button");b.id="input"+i;b.onclick=()=>{inputs[i]^=1;render()};$("inputs").append(b);
  const op=document.createElement("option");op.value=String(i);op.textContent="NOT x"+(i+1);$("which").append(op);
 }
 $("which").value=String(which);$("n").value=String(c.n);render();
}
function render(){
 const v=W.evaluate(c,inputs),weight=inputs.reduce((s,x)=>s+x,0),out=c.outputs.map(o=>v[o.gate]),code=c.bits.map(b=>v[b.inverted]).join("");
 for(let i=0;i<c.n;i++){const b=$("input"+i);b.textContent="x"+(i+1)+": "+inputs[i];b.setAttribute("aria-pressed",String(inputs[i]===1))}
 $("naive").textContent=c.n;$("not").textContent=c.counts.NOT;$("other").textContent=c.counts.AND+c.counts.OR;$("weight").textContent=weight;
 $("status").textContent="Current input "+inputs.join("")+" → outputs "+out.join("")+". "+out.filter((x,i)=>x===1-inputs[i]).length+"/"+c.n+" exact inversions.";
 $("outputText").textContent="Each output is evaluated from the generated gate graph.";
 $("outputs").innerHTML=out.map((x,i)=>'<span class="bit '+(x?"on":"")+'">~x'+(i+1)+' = '+x+'</span>').join("");
 $("weights").innerHTML=Array.from({length:c.n+1},(_,w)=>{let bin=w.toString(2).padStart(c.k,"0"),inv=[...bin].map(x=>1-Number(x)).join("");return '<tr class="'+(w===weight?"active":"")+'"><td>'+w+'</td><td>'+bin+'</td><td>'+inv+'</td></tr>'}).join("");
 $("code").innerHTML=c.bits.map(b=>'<p><strong>Bit '+b.j+': '+v[b.positive]+' → NOT → '+v[b.inverted]+'</strong><br><span class="formula">'+b.terms.map(t=>"T("+t.start+")"+c.bits.filter(h=>h.j>b.j&&((t.start>>h.j)&1)===0).map(h=>" & N"+h.j).join("")).join(" OR ")+'</span></p>').join("");
 const o=c.outputs[which];$("decision").textContent="Inverted code "+code+"; x"+(which+1)+"="+inputs[which]+", output="+v[o.gate]+". Other inputs on: "+(weight-inputs[which])+".";
 $("terms").innerHTML=o.terms.map(t=>{let z=c.bits.filter(b=>((t.w>>b.j)&1)===0).map(b=>"N"+b.j);return '<tr class="'+(v[t.gate]?"active":"")+'"><td>'+t.w+'</td><td>other ≥ '+t.w+(z.length?" &amp; "+z.join(" &amp; "):"")+'</td><td>'+v[t.gate]+'</td></tr>'}).join("");
 $("gates").innerHTML=c.used.map(i=>{let g=c.nodes[i];if(g.a===undefined)return "";return '<tr><td>'+name(i)+'</td><td>'+g.op+' '+name(g.a)+(g.b===undefined?"":" "+name(g.b))+'</td><td>'+v[i]+'</td></tr>'}).join("");
 $("chain").disabled=weight===c.n;
}
$("n").onchange=()=>{c=W.build(Number($("n").value));inputs=Array(c.n).fill(0);which=0;prepare()};
$("which").onchange=()=>{which=Number($("which").value);render()};
$("empty").onclick=()=>{inputs.fill(0);render()};$("full").onclick=()=>{inputs.fill(1);render()};
$("chain").onclick=()=>{let i=inputs.indexOf(0);if(i>=0){inputs[i]=1;render()}};
prepare();
