(function(root){
'use strict';
const cards=[
 {name:'Lantern Post',group:['Open lane','Winding lane'],a:[9,4],b:[8,3],start:[2,8]},
 {name:'Rainy Post',group:['Covered lane','Open lane'],a:[8,5],b:[7,2],start:[1,9]},
 {name:'Foggy Post',group:['Marked lane','Unmarked lane'],a:[9,6],b:[7,4],start:[1,9]}
];
function valid(p){return Array.isArray(p)&&p.length===2&&p.every(v=>Number.isInteger(v)&&v>=0&&v<=10)}
function calc(a,b,x,y){
 if(!valid(a)||!valid(b)||!Number.isInteger(x)||!Number.isInteger(y)||x<1||x>9||y<1||y>9)throw Error('Use 1–9 first-lane batches, ten parcels each.');
 const A=a[0]*x+a[1]*(10-x),B=b[0]*y+b[1]*(10-y),within=[Math.sign(a[0]-b[0]),Math.sign(a[1]-b[1])],total=Math.sign(A-B);
 return {A,B,x,y,total,within,reverse:within[0]===within[1]&&within[0]!==0&&total===-within[0],aGroups:[[a[0]*x,10*x],[a[1]*(10-x),10*(10-x)]],bGroups:[[b[0]*y,10*y],[b[1]*(10-y),10*(10-y)]]}
}
function scan(a,b){
 let counts={A:0,B:0,T:0,reverse:0},closest=null,nearest=[];
 for(let x=1;x<=9;x++)for(let y=1;y<=9;y++){let r=calc(a,b,x,y);counts[r.total===1?'A':r.total===-1?'B':'T']++;if(r.reverse){counts.reverse++;let d=Math.abs(x-y);if(closest===null||d<closest){closest=d;nearest=[]}if(d===closest)nearest.push([x,y])}}
 return {counts,closest,nearest};
}
const api={cards,calc,scan};if(typeof module!=='undefined')module.exports=api;else root.RouteModel=api;
})(typeof globalThis==='undefined'?this:globalThis);
