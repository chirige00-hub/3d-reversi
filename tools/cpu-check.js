// CPUの強さ比べ：node tools/cpu-check.js
const fs=require('fs'),path=require('path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const js=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const createEngine=new Function(js.slice(js.indexOf('function createEngine'),js.indexOf('// ==AI=='))+'\nreturn createEngine;')();
const cpuChoose=new Function(js.slice(js.indexOf('// ==AI=='),js.indexOf('// ==/AI=='))+'\nreturn cpuChoose;')();
const EVEN=[[-1,1,2],[1,1,1],[-1,-1,1],[1,-1,2]], ODD=[[-2,2,2],[0,2,1],[2,2,2],[-2,0,1],[0,0,2],[2,0,1]];
const names=['よわい','ふつう','つよい'];
function match(N,st,diag,A,B,games){
  const E=createEngine(N,st,false,diag); let wa=0,wb=0,maxMs=0;
  for(let t=0;t<games;t++){ const aBlack=t%2===0; const g=E.newGame();
    while(!g.over){ const lv=(g.turn===1)===aBlack?A:B; const t0=Date.now(); const m=cpuChoose(E,g,lv,8); maxMs=Math.max(maxMs,Date.now()-t0); E.play(g,m); }
    const [b,w]=E.count(g); const aS=aBlack?b:w, bS=aBlack?w:b; if(aS>bS)wa++; else if(bS>aS)wb++; }
  return `${N}×${N}${diag?'斜め':''} ${names[A]} vs ${names[B]}: ${names[A]}${(wa/games*100).toFixed(0)}% ${names[B]}${(wb/games*100).toFixed(0)}% (1手最大${maxMs}ms)`;
}
const runs=[[3,ODD,false,1,0,100],[3,ODD,false,2,1,100],[4,EVEN,false,1,0,60],[4,EVEN,false,2,1,60],[4,EVEN,true,2,1,40],[6,EVEN,false,2,1,10],[6,EVEN,true,2,1,6]];
for(const r of runs) console.log(match(...r));
