'use strict';
const FallingOrder = (() => {
  const MODES = ['top','bottom','snapshot'];
  function tick(source,w,h,mode) {
    if (!MODES.includes(mode) || source.length!==w*h || !source.every(v=>v===0||v===1||v===2)) throw Error('Invalid grid or mode');
    let board=source.slice(),moves=0;
    const destination=(i,grid)=>{
      if(Math.floor(i/w)===h-1) return -1;
      const x=i%w,down=i+w;
      for (const j of [down,x>0?down-1:-1,x<w-1?down+1:-1]) if(j>=0&&grid[j]===0)return j;
      return -1;
    };
    if(mode==='snapshot'){
      let claimed=new Set();
      for(let i=0;i<source.length;i++){
        if(source[i]!==1)continue;
        let j=destination(i,source);
        if(j<0||claimed.has(j))continue;
        claimed.add(j);board[i]=0;board[j]=1;moves++;
      }
    } else {
      for(let k=0;k<h;k++){
        const y=mode==='top'?k:h-1-k;
        for(let x=0;x<w;x++){
          let i=y*w+x;
          if(board[i]!==1)continue;
          let j=destination(i,board);
          if(j<0)continue;
          board[i]=0;board[j]=1;moves++;
        }
      }
    }
    return {board,moves};
  }
  function stats(board,w,h) {
    return {grains:board.filter(v=>v===1).length,walls:board.filter(v=>v===2).length,
      bottom:board.slice((h-1)*w).filter(v=>v===1).length,
      depth:board.reduce((s,v,i)=>s+(v===1?Math.floor(i/w):0),0)};
  }
  const presets={
    'Single fall':['..o..','.....','.....','.....','.....'],
    'Falling pair':['..o..','..o..','.....','.....','.....'],
    'Shared gap':['.....','.....','.....','.o.o.','##.##'],
    'Funnel':['.ooo.','o...o','.#.#.','..#..','.....'],
    'Empty':['.....','.....','.....','.....','.....']
  };
  function preset(name){return presets[name].join('').split('').map(c=>'.o#'.indexOf(c));}
  return {MODES,tick,stats,presets,preset};
})();
if(typeof module!=='undefined')module.exports=FallingOrder;
