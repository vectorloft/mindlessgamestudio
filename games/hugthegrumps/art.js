// Every picture in Hug the Grumps, drawn as pieces of cut card. Each grump is about 90 units across and stands on y = 45.
// makeArt(scale) returns a canvas for each name, 180 units square, with 0,0 in the middle.
window.makeArt = scale => {
  'use strict';
  const INK = '#2A1B4A', RED = '#EE2D55', YEL = '#FFC526', WHITE = '#FFFFFF', PINK = '#FF7FA3', TAU = Math.PI * 2;
  const SIZE = 180, out = {};
  let g, seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, jit = n => (rnd() * 2 - 1) * n;
  const dark = (c, k = .74) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const trace = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // One piece of card: a soft shadow, the cut edge (`t` thick), then the face
  function card(p, col, t = 3, flat) {
    g.save();
    if (!flat) { g.shadowColor = 'rgba(11,31,46,.36)'; g.shadowBlur = 5 * scale; g.shadowOffsetX = 1.6 * scale; g.shadowOffsetY = 3.4 * scale; }
    g.translate(0, t); trace(p); g.fillStyle = dark(col); g.fill(); g.restore();
    trace(p); g.fillStyle = col; g.fill();
  }
  const flat = (p, col) => { trace(p); g.fillStyle = col; g.fill(); };
  const box = (x, y, w, h, j = 2) => [[x + jit(j), y + jit(j)], [x + w + jit(j), y + jit(j)], [x + w + jit(j), y + h + jit(j)], [x + jit(j), y + h + jit(j)]];
  const round = (x, y, rx, ry = rx, n = 18) => Array.from({length: n}, (_, i) => { const a = i / n * TAU + .1, k = 1 + jit(.02); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
  function draw(name, fn) {
    const c = document.createElement('canvas'); c.width = c.height = SIZE * scale; g = c.getContext('2d');
    g.setTransform(scale, 0, 0, scale, SIZE / 2 * scale, SIZE / 2 * scale); seed = 7 + name.length * 31; fn(); out[name] = c;
  }

  /* ---------- faces: every grump has three moods. 0 is grumpy, 1 is not so sure, 2 is hugged ---------- */
  const line = (pts, w = 4.5, col = INK) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  function eyes(x, y, gap, r, mood, lid) {
    for (const q of [-1, 1]) {
      const ex = x + q * gap;
      if (mood === 2) { line([[ex - r * .8, y + 3], [ex, y - r * .6], [ex + r * .8, y + 3]]); continue; }
      card(round(ex, y, r, r * 1.08, 14), WHITE, 0); flat(round(ex + r * .05, y + r * .15, r * .48, r * .52, 10), INK);
      if (mood === 0) { const a = r * (1 - .45 * (q < 0 ? .9 : 2)), b = r * (1 - .45 * (q < 0 ? 2 : .9)); card([[ex - r * 1.2, y - r * 1.3], [ex + r * 1.2, y - r * 1.3], [ex + r * 1.2, y - b], [ex - r * 1.2, y - a]], lid, 0); }
    }
  }
  function mouth(x, y, mood) {
    if (mood === 2) { flat([[x - 11, y - 3], [x + 11, y - 3], [x + 6, y + 7], [x - 6, y + 7]], INK); flat([[x - 5, y + 3], [x + 5, y + 3], [x + 4, y + 7], [x - 4, y + 7]], PINK); }
    else if (mood === 1) line([[x - 8, y + 1], [x - 3, y - 1], [x + 3, y + 2], [x + 8, y]], 4);
    else flat([[x - 11, y + 5], [x - 6, y - 2], [x + 6, y - 2], [x + 11, y + 5], [x + 5, y + 2], [x - 5, y + 2]], INK);
  }
  const cheeks = (x, y, gap) => { for (const q of [-1, 1]) flat(round(x + q * gap, y, 6, 4.5, 9), '#FF8FAE'); };
  const face = (x, y, gap, r, mood, lid) => { eyes(x, y, gap, r, mood, lid); mouth(x, y + r + 10, mood); if (mood === 2) cheeks(x, y + r + 3, gap + r + 3); };
  const heart = (x, y, s, col, t = 3) => card([[0, 20], [-20, 1], [-23, -10], [-16, -19], [-7, -19], [0, -11], [7, -19], [16, -19], [23, -10], [20, 1]].map(([a, b]) => [x + a * s, y + b * s]), col, t);

  /* ---------- the grumps ---------- */
  function grump(m, c) {
    for (const x of [-22, 8]) card(box(x, 32, 14, 14), dark(c, .6));
    for (const q of [-1, 1]) card([[q * 34, -20], [q * 40, -48], [q * 16, -36]], dark(c, .85));
    card([[-36, -16], [-24, -38], [0, -44], [24, -38], [36, -16], [42, 18], [34, 38], [-34, 38], [-42, 18]], c);
    g.globalAlpha = .35; flat(round(0, 24, 21, 12), WHITE); g.globalAlpha = 1; face(0, -14, 13, 10, m, dark(c, .85));
  }
  const cast = {
    hog(m, up) {
      const p = Array.from({length: 27}, (_, i) => { const a = 3.05 + i / 26 * 3.32, k = i % 2 ? (up ? 66 : 45) : 39; return [Math.cos(a) * k, 8 + Math.sin(a) * k]; });
      card([...p, [36, 34], [-36, 34]], up ? '#5A3824' : '#7A5238'); for (const x of [-22, 9]) card(box(x, 32, 13, 13), '#C98A56');
      card(round(0, 12, 33, 28), '#F0C795'); face(0, 2, 12, 9, m, '#C98A56'); flat(round(0, 11, 5, 4, 8), INK);
    },
    bunny(m) {
      for (const x of [-15, 15]) card(round(x, -58, 9, 26), '#F3E9FF'); for (const x of [-15, 15]) flat(round(x, -56, 4, 17), '#F8A9C0');
      for (const x of [-16, 16]) card(round(x, 40, 13, 8), '#D9C9EE'); card(round(0, 18, 28, 25), '#E6D8F7'); card(round(0, -18, 31, 26), '#F3E9FF'); face(0, -24, 12, 9, m, '#CDB9E8');
    },
    big(m) { // a big softie, with a patch of heart
      const c = '#8A6BE0'; for (const x of [-30, 12]) card(box(x, 30, 18, 16), dark(c, .6)); for (const q of [-1, 1]) { card(round(q * 48, 6, 11, 19), dark(c, .85)); card([[q * 36, -34], [q * 34, -62], [q * 14, -46]], dark(c, .85)); }
      card([[-40, -26], [-24, -46], [0, -52], [24, -46], [40, -26], [50, 14], [40, 40], [-40, 40], [-50, 14]], c); heart(0, 24, .62, '#F7A6C4', 2); face(0, -24, 15, 12, m, dark(c, .82));
    },
    cloud(m) {
      const c = ['#7C86A8', '#A9B4D0', '#FFFFFF'][m];
      if (m === 2) for (const [r, k] of [[74, RED], [63, YEL], [52, '#3FA9DC']]) flat([...Array.from({length: 17}, (_, i) => [Math.cos(Math.PI + i * Math.PI / 16) * r, 14 + Math.sin(Math.PI + i * Math.PI / 16) * r]), [0, 14]], k);
      card([[-58, 20], [-62, 2], [-50, -12], [-38, -14], [-30, -34], [-6, -42], [18, -36], [28, -20], [46, -20], [60, -4], [58, 18], [44, 28], [-44, 28]], c, 5); face(0, -8, 14, 10, m, dark(c, .82));
    },
    king(m) {
      const c = '#C93A55'; for (const x of [-32, 12]) card(box(x, 28, 20, 18), dark(c, .55)); for (const q of [-1, 1]) card(round(q * 50, 8, 11, 20), dark(c, .8));
      card([[-42, -24], [-26, -44], [0, -50], [26, -44], [42, -24], [52, 14], [42, 40], [-42, 40], [-52, 14]], c); g.globalAlpha = .28; flat(round(0, 26, 27, 13), WHITE); g.globalAlpha = 1;
      card([[-28, -42], [-34, -76], [-14, -60], [0, -82], [14, -60], [34, -76], [28, -42]], YEL, 4); heart(0, -52, .36, RED, 1); face(0, -20, 15, 12, m, dark(c, .78));
      if (m !== 2) card([[-20, -2], [0, -7], [20, -2], [26, 5], [8, 2], [0, 0], [-8, 2], [-26, 5]], '#5A1D2C', 1);
    }
  };
  const colours = ['#1F9BCB', '#F08A3C', '#6A4BD1', '#39A892', '#EDB021'];
  for (const m of [0, 1, 2]) {
    colours.forEach((c, i) => draw('grump' + i + m, () => grump(m, c)));
    for (const k in cast) draw(k + m, () => cast[k](m)); draw('hogUp' + m, () => cast.hog(m, true));
  }

  /* ---------- a pair of arms that wrap round whoever is tapped. `reach` moves them in the game ---------- */
  for (const q of [-1, 1]) draw(q < 0 ? 'armL' : 'armR', () => {
    const y = q < 0 ? 0 : 6; g.save(); g.shadowColor = 'rgba(11,31,46,.36)'; g.shadowBlur = 5 * scale; g.shadowOffsetY = 3.4 * scale; line([[q * 58, 24 + y / 2], [q * 45, 11 + y / 2], [q * 12, 22 + y]], 17, dark(RED)); g.restore();
    line([[q * 58, 20 + y / 2], [q * 45, 7 + y / 2], [q * 12, 18 + y]], 17, RED); card(round(q * 7, 19 + y, 11, 10, 9), '#FFF3DF', 2);
  });

  /* ---------- the garden and the odds and ends ---------- */
  ['#FF5C8A', YEL, '#FFFFFF', '#FF8A4C', '#B78CF2'].forEach((c, i) => draw('flower' + i, () => {
    card(box(-4, -8, 8, 54, 1), '#2E7D46', 2); card([[0, 30], [-26, 12], [-22, 32]], '#3E9A50', 2); card([[0, 36], [26, 18], [22, 38]], '#3E9A50', 2);
    for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + .2; card(round(Math.cos(a) * 18, -24 + Math.sin(a) * 18, 13, 13, 11), c, 3); } card(round(0, -24, 12, 12, 12), i === 1 ? '#F56A2A' : '#FFC526', 2);
  }));
  draw('flat', () => { card([[-4, 44], [2, 30], [22, 26], [24, 32], [6, 38], [4, 46]], '#5F7A3C', 1); for (const [x, y] of [[-24, 38], [-8, 44], [16, 42], [34, 34]]) card(round(x, y, 10, 5, 9), '#C9A2A8', 1); });
  draw('heart', () => heart(0, 0, 1.7, RED, 7)); draw('heartPink', () => heart(0, 0, 1.7, '#FF7FA3', 6)); draw('pip', () => heart(0, 0, 1.7, WHITE, 6));
  draw('spot', () => flat(round(0, 2, 37, 37, 16), '#B3274F')); // an empty place for an unhappy face
  draw('sad', () => {
    card(round(0, 0, 37, 37, 16), '#FFC526', 6); for (const q of [-1, 1]) { flat(round(q * 13, -7, 5.5, 7.5, 10), INK); line([[q * 21, -22], [q * 8, -17].map((v, i) => i ? v - 5 : v)], 5); }
    line([[-14, 20], [-7, 12], [7, 12], [14, 20]], 6); card([[19, 2], [25, 13], [19, 19], [13, 13]], '#4CC3E8', 1);
  });
  draw('bush', () => { card(round(0, 0, 66, 60, 11), '#3E9A50', 7); flat(round(-13, -14, 35, 30, 9), '#58B368'); });
  draw('hand', () => { g.translate(-8, -58); g.rotate(-.3); card([[-8, 0], [-6, -7], [4, -8], [9, -2], [11, 34], [36, 40], [46, 54], [42, 92], [4, 96], [-14, 70], [-26, 50], [-18, 44], [-6, 54]], '#FBD0A6', 4); card([[2, 92], [44, 88], [48, 112], [4, 118]], RED, 4); card(box(0, 84, 46, 12, 2), WHITE, 2); });
  out.colours = colours; out.SIZE = SIZE;
  return out;
};
