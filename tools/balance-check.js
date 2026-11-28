// 「つよい」CPU同士で先手・後手の勝率を比べる：node tools/balance-check.js
const fs=require('fs'),path=require('path');
const js=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
const createEngine=new Function(js.slice(js.indexOf('function createEngine'),js.indexOf('// ==AI=='))+'\nreturn createEngine;')();
const cpuChoose=new Function(js.slice(js.indexOf('// ==AI=='),js.indexOf('// ==/AI=='))+'\nreturn cpuChoose;')();
const EVEN=[[-1,1,2],[1,1,1],[-1,-1,1],[1,-1,2]], ODD=[[-2,2,2],[0,2,1],[2,2,2],[-2,0,1],[0,0,2],[2,0,1]];
const only=process.argv[2];
const ODD3=[[-2,2,1],[0,2,2],[0,0,1],[2,0,2],[-2,-2,1],[2,-2,2]];
const runs=[['3×3',3,ODD3,300],['4×4',4,EVEN,120],['5×5',5,ODD,40],['6×6',6,EVEN,24],['2×2',2,EVEN,300]];
for(const [nm,N,st,G] of runs) for(const diag of [false,true]){
  if(only&&!nm.startsWith(only)) continue;
  const E=createEngine(N,st,false,diag); let b=0,w=0,d=0,margin=0;
  for(let t=0;t<G;t++){ const g=E.newGame(); while(!g.over){ E.play(g,cpuChoose(E,g,2,8)); } const [nb,nw]=E.count(g); if(nb>nw)b++; else if(nw>nb)w++; else d++; margin+=nb-nw; }
  console.log(`${nm} 斜め${diag?'あり':'なし'}: 黒(先手)${(b/G*100).toFixed(0)}% 白(後手)${(w/G*100).toFixed(0)}% 引分${(d/G*100).toFixed(0)}%  平均石差(黒−白)${(margin/G).toFixed(1)}  [${G}局]`);
}
