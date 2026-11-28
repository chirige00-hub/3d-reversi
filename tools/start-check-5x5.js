const make=require('./sim.js');
const E=make(5,{ko:true}), E3=make(3,{ko:true});
const pats={
 '市松2段(3×3と同じ)':[[-2,2,2],[0,2,1],[2,2,2],[-2,0,1],[0,0,2],[2,0,1]],
 '市松2段(中央寄せ)':[[-2,0,2],[0,0,1],[2,0,2],[-2,-2,1],[0,-2,2],[2,-2,1]],
 '市松2段(縦)':[[-2,2,2],[-2,0,1],[-2,-2,2],[0,2,1],[0,0,2],[0,-2,1]],
};
for(const [nm,st] of Object.entries(pats)){
  const g=E.newGame(st); let b=0,w=0,len=0,T=500;
  for(let t=0;t<T;t++){const h=E.newGame(st);let n=0;while(!h.over){const ms=E.legal(h);E.play(h,ms[Math.floor(Math.random()*ms.length)]);n++;}
   const nb=h.board.filter(v=>v===1).length,nw=h.board.filter(v=>v===2).length;if(nb>nw)b++;else if(nw>nb)w++;len+=n;}
  console.log(nm,'合法手',E.legal(g,1).length,E.legal(g,2).length,'黒勝',(b/T*100).toFixed(0),'白勝',(w/T*100).toFixed(0),'手数',(len/T).toFixed(0),'/ 空き',150-6);
}
// 偶数面（ko込み）も確認
for(const N of [4,6]){const Ee=make(N,{ko:true});const st=[[-1,1,2],[1,1,1],[-1,-1,1],[1,-1,2]];let b=0,w=0,len=0,T=300;
 for(let t=0;t<T;t++){const h=Ee.newGame(st);let n=0;while(!h.over){const ms=Ee.legal(h);Ee.play(h,ms[Math.floor(Math.random()*ms.length)]);n++;}const nb=h.board.filter(v=>v===1).length,nw=h.board.filter(v=>v===2).length;if(nb>nw)b++;else if(nw>nb)w++;len+=n;}
 console.log(N+'×'+N,'黒勝',(b/T*100).toFixed(0),'白勝',(w/T*100).toFixed(0),'手数',(len/T).toFixed(0));}
