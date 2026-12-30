"use strict";
const DropPolygon=(()=>{
 const shapes={side:[[75,-36],[145,-36],[145,36],[75,36]],around:[[-70,-36],[70,-36],[70,36],[-70,36]]};
 const levels=[1,2,4,8,16,32,64,128];
 function contour(shape,n){
  if(!Object.hasOwn(shapes,shape)||!levels.includes(n))throw RangeError("Unknown shape or resolution");
  const v=shapes[shape],samples=[];
  for(let i=0;i<4;i++){const a=v[i],b=v[(i+1)%4];for(let j=0;j<n;j++)samples.push([a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n]);}
  return samples;
 }
 function push([x,y],r){
  if(!Number.isFinite(r)||r<0||r>35)throw RangeError("Radius 0–35");
  const d=Math.hypot(x,y);if(!d)throw RangeError("Drop centre is excluded");
  const k=Math.hypot(d,r)/d;return [x*k,y*k];
 }
 function area(poly){let sum=0;for(let i=0;i<poly.length;i++){const [x,y]=poly[i], [u,v]=poly[(i+1)%poly.length];sum+=x*v-y*u;}return sum/2;}
 function compare(shape,n,r){
  const before=contour(shape,n),after=before.map(p=>push(p,r));
  const initial=area(before),outline=area(after),gap=shape==="around"?Math.PI*r*r:0;
  const material=outline-gap,error=100*(material-initial)/initial;
  return {before,after,initial,outline,gap,material,error,n:before.length};
 }
 return {levels,contour,push,area,compare};
})();
if(typeof module!=="undefined")module.exports=DropPolygon;
