// 3Dリバーシ ルールエンジン（ブラウザとNode共通）
// 座標は2倍スケール：面の法線方向の座標が ±N、面内の座標は -(N-1)〜(N-1) の奇数刻み
function createEngine(N) {
  const cells = []; const index = new Map();
  const key = (p) => p.join(',');
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
    const [b, c] = [0, 1, 2].filter(x => x !== a);
    for (let i = -(N - 1); i <= N - 1; i += 2) for (let j = -(N - 1); j <= N - 1; j += 2) {
      const p = [0, 0, 0]; p[a] = s * N; p[b] = i; p[c] = j;
      index.set(key(p), cells.length);
      cells.push({ p, a, s });
    }
  }
  // 1マス進む（面の外に出たら隣の面へ回り込む）
  function step(p, d) {
    const a = p.findIndex(v => Math.abs(v) === N);
    const b = d.findIndex(v => v !== 0);
    const q = p.slice(); q[b] += 2 * d[b];
    let nd = d;
    if (Math.abs(q[b]) > N - 1) {
      const sa = Math.sign(p[a]);
      q[b] = Math.sign(q[b]) * N; q[a] = sa * (N - 1);
      nd = [0, 0, 0]; nd[a] = -sa;
    }
    return [q, nd];
  }
  // 各マスの4方向の列（自分を除き、一周して戻る直前まで）
  const lines = cells.map(c => {
    const res = [];
    for (let b = 0; b < 3; b++) if (b !== c.a) for (const sg of [1, -1]) {
      let d = [0, 0, 0]; d[b] = sg; let p = c.p; const seq = [];
      for (;;) { [p, d] = step(p, d); const id = index.get(key(p)); if (id === undefined) throw 'bad'; if (id === cells.indexOf(c)) break; seq.push(id); }
      res.push(seq);
    }
    return res;
  });
  // 頂点：面の角マス3つ
  const vertices = new Map();
  cells.forEach((c, id) => {
    if (c.p.every(v => Math.abs(v) >= N - 1)) {
      const k = key(c.p.map(Math.sign));
      if (!vertices.has(k)) vertices.set(k, []);
      vertices.get(k).push(id);
    }
  });
  const vertexList = [...vertices.values()];

  function newGame() {
    const board = new Array(cells.length).fill(0); // 0空 1黒 2白
    const locked = new Array(cells.length).fill(false);
    // 正面(+z面)スタート
    if (N % 2 === 0) {
      const h = 1;
      const put = (x, y, v) => { board[index.get(key([x, y, N]))] = v; };
      put(-h, h, 2); put(h, h, 1); put(-h, -h, 1); put(h, -h, 2);
    } else {
      throw '奇数面の開始配置は未決定';
    }
    return { board, locked, turn: 1, passes: 0, over: false };
  }
  function flipsFor(g, id, me) {
    if (g.board[id] !== 0) return [];
    const opp = 3 - me; const out = [];
    for (const seq of lines[id]) {
      const tmp = [];
      for (const k of seq) {
        if (g.board[k] === opp && !g.locked[k]) { tmp.push(k); continue; }
        if (g.board[k] === me && tmp.length) out.push(...tmp);
        break;
      }
    }
    return [...new Set(out)];
  }
  function legalMoves(g, me = g.turn) {
    const m = [];
    for (let i = 0; i < cells.length; i++) { const f = flipsFor(g, i, me); if (f.length) m.push(i); }
    return m;
  }
  function updateLocks(g) {
    const newly = [];
    for (const v of vertexList) {
      const c = g.board[v[0]];
      if (c && v.every(k => g.board[k] === c) && !v.every(k => g.locked[k])) { v.forEach(k => g.locked[k] = true); newly.push(v); }
    }
    return newly;
  }
  function play(g, id) {
    const f = flipsFor(g, id, g.turn);
    if (!f.length) return null;
    g.board[id] = g.turn; f.forEach(k => g.board[k] = g.turn);
    const newLocks = updateLocks(g);
    g.turn = 3 - g.turn; g.passes = 0;
    // パス処理
    if (!legalMoves(g).length) {
      g.turn = 3 - g.turn; g.passes = 1;
      if (!legalMoves(g).length) g.over = true;
    }
    return { flips: f, newLocks };
  }
  const count = (g) => [1, 2].map(c => g.board.filter(v => v === c).length);
  return { N, cells, lines, vertexList, newGame, flipsFor, legalMoves, play, count };
}
if (typeof module !== 'undefined') module.exports = createEngine;
