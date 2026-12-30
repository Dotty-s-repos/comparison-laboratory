const $=id=>document.getElementById(id),lat=$("latitude"),half=$("half"),choices=[...document.querySelectorAll("[data-mode]")],latButtons=[...document.querySelectorAll("[data-lat]")],guesses=[...document.querySelectorAll("[data-guess]")];
let mode="mercator",current=null,predict=false,revealed=false;
function visibility(){const hide=predict&&!revealed;$("visualResults").hidden=hide;$("numberResults").hidden=hide;$("predict").textContent="Predict first: "+(predict?"ON":"OFF");$("predict").setAttribute("aria-pressed",String(predict));}
const fmt=n=>n.toFixed(3)+"×";
function render(){
 const phi=Number(lat.value),h=Number(half.value),a=Model.patch(0,h,mode),b=Model.patch(phi,h,mode),ratio=b.mapArea/a.mapArea;
 current={a,b,ratio};
 $("latlabel").textContent=phi===0?"0° (Equator)":Math.abs(phi)+"° "+(phi<0?"S":"N");$("actual").textContent="Both surfaces: "+a.area.toFixed(6)+" square units (unit sphere)";
 $("width").textContent=(b.width*180/Math.PI).toFixed(2)+"°";$("eqArea").textContent=fmt(a.inflation);$("otherArea").textContent=fmt(b.inflation);$("mapRatio").textContent=fmt(ratio);$("center").textContent=fmt(b.center);
 $("error").textContent=(Math.abs(b.inflation-b.center)<1e-12?"0.00000":(b.inflation-b.center>0?"+":"")+(b.inflation-b.center).toFixed(5))+"×";
 const limit=Math.max(a.inflation,b.inflation,b.center,1);
 for(const [name,val] of [["equator",a.inflation],["other",b.inflation],["center",b.center]]){$(name+"Bar").style.width=100*val/limit+"%";$(name+"Value").textContent=fmt(val)}
 choices.forEach(x=>x.setAttribute("aria-pressed",String(x.dataset.mode===mode)));
 const scale=Math.min(200/Math.max(a.width,b.width),170/Math.max(a.height,b.height));
 const rect=(p,cx,name,fill)=>{const w=p.width*scale,h=p.height*scale;return '<rect x="'+(cx-w/2).toFixed(3)+'" y="'+(140-h/2).toFixed(3)+'" width="'+w.toFixed(3)+'" height="'+h.toFixed(3)+'" fill="'+fill+'" stroke="#294f3f" stroke-width="2"/><text x="'+cx+'" y="245" text-anchor="middle" font-size="16" fill="#253d34">'+name+'</text>'};
 $("diagram").innerHTML='<path d="M12 140H538M137 22V228M413 22V228" stroke="#91a99a" stroke-dasharray="4 4" fill="none"/><line x1="275" y1="14" x2="275" y2="264" stroke="#b3c3ad"/>'+rect(a,137,"Equator","#a0c3b1")+rect(b,413,"Other garden","#e3b66e");
 $("diagramText").textContent="Projected rectangle areas: equator "+a.mapArea.toFixed(6)+", other "+b.mapArea.toFixed(6)+".";
 $("explain").textContent=mode==="equal"?"The equal-area chart preserves each finite patch's whole area. Shape and width can differ.":mode==="mercator"?"Mercator preserves local angles, but amplifies both axes at higher latitudes. The finite patch includes varying scales.":"This chart has uniform latitude spacing but stretches east-west relative to the sphere.";
 $("guessStatus").textContent="Make a prediction about these two patches.";revealed=false;visibility();
}
for(const x of choices)x.addEventListener("click",()=>{mode=x.dataset.mode;render()});
for(const x of latButtons)x.addEventListener("click",()=>{lat.value=x.dataset.lat;render()});
for(const x of guesses)x.addEventListener("click",()=>{const actual=Math.abs(current.ratio-1)<1e-10?"same":current.ratio>1?"more":"less";revealed=true;visibility();$("guessStatus").textContent=(actual===x.dataset.guess?"Correct. ":"Not this time. ")+(actual==="same"?"They take exactly the same amount of paper.":"The other garden takes "+fmt(current.ratio)+" as much paper.");});
$("predict").addEventListener("click",()=>{predict=!predict;revealed=false;visibility();$("guessStatus").textContent=predict?"Comparison hidden until you predict.":"Comparison visible.";});
lat.addEventListener("input",render);half.addEventListener("change",render);render();
