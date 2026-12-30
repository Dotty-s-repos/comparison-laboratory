'use strict';
const Receipt=(()=>{
 const alphabet='.123';
 function size(n){if(!Number.isInteger(n)||n<1||n>8)throw Error('Grid size must be 1–8.')}
 function valid(grid,n){size(n);if(!Array.isArray(grid)||grid.length!==n*n||grid.some(v=>!Number.isInteger(v)||v<0||v>3))throw Error('Invalid pixel grid.')}
 function decode(raw,n){
  size(n);if(typeof raw!=='string'||!/^[.123/]*$/.test(raw))throw Error('Use only ., 1, 2, 3 and /. No spaces.');
  let rows=raw.split('/');if(rows.length>n)throw Error('Too many rows.');
  let grid=Array(n*n).fill(0);
  rows.forEach((row,y)=>{if(row.length>n)throw Error('Row '+(y+1)+' is too long.');[...row].forEach((c,x)=>grid[y*n+x]=alphabet.indexOf(c))});
  return grid
 }
 function lengths(grid,n){valid(grid,n);return Array.from({length:n},(_,y)=>{let k=n;while(k&&grid[y*n+k-1]===0)k--;return k})}
 function canonical(grid,n){const lens=lengths(grid,n);let r=n;while(r>1&&!lens[r-1])r--;return lens.slice(0,r).map((k,y)=>grid.slice(y*n,y*n+k).map(v=>alphabet[v]).join('')).join('/')}
 function count(grid,n){const lens=lengths(grid,n);let min=n;while(min>1&&!lens[min-1])min--;
  let product=1n,total=0n;for(let r=1;r<=n;r++){product*=BigInt(n+1-lens[r-1]);if(r>=min)total+=product}return total
 }
 function full(grid,n){valid(grid,n);return Array.from({length:n},(_,y)=>grid.slice(y*n,y*n+n).map(v=>alphabet[v]).join('')).join('/')}
 function id(grid,n){valid(grid,n);return grid.reduce((acc,v,i)=>acc+BigInt(v)*(4n**BigInt(i)),0n).toString(16)}
 function stats(raw,n){let grid=decode(raw,n);const short=canonical(grid,n);return {grid,short,aliases:String(count(grid,n)),id:id(grid,n),extra:raw.length-short.length}}
 return {decode,canonical,count,full,id,stats,lengths}
})();
if(typeof module!=='undefined')module.exports=Receipt;
