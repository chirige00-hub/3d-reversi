const make=require('./sim.js');
const E=make(3,{ko:true}); const P=[];
for(const y of [2,0,-2])for(const x of [-2,0,2])P.push([x,y]);
function combos(arr,k){const r=[];(function f(s,c){if(c.length===k){r.push(c.slice());return}for(let i=s;i<arr.length;i++){c.push(arr[i]);f(i+1,c);c.pop()}})(0,[]);return r}
const seen=new Set(),res=[];
const canon=st=>{ // 対称な配置をまとめる（回転・反転）
  const T=[([x,y])=>[x,y],([x,y])=>[-y,x],([x,y])=>[-x,-y],([x,y])=>[y,-x],([x,y])=>[-x,y],([x,y])=>[x,-y],([x,y])=>[y,x],([x,y])=>[-y,-x]];
  return T.map(t=>st.map(s=>{const[a,b]=t([s[0],s[1]]);return a+','+b+','+s[2]}).sort().join('|')).sort()[0];};
for(const k of [2,3])for(const occ of combos([...Array(9).keys()],2*k))for(const bl of combos(occ,k)){
  const st=occ.map(i=>[...P[i],bl.includes(i)?1:2]); const c=canon(st); if(seen.has(c))continue; seen.add(c);
  const g=E.newGame(st); if(E.legal(g,1).length<2||E.legal(g,2).length<2)continue;
  let bw=0,ww=0,len=0,T=300;
  for(let t=0;t<T;t++){const h=E.newGame(st);let n=0;while(!h.over){const ms=E.legal(h);E.play(h,ms[Math.floor(Math.random()*ms.length)]);n++;}
    const nb=h.board.filter(v=>v===1).length,nw=h.board.filter(v=>v===2).length;if(nb>nw)bw++;else if(nw>nb)ww++;len+=n;}
  res.push({st,win:bw/T,lose:ww/T,len:len/T,mb:E.legal(g,1).length,mw:E.legal(g,2).length});
}
const good=res.filter(r=>r.len>35).sort((a,b)=>Math.abs(a.win-a.lose)-Math.abs(b.win-b.lose));
const pic=st=>[2,0,-2].map(y=>[-2,0,2].map(x=>{const s=st.find(s=>s[0]===x&&s[1]===y);return s?(s[2]===1?'●':'○'):'・'}).join('')).join(' / ');
for(const r of good.slice(0,10))console.log(`${pic(r.st)}  石${r.st.length} 合法手 黒${r.mb}白${r.mw} 黒勝${(r.win*100).toFixed(0)}% 白勝${(r.lose*100).toFixed(0)}% 手数${r.len.toFixed(0)}`);
console.log('評価数',res.length,'長く続く',good.length, '最長平均手数', Math.max(...res.map(r=>r.len)).toFixed(0));
