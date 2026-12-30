// Every picture in Lantern Run, drawn as pieces of cut card and seen from above.
// makeArt(scale) returns a canvas for each name, 180 units square, with 0,0 in the middle.
window.makeArt = scale => {
  'use strict';
  const INK = '#2A1B4A', RED = '#EE2D55', YEL = '#FFC526', WHITE = '#FFFFFF', ORG = '#F56A2A', GRN = '#58B368', PINK = '#F59AB5', BLUE = '#38ADDA', PURP = '#7B52D9', TAU = Math.PI * 2;
  const SIZE = 180, out = {SIZE};
  let g, q;
  const dark = (c, k = .74) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const trace = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  const flat = (p, c) => { trace(p); g.fillStyle = c; g.fill(); };
  // One piece of card: a soft shadow, the cut edge (`t` thick), then the face
  const card = (p, c, t = 4) => { g.save(); g.shadowColor = 'rgba(8,6,30,.45)'; g.shadowBlur = 6 * q; g.shadowOffsetX = 2 * q; g.shadowOffsetY = 4 * q; g.translate(0, t); trace(p); g.fillStyle = dark(c); g.fill(); g.restore(); flat(p, c); };
  const blob = (x, y, rx, ry = rx, n = 24, o = .12) => Array.from({length: n}, (_, i) => [x + Math.cos(i * TAU / n + o) * rx, y + Math.sin(i * TAU / n + o) * ry]);
  const line = (p, c, w) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
  const star = (x, y, r, t = 0) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10 + t, k = i % 2 ? r * .45 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
  const spin = (n, f) => { for (let i = 0; i < n; i++) { g.save(); g.rotate(i * TAU / n); f(i); g.restore(); } };
  const eyes = (gap, y, r, mood) => { for (const d of [-1, 1]) {
    if (mood === 'happy') line([[d * gap - r, y + r * .4], [d * gap, y - r * .6], [d * gap + r, y + r * .4]], INK, r * .5);
    else if (mood === 'dizzy') { line([[d * gap - r * .7, y - r * .7], [d * gap + r * .7, y + r * .7]], INK, r * .45); line([[d * gap + r * .7, y - r * .7], [d * gap - r * .7, y + r * .7]], INK, r * .45); }
    else { flat(blob(d * gap, y, r), WHITE); flat(blob(d * (gap - r * .15), y + r * .2, r * .5), INK); if (mood === 'cross') line([[d * (gap + r * 1.15), y - r * 1.35], [d * (gap - r * .8), y - r * .7]], INK, r * .5); } } };
  function draw(name, fn, k = 1) { // k: extra sharpness for the ones shown very big
    const c = document.createElement('canvas'); q = scale * k; c.width = c.height = SIZE * q; g = c.getContext('2d'); g.setTransform(q, 0, 0, q, SIZE / 2 * q, SIZE / 2 * q); fn(); out[name] = c;
  }

  /* ---------- the five origami stars ---------- */
  const blades = (n, L, w, cols, tip) => spin(n, i => { card([[-w, -w * .6], [tip, -L], [w, -w * .8], [0, 3]], cols[i % cols.length], 3); flat([[tip, -L], [w, -w * .8], [1, -6]], 'rgba(20,10,60,.2)'); });
  const stars = {
    classic() { spin(4, i => { card([[-15, -15], [4, -64], [17, -14], [0, 2]], i % 2 ? YEL : BLUE, 3); flat([[4, -64], [17, -14], [2, -10]], i % 2 ? '#E0A512' : '#2388B3'); }); flat([[-15, -15], [15, -15], [15, 15], [-15, 15]], BLUE); flat([[-15, -15], [15, -15], [-15, 15]], YEL); },
    boomer() { blades(3, 66, 20, ['#F56A8E', '#7FE0C0', '#F9C1D0'], 10); card(blob(0, 0, 17, 17, 6), '#F56A8E', 3); flat(blob(0, 0, 8, 8, 6), WHITE); },
    pin() { blades(8, 64, 13, [PURP, YEL], 10); card(blob(0, 0, 19, 19, 8), WHITE, 3); flat(blob(0, 0, 11, 11, 8), PURP); },
    lucky() { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * TAU / 10, r = i % 2 ? 40 : 58; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
      const z = p.flatMap(([x, y], i) => { if (i % 2) return [[x, y]]; const a = Math.atan2(y, x); return [[Math.cos(a - .14) * 55, Math.sin(a - .14) * 55], [Math.cos(a + .14) * 55, Math.sin(a + .14) * 55]]; });
      card(z, GRN, 6); for (let i = 0; i < 5; i++) flat([[0, 0], p[i * 2 + 1], p[(i * 2 + 2) % 10]], i % 2 ? '#74C983' : '#8AD798'); },
    burst() { blades(6, 64, 17, [ORG, '#FFE0B0'], 4); card(blob(0, 0, 15, 15, 6), RED, 3); }
  };
  for (const k in stars) draw(k, stars[k]);
  draw('shard', () => { card([[0, -44], [16, 4], [0, 20], [-16, 4]], ORG, 3); flat([[0, -44], [16, 4], [0, 20]], '#FFB070'); });

  /* ---------- lanterns ---------- */
  const lantern = (c, rib, dot, trim) => () => { card(blob(0, 0, 58, 58, 12), c, 8); for (let i = 0; i < 6; i++) line([[0, 0], [Math.cos(i * TAU / 6) * 53, Math.sin(i * TAU / 6) * 53]], rib, 6); if (trim) { g.strokeStyle = trim; g.lineWidth = 7; trace(blob(0, 0, 40, 40, 12)); g.stroke(); } card(blob(0, 0, 16), dot, 3); };
  draw('off', lantern('#8178A8', '#665D8C', '#A9A1C9')); draw('on', lantern(YEL, ORG, WHITE));
  draw('goldOff', () => { lantern('#8F7440', '#6E5729', '#D9B45A', '#D9B45A')(); flat(star(0, 0, 15), '#6E5729'); }); draw('goldOn', () => { lantern('#FFE27A', '#F0A80E', WHITE, WHITE)(); flat(star(0, 0, 22), RED); });
  draw('glow', () => { const z = g.createRadialGradient(0, 0, 4, 0, 0, 88); z.addColorStop(0, 'rgba(255,216,110,.8)'); z.addColorStop(.45, 'rgba(255,205,90,.32)'); z.addColorStop(1, 'rgba(255,200,80,0)'); g.fillStyle = z; g.fillRect(-90, -90, 180, 180); });

  /* ---------- the cat, in pieces so it can run ---------- */
  const FUR = '#6B58A0', FUR2 = '#4F4080';
  draw('body', () => { card([[-24, -34], [24, -34], [34, 0], [30, 34], [0, 46], [-30, 34], [-34, 0]], FUR, 6); for (const y of [-6, 12, 28]) flat([[-19, y - 4], [19, y - 4], [0, y + 6]], FUR2); });
  const head = ouch => () => { for (const d of [-1, 1]) { card([[d * 10, -30], [d * 40, -62], [d * 46, -8]], FUR, 4); flat([[d * 20, -31], [d * 36, -48], [d * 39, -20]], PINK); }
    card(blob(0, 0, 46, 38), FUR, 6); for (const o of [-13, 0, 13]) flat([[o - 4, -35 + Math.abs(o) * .2], [o + 4, -35 + Math.abs(o) * .2], [o, -20]], FUR2);
    card([[-46, -4], [-30, -12], [30, -12], [46, -4], [43, 13], [28, 7], [-28, 7], [-43, 13]], RED, 3); if (ouch) for (const [x, y] of [[-20, -48], [22, -46]]) flat(star(x, y, 9), YEL); };
  draw('head', head()); draw('headOuch', head(true));
  draw('paw', () => { card(blob(0, 0, 17, 22), FUR, 4); flat(blob(0, -9, 11, 9), '#CFC4EC'); });
  draw('tail', () => card(blob(0, 0, 13), FUR2, 3));
  draw('ribbon', () => { card([[-8, -40], [8, -40], [14, 26], [0, 14], [-12, 32]], RED, 3); });

  /* ---------- toys that get in the way. None of them is alive: they're paper and clockwork ---------- */
  const spinner = (a, b) => () => spin(4, i => { card([[-24, -10], [20, -66], [26, -14], [0, 4]], i % 2 ? b : a, 4); flat([[20, -66], [26, -14], [2, -8]], 'rgba(20,10,60,.2)'); });
  draw('pinw', spinner(RED, BLUE)); draw('pinw2', spinner(GRN, YEL)); draw('pinwFace', () => { card(blob(0, 0, 25), WHITE, 4); eyes(9, -3, 6.5, 'cross'); line([[-6, 12], [6, 12]], INK, 3.5); });
  draw('plane', () => { for (const d of [-1, 1]) card([[0, 72], [d * 62, -44], [d * 9, -28]], WHITE, 5); flat([[0, 72], [-9, -28], [0, -48], [9, -28]], '#C3CDE4'); for (const d of [-1, 1]) flat([[d * 14, 22], [d * 48, -36], [d * 38, -36], [d * 10, 14]], RED); line([[0, 68], [0, -28]], '#A9B5D2', 3); });
  draw('kite', () => { card([[0, 66], [-50, -8], [0, -62], [50, -8]], '#F56A8E', 6); flat([[0, 66], [0, -62], [50, -8]], '#D1436A'); eyes(16, -8, 11, 'cross'); line([[-9, 18], [9, 18]], INK, 5); });
  draw('top', () => { card(blob(0, 0, 60, 60, 16), YEL, 8); flat(blob(0, 0, 47, 47, 16), RED); flat(blob(0, 0, 34, 34, 16), WHITE); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * TAU / 8); flat([[-5, -47], [5, -47], [3, -58], [-3, -58]], RED); g.restore(); } eyes(12, -5, 9, 'cross'); line([[-8, 15], [8, 15]], INK, 4.5); });
  draw('brolly', () => { const p = []; for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + TAU / 16, b = (i + .5) * TAU / 8 + TAU / 16; p.push([Math.cos(a) * 80, Math.sin(a) * 80], [Math.cos(b) * 68, Math.sin(b) * 68]); }
    card(p, '#35B5A0', 8); for (let i = 0; i < 8; i += 2) flat([[0, 0], p[i * 2], p[i * 2 + 1], p[(i * 2 + 2) % 16]], WHITE); for (let i = 0; i < 8; i++) line([[0, 0], p[i * 2]], '#1F8A78', 3); card(blob(0, 0, 12), YEL, 4); });
  draw('brollyShut', () => { card([[-17, -52], [17, -52], [6, 62], [-6, 62]], '#35B5A0', 6); flat([[-5, -52], [5, -52], [2, 60], [-2, 60]], WHITE); card(blob(0, -54, 20, 9), '#1F8A78', 3); eyes(8, -34, 6, 'cross'); });
  draw('chimney', () => { card([[-44, -40], [44, -40], [44, 40], [-44, 40]], '#C96A55', 12); flat([[-31, -27], [31, -27], [31, 27], [-31, 27]], '#2A1330'); for (const [x, y] of [[-20, -40], [14, -40], [-20, 27], [14, 27]]) flat([[x, y], [x + 5, y], [x + 5, y + 13], [x, y + 13]], '#A9503E'); flat([[-44, -2], [-31, -2], [-31, 3], [-44, 3]], '#A9503E'); flat([[31, -2], [44, -2], [44, 3], [31, 3]], '#A9503E'); });

  /* ---------- the giant pinwheel ---------- */
  draw('bossBlades', () => spin(6, i => { const c = [RED, BLUE, YEL][i % 3]; card([[-24, -14], [15, -76], [25, -16], [0, 4]], c, 3); flat([[15, -76], [25, -16], [2, -10]], 'rgba(20,10,60,.2)'); }), 2.4);
  for (const m of ['cross', 'dizzy', 'happy']) draw('boss_' + m, () => { card(blob(0, 0, 68, 68, 28), WHITE, 8); if (m === 'happy') for (const d of [-1, 1]) flat(blob(d * 42, 14, 11, 8), PINK); eyes(25, -10, 16, m);
    if (m === 'happy') flat([[-24, 18], [24, 18], [14, 38], [0, 43], [-14, 38]], INK); else if (m === 'dizzy') line([[-24, 32], [-12, 24], [0, 32], [12, 24], [24, 32]], INK, 6); else flat([[-22, 24], [0, 18], [22, 24], [14, 40], [-14, 40]], INK); }, 1.6);

  draw('heart', () => card([[0, 34], [-36, -2], [-36, -22], [-20, -34], [-6, -30], [0, -20], [6, -30], [20, -34], [36, -22], [36, -2]], RED, 7));
  draw('heartGone', () => card([[0, 34], [-36, -2], [-36, -22], [-20, -34], [-6, -30], [0, -20], [6, -30], [20, -34], [36, -22], [36, -2]], '#4A4380', 3));
  draw('hand', () => { g.translate(-8, -58); g.rotate(-.3); card([[-8, 0], [-6, -7], [4, -8], [9, -2], [11, 34], [36, 40], [46, 54], [42, 92], [4, 96], [-14, 70], [-26, 50], [-18, 44], [-6, 54]], '#FBD0A6', 4); card([[2, 92], [44, 88], [48, 112], [4, 118]], RED, 4); });
  return out;
};
