const fs=require("fs"),vm=require("vm"),assert=require("assert");
const html=fs.readFileSync(__dirname+"/desk.html","utf8");
const ids=[...html.matchAll(/\bid="([^"]+)"/g)].map(x=>x[1]);
assert.equal(new Set(ids).size,ids.length);
const nodes=Object.fromEntries(ids.map(id=>[id,{value:"",max:0,innerHTML:"",textContent:"",handlers:{},attrs:{},addEventListener(type,fn){this.handlers[type]=fn},setAttribute(k,v){this.attrs[k]=v}}]));
const context={document:{getElementById(id){assert.ok(nodes[id],id);return nodes[id]}}};
vm.createContext(context);for(const [,code] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))vm.runInContext(code,context);
const m=require("./model"),names=Object.keys(m.CADENCES);let checks=0;
for(let j=0;j<names.length;j++){
 nodes.cadence.value=j;nodes.cadence.handlers.change();
 const rs=["fixed","rounded","snapshot"].map(mode=>m.run(m.frames(names[j]),mode));
 assert.equal(Number(nodes.frame.max),rs[0].samples.length-1);assert.equal(Number(nodes.frame.value),rs[0].samples.length-1);checks+=2;
 nodes.start.handlers.click();assert.equal(Number(nodes.frame.value),0);checks++;
 for(let i=0;i<rs[0].samples.length;i++){
    nodes.frame.value=i;nodes.frame.handlers.input();
    const s=rs[0].samples[i];assert.ok(nodes.wall.textContent.includes(s.time+" / 6000 ms"));
    assert.ok(nodes.frameInfo.textContent.includes("Frame "+i+" of"));
    assert.equal(nodes.frame.attrs["aria-valuetext"],"Frame "+i+", "+s.time+" milliseconds");checks+=3;
    for(const r of rs){const x=r.samples[i];assert.ok(nodes.cards.innerHTML.includes(`(${x.x}, ${x.y})`));assert.ok(nodes.mapdesc.textContent.includes(`(${x.x}, ${x.y}), ${x.tick} ticks`));checks+=2}
    assert.equal((nodes.routes.innerHTML.match(/<polyline/g)||[]).length,3);checks++;
 }
 nodes.end.handlers.click();assert.equal(Number(nodes.frame.value),rs[0].samples.length-1);assert.ok(nodes.verdict.textContent.startsWith("End of run."));checks+=2;
}
assert.equal((nodes.totals.innerHTML.match(/<tr>/g)||[]).length,5);assert.equal((nodes.orders.innerHTML.match(/<tr>/g)||[]).length,7);checks+=2;
console.log(checks+" mocked interface assertions across all five cadences and frame boundaries; no live browser claim.");
