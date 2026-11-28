const createEngine=require('./eng-from-index.js');
const EVEN=[[-1,1,2],[1,1,1],[-1,-1,1],[1,-1,2]], ODD=[[-2,2,2],[0,2,1],[2,2,2],[-2,0,1],[0,0,2],[2,0,1]];
for(const [N,st] of [[3,ODD],[4,EVEN],[5,ODD],[6,EVEN],[2,EVEN]]) for(const dg of [false,true]){
  const E=createEngine(N,st,false,dg); const g0=E.newGame();
  // 斜め列の長さの種類（行き止まり or 一周）
  const dl=dg?[...new Set(E.lines.flatMap(l=>l.slice(4).map(s=>s.length)))].sort((a,b)=>a-b).join(','):'-';
  let b=0,w=0,len=0,fl=0,mv=0,locks=0,T=N>=5?200:600;
  for(let t=0;t<T;t++){const g=E.newGame();let n=0;while(!g.over){const ms=E.legalMoves(g);const r=E.play(g,ms[Math.floor(Math.random()*ms.length)]);fl+=r.flips.length;locks+=r.newLocks.length;n++;}
    const[nb,nw]=E.count(g);if(nb>nw)b++;else if(nw>nb)w++;len+=n;mv+=n;}
  console.log(`${N}×${N} 斜め${dg?'あり':'なし'}: 開始時の合法手 黒${E.legalMoves(g0,1).length}白${E.legalMoves(g0,2).length} 斜め列の長さ[${dl}] 黒勝${(b/T*100).toFixed(0)}% 白勝${(w/T*100).toFixed(0)}% 手数${(len/T).toFixed(0)} 1手平均${(fl/mv).toFixed(1)}枚 ロック${(locks/T).toFixed(1)}`);
}
