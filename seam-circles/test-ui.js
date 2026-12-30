const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
class El{
 constructor(){this.children=[];this.value="";this.disabled=false;this.textContent="";this.attrs={}}
 set id(v){this._id=v;els[v]=this}get id(){return this._id}
 set innerHTML(v){this.html=v;this.children=[]}get innerHTML(){return this.html}
 append(e){this.children.push(e)}setAttribute(k,v){this.attrs[k]=v}
}
const els={};for(const id of ["size","odd","even","clear","reset","picture","count","reason","result","reveal","next","shown","rows","local"])els[id]=new El;
const ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new El}});
vm.runInContext(fs.readFileSync("model.js","utf8"),ctx);vm.runInContext(fs.readFileSync("ui.js","utf8"),ctx);
const click=id=>{assert.ok(!els[id].disabled,id);els[id].onclick()};
let checks=0;
function expect(n){assert.equal(els.count.textContent,n+" completion"+(n===1?"":"s"));checks++}
for(let n=3;n<=8;n++){
 els.size.value=String(n);els.size.onchange();assert.equal(els.rows.children.length,n);
 click("odd");expect(0);assert.ok(els.reveal.disabled);assert.match(els.local.textContent,/0 local conflicts/);
 click("even");expect(2);click("reveal");let s=els.shown.textContent;assert.match(s,/S1=M/);click("next");assert.match(els.shown.textContent,/S1=V/);click("reveal");assert.ok(els.next.disabled);
 click("pin0");expect(1);assert.match(els.pin0.attrs["aria-label"],/M pinned/);click("reveal");assert.match(els.shown.textContent,/S1=M/);assert.ok(els.next.disabled);
 // toggling any rule reverses parity and hides completion
 for(let i=0;i<n;i++){click("rule"+i);expect(0);assert.ok(els.reveal.disabled);click("rule"+i);expect(1)}
 click("pin0");expect(1);assert.match(els.pin0.attrs["aria-label"],/V pinned/);click("pin0");expect(2);
 // verify conflict from a second pin chosen opposite to solution
 click("pin0");const target=vm.runInContext("Seam.solve(rules,pins)[0][1]",ctx);if(target===0){click("pin1");expect(1);click("pin1");expect(0)}else{click("pin1");expect(0)}
 click("clear");expect(2);
}
click("reset");assert.equal(els.size.value,"5");expect(0);
console.log({countAssertions:checks, mockUI:"passed"});
