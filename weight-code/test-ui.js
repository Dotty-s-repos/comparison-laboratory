const fs=require("node:fs"),vm=require("node:vm"),assert=require("node:assert/strict"),W=require("./circuit");
let els={},checks=0;
class El{constructor(){this.value="";this.children=[];this.attrs={};this.disabled=false;}set id(x){els[x]=this}set innerHTML(x){this.html=x;this.children=[]}get innerHTML(){return this.html}append(x){this.children.push(x)}setAttribute(k,v){this.attrs[k]=v}}
for(const id of ["inputs","which","n","naive","not","other","weight","status","outputs","outputText","weights","code","decision","terms","gates","chain","empty","full"])els[id]=new El;
const ctx=vm.createContext({document:{getElementById:id=>els[id],createElement:()=>new El}});
vm.runInContext(fs.readFileSync("circuit.js","utf8"),ctx);vm.runInContext(fs.readFileSync("ui.js","utf8"),ctx);
const ck=(a,b)=>{assert.deepEqual(a,b);checks++};
for(let n=1;n<=8;n++){
 els.n.value=String(n);els.n.onchange();ck(els.inputs.children.length,n);ck(els.which.children.length,n);let c=W.build(n);ck(els.not.textContent,c.counts.NOT);ck(els.other.textContent,c.counts.AND+c.counts.OR);
 for(let mask=0;mask<2**n;mask++){
  els.empty.onclick();let a=Array.from({length:n},(_,i)=>(mask>>i)&1);a.forEach((x,i)=>{if(x)els["input"+i].onclick()});ck(els.weight.textContent,a.reduce((s,x)=>s+x,0));ck(els.status.textContent,"Current input "+a.join("")+" → outputs "+a.map(x=>1-x).join("")+". "+n+"/"+n+" exact inversions.");ck(els.chain.disabled,mask===2**n-1);a.forEach((x,i)=>ck(els["input"+i].attrs["aria-pressed"],String(x===1)));
  for(let i=0;i<n;i++){els.which.value=String(i);els.which.onchange();ck(els.terms.innerHTML.split('class="active"').length-1,1-a[i]);assert.match(els.decision.textContent,new RegExp("x"+(i+1)+"="+a[i]+", output="+(1-a[i])));checks++;}
 }
 els.empty.onclick();for(let i=1;i<=n;i++){els.chain.onclick();ck(els.weight.textContent,i)}ck(els.chain.disabled,true);els.full.onclick();ck(els.weight.textContent,n);
}
console.log("Mock UI assertions:",checks)
