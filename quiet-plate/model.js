'use strict';
const N=16,EPS=1e-10;
function basis(m,n,x,y){return Math.sin(Math.PI*m*x/N)*Math.sin(Math.PI*n*y/N)}
function canonical(a,b){
 const norm=Math.hypot(a,b);if(norm<EPS)throw Error('zero coefficient vector');
 a/=norm;b/=norm;
 // A global sign flip leaves squared amplitude and nodal geometry unchanged.
 // Use [-90,90) for the angle, choosing the negative b direction on the seam.
 if(a < -EPS || (Math.abs(a)<=EPS&&b>0)){a=-a;b=-b}
 return [Math.abs(a)<EPS?0:a,Math.abs(b)<EPS?0:b]
}
function free(angle){const r=angle*Math.PI/180;return canonical(Math.cos(r),Math.sin(r))}
function pin(m,n,x,y,angle){
 const u=basis(m,n,x,y),v=basis(n,m,x,y);
 if(Math.hypot(u,v)<EPS)return {coeff:free(angle),kind:'shared node'};
 return {coeff:canonical(v,-u),kind:'pin solved'}
}
function field(m,n,coeff){
 const [a,b]=coeff;let values=[],sum=0,nodes=0;
 for(let y=1;y<N;y++)for(let x=1;x<N;x++){
  let u=a*basis(m,n,x,y)+b*basis(n,m,x,y);
  if(Math.abs(u)<EPS)u=0;
  values.push(u);sum+=u*u;if(u===0)nodes++
 }
 const relative=sum/64;
 return {values,relative,nodes,zero:relative<EPS,peak:Math.max(...values.map(Math.abs))}
}
function cell(m,n,coeff,x,y){return coeff[0]*basis(m,n,x,y)+coeff[1]*basis(n,m,x,y)}
function angleOf(coeff){return Math.atan2(coeff[1],coeff[0])*180/Math.PI}
if(typeof module!=='undefined')module.exports={N,EPS,basis,canonical,free,pin,field,cell,angleOf}
