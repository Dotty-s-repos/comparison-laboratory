(function(){
"use strict";
const m=FerryClock, $=id=>document.getElementById(id);
const modes=["fixed","rounded","snapshot"], labels=["Fixed + timed","Round each frame","Fixed + snapshot"], colors=["#baf1b0","#ffd48c","#f2aef5"];
const styles=["solid","dashed","dotted"];
const names=Object.keys(m.CADENCES), data=names.map(name=>modes.map(mode=>m.run(m.frames(name),mode)));
const pos=s=>`(${s.x}, ${s.y})`, full=s=>`${s.tick}; ${pos(s)}`;
$("cadence").innerHTML=names.map((n,i)=>`<option value="${i}">${n}</option>`).join("");
$("totals").innerHTML=data.map((rs,i)=>`<tr><th scope="row">${names[i]}</th>${rs.map(r=>`<td>${full(r.final)}</td>`).join("")}</tr>`).join("");
$("orders").innerHTML=m.INPUTS.map(e=>`<tr><td>${e.at}</td><td>${e.throttle}</td><td>${e.rudder}</td></tr>`).join("");
const px=s=>40+s.x*.45,py=s=>120-s.y*.45;
function render(){
 const rs=data[Number($("cadence").value)],i=Number($("frame").value),states=rs.map(r=>r.samples[i]);
 $("wall").textContent=`Wall clock: ${states[0].time} / ${m.DURATION} ms`;
 const d=i?states[0].time-rs[0].samples[i-1].time:0;
 $("frameInfo").textContent=`Frame ${i} of ${rs[0].samples.length-1} · last frame ${d} ms · fixed remainder ${states[0].carry} ms`;
 $("frame").setAttribute("aria-valuetext",`Frame ${i}, ${states[0].time} milliseconds`);
 $("routes").innerHTML=rs.map((r,j)=>{
   const s=states[j], points=r.trace.slice(0,s.tick+1).map(p=>`${px(p).toFixed(2)},${py(p).toFixed(2)}`).join(" ");
   const dash=["none","9 4","2 5"][j];
   return `<polyline points="${points}" fill="none" stroke="${colors[j]}" stroke-width="3" stroke-dasharray="${dash}" stroke-linecap="round"/><circle cx="${px(s)}" cy="${py(s)}" r="${7-j*2}" fill="none" stroke="${colors[j]}" stroke-width="2"/>`;
 }).join("")+`<circle cx="${px(rs[0].final)}" cy="${py(rs[0].final)}" r="9" fill="none" stroke="#baf1b0" stroke-dasharray="3 3"/>`;
 $("mapdesc").textContent=states.map((s,j)=>`${labels[j]}: ${pos(s)}, ${s.tick} ticks.`).join(" ");
 $("cards").innerHTML=states.map((s,j)=>`<div class="card"><h3 class="${modes[j]}">${labels[j]}</h3><div class="small">${styles[j]} route</div><div>Position <b>${pos(s)}</b></div><div>${s.tick} ticks · ${s.tick*m.STEP} ms simulated</div><div class="small">${s.updates} updates this frame; sim − wall ${s.tick*m.STEP-s.time} ms</div></div>`).join("");
 const equal=states.slice(1).map(s=>s.x===states[0].x&&s.y===states[0].y&&s.tick===states[0].tick);
 $("verdict").textContent=i===rs[0].samples.length-1?`End of run. Rounding ${equal[0]?"happens to match":"differs from"} the correct result; snapshot steering ${equal[1]?"matches":"differs"}. Equal tick counts alone do not guarantee equal positions.`:"Scrub to any frame boundary. The dashed green ring is the correct final dock.";
}
function choose(end=true){
 const rs=data[Number($("cadence").value)];$("frame").max=rs[0].samples.length-1;$("frame").value=end?$("frame").max:0;render();
}
$("cadence").addEventListener("change",()=>choose(true));$("frame").addEventListener("input",render);
$("start").addEventListener("click",()=>choose(false));$("end").addEventListener("click",()=>choose(true));
$("cadence").value=0;choose(true);
})();
