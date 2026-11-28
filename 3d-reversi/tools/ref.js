// 普通の8×8リバーシ（参考）
const D=[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
function flips(b,x,y,me){ if(b[y*8+x])return[]; const out=[]; for(const[dx,dy]of D){const t=[];let i=x+dx,j=y+dy;while(i>=0&&i<8&&j>=0&&j<8&&b[j*8+i]===3-me){t.push(j*8+i);i+=dx;j+=dy;} if(t.length&&i>=0&&i<8&&j>=0&&j<8&&b[j*8+i]===me)out.push(...t);} return out;}
let st={m:0,f:0,r:0,big:0,b:0}; const G=600;
for(let g=0;g<G;g++){const b=new Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;let turn=1,prev=new Set(),pass=0;
 while(pass<2){let best=null,bs=-1;for(let k=0;k<64;k++){const f=flips(b,k%8,k/8|0,turn);if(f.length){const s=f.length+Math.random()*.5;if(s>bs){bs=s;best=[k,f];}}}
  if(!best){pass++;turn=3-turn;continue;} pass=0;const[k,f]=best;b[k]=turn;f.forEach(i=>b[i]=turn);st.m++;st.f+=f.length;if(f.length>=6)st.big++;if(f.some(i=>prev.has(i)))st.r++;prev=new Set(f);turn=3-turn;}
 }
console.log(`普通の8×8 欲張り: 1手平均${(st.f/st.m).toFixed(1)}枚 / 6枚以上${(st.big/st.m*100).toFixed(0)}% / 返し返し${(st.r/st.m*100).toFixed(0)}%`);
