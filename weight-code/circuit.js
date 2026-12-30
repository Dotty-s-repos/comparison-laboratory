(function(root){
"use strict";
function build(n){
 if(!Number.isInteger(n)||n<1||n>8)throw Error("Choose 1–8 inputs.");
 let nodes=[{op:"C",v:0},{op:"C",v:1}],cache=new Map(),memo=new Map();
 let xs=Array.from({length:n},(_,i)=>{nodes.push({op:"I",i});return nodes.length-1});
 function gate(op,a,b){
  if(op!=="NOT"){if(a>b)[a,b]=[b,a];if(a===b)return a;
   if(op==="AND"){if(a===0)return 0;if(a===1)return b}
   if(op==="OR"){if(a===0)return b;if(a===1)return 1}
  }else if(a<2)return 1-a;
  const key=[op,a,b].join(",");if(cache.has(key))return cache.get(key);
  const id=nodes.length;nodes.push(op==="NOT"?{op,a}:{op,a,b});cache.set(key,id);return id;
 }
 const join=(op,terms)=>terms.reduce((acc,t)=>gate(op,acc,t),op==="AND"?1:0);
 function threshold(inputs,t){
  if(t<=0)return 1;if(t>inputs.length)return 0;
  const key=inputs.join(".")+":"+t;if(memo.has(key))return memo.get(key);
  const rest=inputs.slice(0,-1),x=inputs.at(-1),v=gate("OR",threshold(rest,t),gate("AND",x,threshold(rest,t-1)));
  memo.set(key,v);return v;
 }
 const k=Math.ceil(Math.log2(n+1)),invs=[],bits=[];
 for(let j=k-1;j>=0;j--){
  const block=2**j,terms=[];
  for(let w=block;w<=n;w+=2*block){
   const conditions=[threshold(xs,w)];
   for(let p=j+1;p<k;p++)if(((w>>p)&1)===0)conditions.push(invs[p]);
   terms.push({start:w,gate:join("AND",conditions)});
  }
  const positive=join("OR",terms.map(t=>t.gate));invs[j]=gate("NOT",positive);
  bits.push({j,positive,inverted:invs[j],terms});
 }
 const outputs=xs.map((x,i)=>{
  const other=xs.filter(a=>a!==x),terms=[];
  for(let w=0;w<n;w++){
   const c=[threshold(other,w)];
   for(let j=0;j<k;j++)if(((w>>j)&1)===0)c.push(invs[j]);
   terms.push({w,gate:join("AND",c)});
  }
  return {i,terms,gate:join("OR",terms.map(t=>t.gate))};
 });
 // Count only gates actually on output paths.
 const used=new Set();function mark(id){if(used.has(id))return;used.add(id);const g=nodes[id];if(g.a!==undefined)mark(g.a);if(g.b!==undefined)mark(g.b)}
 outputs.forEach(o=>mark(o.gate));
 let counts={AND:0,OR:0,NOT:0};for(const i of used)if(nodes[i].op in counts)counts[nodes[i].op]++;
 return {n,k,nodes,xs,bits,outputs,counts,used:[...used].sort((a,b)=>a-b)};
}
function evaluate(c,inputs){if(inputs.length!==c.n||inputs.some(v=>v!==0&&v!==1))throw Error("Invalid inputs");const v=[];for(const g of c.nodes){switch(g.op){case"C":v.push(g.v);break;case"I":v.push(inputs[g.i]);break;case"AND":v.push(v[g.a]&v[g.b]);break;case"OR":v.push(v[g.a]|v[g.b]);break;case"NOT":v.push(1-v[g.a]);break;default:throw Error("Invalid op")}}return v}
const api={build,evaluate};if(typeof module!=="undefined")module.exports=api;else root.WeightCode=api;
})(globalThis);
