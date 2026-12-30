'use strict';
const MAX=12;
function inspect(a,b) {
  if (![a,b].every(n=>Number.isInteger(n)&&n>=0&&n<=MAX)) throw new RangeError('Choose whole numbers from 0 to 12.');
  const sum=a+b,product=a*b;
  const difference=product-sum;
  return {a,b,sum,product,difference,comparison:difference===0?'same':difference>0?'multiply':'add',sumGroups:[a,b],productGroups:Array(a).fill(b)};
}
function matches(limit=MAX) {
  if(!Number.isInteger(limit)||limit<0||limit>MAX)throw new RangeError('Invalid limit');
  const pairs=[];
  for(let a=0;a<=limit;a++)for(let b=0;b<=limit;b++)if(inspect(a,b).comparison==='same')pairs.push([a,b]);
  return pairs;
}
const cards=[
  {a:2,b:2,name:'Twin parcels'},
  {a:3,b:2,name:'The extra tray'},
  {a:1,b:7,name:'One basket'},
  {a:0,b:0,name:'Empty counter'},
  {a:0,b:4,name:'Four loose tickets'},
  {a:4,b:3,name:'The busy counter'},
];
if(typeof module!=='undefined')module.exports={inspect,matches,cards,MAX};
