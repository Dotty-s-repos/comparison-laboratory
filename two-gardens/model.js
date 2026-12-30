const Model=(()=>{
 const rad=d=>d*Math.PI/180;
 const functions={mercator:y=>Math.asinh(Math.tan(y)),plate:y=>y,equal:y=>Math.sin(y)};
 function patch(lat,half,mode){
   if(!Number.isFinite(lat)||Math.abs(lat)>70||![2,5,10].includes(half)||!Object.hasOwn(functions,mode))throw Error("outside demonstration");
   let p=rad(lat),h=rad(half),width=rad(12)/Math.cos(p),lo=p-h,hi=p+h,f=functions[mode];
   let area=width*(Math.sin(hi)-Math.sin(lo)),height=f(hi)-f(lo),mapArea=width*height;
   let center=mode==="mercator"?1/(Math.cos(p)**2):mode==="plate"?1/Math.cos(p):1;
   return {lat,half,mode,width,lo,hi,area,height,mapArea,inflation:mapArea/area,center};
 }
 return {patch};
})();
if(typeof module!=="undefined")module.exports=Model;
