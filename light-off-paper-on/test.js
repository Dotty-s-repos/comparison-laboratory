'use strict';const fs=require('fs'),vm=require('vm'),assert=require('assert'),crypto=require('crypto'),m=require('./model.js'),o=require('./oracle.json');let checks=0;function eq(a,b){assert.deepStrictEqual(a,b);checks++}
let digest=crypto.createHash('sha256'),n=0,zero=0,clipped=0,colors={100:new Set,200:new Set};function gcd(a,b){while(b){let v=a%b;a=b;b=v}return a}function frac(a,b){let g=gcd(a,b);return b/g===1?String(a/g):a/g+'/'+b/g}
for(let i=0;i<o.encode.length;i++)eq(m.encode(i/10000),o.encode[i]);
for(let x=0;x<=100;x+=10)for(let y=0;y<=100;y+=10)for(let z=0;z<=100;z+=10)for(let p of [0,1,25,50,100,150,200])for(let b of ['black','moon','paper']){
 let ch=[x,y,z],r=m.mix(ch,p,b),rat=r.sum?r.emission.map(v=>frac(v,r.sum)):null,weighted=Math.round(r.weighted*1e8);
 if(r.ratios)for(let i=0;i<3;i++){assert(Math.abs(r.ratios[i]-r.emission[i]/r.sum)<1e-13);checks++}
 let v=[ch,p,b,r.emission,r.screen,r.rgb,r.normalized,rat,r.clip,weighted];digest.update(JSON.stringify(v)+'\n');n++;zero+=r.sum===0;clipped+=r.clip.some(Boolean);
 if(b==='black'&&p in colors)colors[p].add(r.hex);
}
eq(n,o.n);eq(zero,o.zero);eq(clipped,o.clipped);eq(digest.digest('hex'),o.hash);eq(colors[100].size,o.colorsAt100);eq(colors[200].size,o.colorsAt200);
let pairs=[];for(let x=0;x<=100;x+=25)for(let y=0;y<=100;y+=25)for(let z=0;z<=100;z+=25)pairs.push(m.mix([x,y,z],100,'black'));
for(let a of pairs)for(let b of pairs){
 const ar=a.sum?a.emission.map(v=>frac(v,a.sum)).join(','):null,br=b.sum?b.emission.map(v=>frac(v,b.sum)).join(','):null;
 eq(m.sameRatio(a,b),ar===null||br===null?null:ar===br);
}
for(let b of ['black','moon','paper']){let a=m.mix([0,0,0],200,b);eq(a.ratios,null);eq(a.normalized,null);eq(m.sameRatio(a,a),null)}
assert.throws(()=>m.mix([101,0,0],100,'black'));assert.throws(()=>m.mix([0,0,0],201,'black'));assert.throws(()=>m.mix([0,0,0],100,'constructor'));checks+=3;
class E{constructor(){this.a={};this.children=[];this.style={};this.h={};this.textContent='';this.value=''}append(...v){this.children.push(...v)}setAttribute(k,v){this.a[k]=v}addEventListener(k,f){this.h[k]=f}fire(k='click'){this.h[k]()}}
let nodes=new Map(),doc=new E();doc.getElementById=k=>{if(!nodes.has(k))nodes.set(k,new E);return nodes.get(k)};doc.createElement=()=>new E();let ctx=vm.createContext({document:doc,console});vm.runInContext(fs.readFileSync(__dirname+'/desk.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1],ctx);
const $=doc.getElementById,ctrl=(i,j)=>$('cards').children[i].children[j+1].children[1],sel=i=>$('cards').children[i].children[6],read=(i)=>$('cards').children[i].children[7].children.map(v=>v.children[0].textContent);
$('off').fire();eq(read(0),['Screen #000000','Undefined · no emission']);eq(read(1),['Screen #614527','Undefined · no emission']);assert($('comparison').textContent.includes('Both lamps are off'));checks++;
$('scale').fire();eq(read(0),['Screen #E7AA7C','Normalized #FFBC89']);eq(read(1),['Screen #7C593F','Normalized #FFBC89']);assert($('comparison').textContent.includes('Same emitted RGB proportions'));checks++;
$('clip').fire();eq(read(0),['Screen #FFFF00','Normalized #FFE100']);eq(read(1),['Screen #FFFF00','Normalized #FFFF00']);assert($('comparison').textContent.includes('Different emitted RGB proportions'));assert($('comparison').textContent.includes('display swatches match'));checks+=2;
$('swap').fire();eq(read(0),['Screen #FFFF00','Normalized #FFFF00']);eq(read(1),['Screen #FFFF00','Normalized #FFE100']);
$('reset').fire();for(let i=0;i<2;i++){for(let j=0;j<3;j++){ctrl(i,j).value='0';ctrl(i,j).fire('input')}eq(read(i)[1],'Undefined · no emission');sel(i).value='moon';sel(i).fire('change');eq(read(i)[0],'Screen '+m.mix([0,0,0],100,'moon').hex)}
$('reset').fire();ctrl(0,3).value='0';ctrl(0,3).fire('input');eq(read(0)[0],'Screen #000000');
console.log(checks,'transfer, model and actual-inline DOM checks; exact state digest',o.hash)
