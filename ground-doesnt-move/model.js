/* Original world-coordinate garden. No dependencies. */
(function(root){
"use strict";
const ground=[4,4,5,5,4,3,3,4,4,5,5,4], species=["empty","plume","heart","oat"], W=12,H=8;
const cameras={overview:{x:0,y:0,w:12,h:8},west:{x:0,y:2,w:6,h:4},middle:{x:3,y:2,w:6,h:4},east:{x:6,y:2,w:6,h:4}};
const fresh=()=>Array(W).fill("empty");
const camera=v=>Object.prototype.hasOwnProperty.call(cameras,v)?cameras[v]:null;
function hit(view,u,v){
 const c=camera(view);if(!c||![u,v].every(Number.isFinite)||u<0||u>=1||v<0||v>=1)return {column:null,zone:"outside"};
 const x=Math.floor(c.x+c.w*u),y=c.y+c.h*v;
 return {column:x,zone:y<ground[x]?"sky":y<ground[x]+1?"ground":"under soil"};
}
function center(view,x){
 const c=camera(view);if(!c||!Number.isInteger(x)||x<c.x||x>=c.x+c.w)return null;
 const y=ground[x]+.5;
 if(y<c.y||y>=c.y+c.h)return null;
 return {u:(x+.5-c.x)/c.w,v:(y-c.y)/c.h};
}
function place(slots,x,s){
 if(!Array.isArray(slots)||slots.length!==W||!slots.every(a=>species.includes(a))||!Number.isInteger(x)||x<0||x>=W||!species.includes(s))throw new Error("bad garden edit");
 if(slots[x]===s)return slots;
 const next=slots.slice();next[x]=s;return next;
}
function edit(slots,view,u,v,s){const h=hit(view,u,v);return {...h,slots:h.zone==="ground"?place(slots,h.column,s):slots}}
function session(){
 let slots=fresh(),history=[],view="overview",tool="heart";
 const result=()=>({slots:slots.slice(),view,tool,undo:history.length});
 function change(next){if(next!==slots){history.push(slots);slots=next;return true}return false}
 return {result,chooseView(v){if(!camera(v))throw Error("bad view");view=v;return result()},chooseTool(s){if(!species.includes(s))throw Error("bad tool");tool=s;return result()},paint(x){if(center(view,x)===null)return {changed:false,...result()};return {changed:change(place(slots,x,tool)),...result()}},pointer(u,v){let e=edit(slots,view,u,v,tool);return {column:e.column,zone:e.zone,changed:change(e.slots),...result()}},undo(){if(history.length)slots=history.pop();return result()},reset(){change(slots.some(s=>s!=="empty")?fresh():slots);return result()}};
}
const api={W,H,ground,species,cameras,fresh,hit,center,place,edit,session};
if(typeof module==="object")module.exports=api;else root.Garden=api;
})(typeof globalThis!=="undefined"?globalThis:this);
