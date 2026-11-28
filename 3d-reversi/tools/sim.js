// ルール案の比較シミュレーション
// opts.ko: 直前に返った石は、次の1手の間だけ壁（ロック石と同じ）
// opts.diag: 面の中だけ斜めあり
function make(N, opts = {}) {
  const cells = [], index = new Map(), key = p => p.join(',');
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
    const [b, c] = [0, 1, 2].filter(x => x !== a);
    for (let i = -(N - 1); i <= N - 1; i += 2) for (let j = -(N - 1); j <= N - 1; j += 2) {
      const p = [0, 0, 0]; p[a] = s * N; p[b] = i; p[c] = j; index.set(key(p), cells.length); cells.push({ p, a, s });
    }
  }
  function step(p, d) {
    const a = p.findIndex(v => Math.abs(v) === N), b = d.findIndex(v => v !== 0), q = p.slice(); q[b] += 2 * d[b]; let nd = d;
    if (Math.abs(q[b]) > N - 1) { const sa = Math.sign(p[a]); q[b] = Math.sign(q[b]) * N; q[a] = sa * (N - 1); nd = [0, 0, 0]; nd[a] = -sa; }
    return [q, nd];
  }
  const lines = cells.map((c, id) => {
    const res = [];
    for (let b = 0; b < 3; b++) if (b !== c.a) for (const sg of [1, -1]) {
      let d = [0, 0, 0]; d[b] = sg; let p = c.p; const seq = [];
      for (;;) { [p, d] = step(p, d); const k = index.get(key(p)); if (k === id) break; seq.push(k); }
      res.push(seq);
    }
    if (opts.diag) {
      const [b, cc] = [0, 1, 2].filter(x => x !== c.a);
      for (const sb of [1, -1]) for (const sc of [1, -1]) {
        const seq = []; const q = c.p.slice();
        for (;;) { q[b] += 2 * sb; q[cc] += 2 * sc; if (Math.abs(q[b]) > N - 1 || Math.abs(q[cc]) > N - 1) break; seq.push(index.get(key(q))); }
        res.push(seq);
      }
    }
    return res;
  });
  const vm = new Map();
  cells.forEach((c, id) => { if (c.p.every(v => Math.abs(v) >= N - 1)) { const k = key(c.p.map(Math.sign)); if (!vm.has(k)) vm.set(k, []); vm.get(k).push(id); } });
  const verts = [...vm.values()];
  const front = (x, y) => index.get(key([x, y, N]));
  function newGame(start) {
    const board = new Array(cells.length).fill(0);
    for (const [x, y, v] of start) board[front(x, y)] = v;
    return { board, locked: new Array(cells.length).fill(false), ko: new Set(), turn: 1, over: false, passes: 0 };
  }
  function flips(g, id, me) {
    if (g.board[id]) return [];
    const opp = 3 - me, out = [];
    for (const seq of lines[id]) {
      const tmp = [];
      for (const k of seq) {
        if (g.board[k] === opp && !g.locked[k] && !g.ko.has(k)) { tmp.push(k); continue; }
        if (g.board[k] === me && tmp.length) out.push(...tmp);
        break;
      }
    }
    return [...new Set(out)];
  }
  const legal = (g, me = g.turn) => { const m = []; for (let i = 0; i < cells.length; i++) if (flips(g, i, me).length) m.push(i); return m; };
  function play(g, id) {
    const f = flips(g, id, g.turn);
    g.board[id] = g.turn; f.forEach(k => g.board[k] = g.turn);
    for (const v of verts) { const c = g.board[v[0]]; if (c && v.every(k => g.board[k] === c)) v.forEach(k => g.locked[k] = true); }
    g.ko = opts.ko ? new Set(f) : new Set();
    g.turn = 3 - g.turn;
    if (!legal(g).length) { g.ko = new Set(); g.turn = 3 - g.turn; if (!legal(g).length) g.over = true; }
    return f;
  }
  return { N, cells, newGame, flips, legal, play, front };
}
module.exports = make;

if (require.main === module) {
  const policies = {
    ランダム: (E, g, ms) => ms[Math.floor(Math.random() * ms.length)],
    欲張り: (E, g, ms) => { let b = ms[0], bs = -1; for (const m of ms) { const s = E.flips(g, m, g.turn).length + Math.random() * .5; if (s > bs) { bs = s; b = m; } } return b; },
  };
  const START4 = [[-1, 1, 2], [1, 1, 1], [-1, -1, 1], [1, -1, 2]];
  for (const [name, opts] of [['今のルール', {}], ['斜めあり(面の中)', { diag: true }], ['返し返し禁止', { ko: true }]]) {
    for (const [pn, pol] of Object.entries(policies)) {
      const E = make(4, opts); let st = { moves: 0, flips: 0, reflip: 0, big: 0, b: 0, w: 0, len: 0, swing: 0 };
      const G = 600;
      for (let t = 0; t < G; t++) {
        const g = E.newGame(START4); let prev = new Set(), n = 0, lead = 0;
        while (!g.over && n < 400) {
          const ms = E.legal(g); const m = pol(E, g, ms); const f = E.play(g, m);
          st.moves++; st.flips += f.length; if (f.length >= 6) st.big++;
          if (f.some(k => prev.has(k))) st.reflip++;
          prev = new Set(f); n++;
          const d = Math.sign(g.board.filter(v => v === 1).length - g.board.filter(v => v === 2).length);
          if (d && lead && d !== lead) st.swing++; if (d) lead = d;
        }
        const nb = g.board.filter(v => v === 1).length, nw = g.board.filter(v => v === 2).length;
        if (nb > nw) st.b++; else if (nw > nb) st.w++; st.len += n;
      }
      console.log(`${name.padEnd(10, '　')} ${pn}: 1手平均${(st.flips / st.moves).toFixed(1)}枚返す / 6枚以上返す手${(st.big / st.moves * 100).toFixed(0)}% / 直前に返った石を返し返す手${(st.reflip / st.moves * 100).toFixed(0)}% / 1局の逆転回数${(st.swing / G).toFixed(1)} / 黒勝率${(st.b / G * 100).toFixed(0)}% / 手数${(st.len / G).toFixed(0)}`);
    }
  }
}
