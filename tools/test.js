const createEngine = require('./engine.js');
for (const N of [2, 4, 6]) {
  const E = createEngine(N);
  // 列の長さはすべて 4N-1（一周して自分に戻る）
  const lens = new Set(E.lines.flat().map(s => s.length));
  console.log(`N=${N} マス数=${E.cells.length} 列長=${[...lens]} 頂点数=${E.vertexList.length} 頂点あたり=${new Set(E.vertexList.map(v => v.length))}`);
  const g0 = E.newGame();
  console.log('  開始時 黒の合法手:', E.legalMoves(g0).length, '白の合法手:', E.legalMoves(g0, 2).length);
  let stats = { b: 0, w: 0, d: 0, moves: 0, locks: 0, filled: 0 };
  const T = 2000;
  for (let t = 0; t < T; t++) {
    const g = E.newGame(); let n = 0;
    while (!g.over) { const m = E.legalMoves(g); const r = E.play(g, m[Math.floor(Math.random() * m.length)]); stats.locks += r.newLocks.length; n++; if (n > 1000) throw 'loop'; }
    const [b, w] = E.count(g); stats.moves += n; if (b > w) stats.b++; else if (w > b) stats.w++; else stats.d++;
    if (b + w === E.cells.length) stats.filled++;
  }
  console.log(`  ランダム${T}局: 黒勝${stats.b} 白勝${stats.w} 引分${stats.d} 平均手数${(stats.moves / T).toFixed(1)} 平均ロック回数${(stats.locks / T).toFixed(2)} 全マス埋まり${(stats.filled / T * 100).toFixed(0)}%`);
}
