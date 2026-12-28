// Every picture in Hug the Grumps, drawn as pieces of cut card. Each grump is about 90 units across and stands on y = 45.
// makeArt(scale) returns a canvas for each name, 180 units square, with 0,0 in the middle.
// `only` can list the few names that are wanted.
window.makeArt = (scale, only) => {
  'use strict';
  const INK = '#2A1B4A', RED = '#EE2D55', YEL = '#FFC526', ORG = '#F56A2A', WHITE = '#FFFFFF', PINK = '#FF7FA3', TAU = Math.PI * 2;
  const SIZE = 180, out = {};
  let g, seed = 7, bare = false;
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
    if (only && !only.includes(name)) return;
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
  const face = (x, y, gap, r, mood, lid) => { if (bare) return; eyes(x, y, gap, r, mood, lid); mouth(x, y + r + 10, mood); if (mood === 2) cheeks(x, y + r + 3, gap + r + 3); };
  const heart = (x, y, s, col, t = 3) => card([[0, 20], [-20, 1], [-23, -10], [-16, -19], [-7, -19], [0, -11], [7, -19], [16, -19], [23, -10], [20, 1]].map(([a, b]) => [x + a * s, y + b * s]), col, t);

  const star = (x, y, r) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10, k = i % 2 ? r * .45 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });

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
    gummy(m) { // a jelly bear, a bit see-through
      const c = '#E8478B'; for (const x of [-19, 19]) card(round(x, 38, 13, 9), dark(c, .8)); for (const x of [-21, 21]) card(round(x, -40, 11, 11, 12), dark(c, .86));
      card([[-33, -20], [-20, -40], [0, -45], [20, -40], [33, -20], [37, 16], [29, 40], [-29, 40], [-37, 16]], c); for (const x of [-33, 33]) card(round(x, 9, 9, 13, 12), dark(c, .9), 2);
      g.globalAlpha = .4; flat(round(0, 23, 19, 13), '#FFD0E4'); flat([[-25, -26], [-17, -35], [-11, -36], [-20, -22]], WHITE); g.globalAlpha = 1; face(0, -13, 12, 9, m, dark(c, .84));
    },
    pup(m) { // twisted out of balloons
      const c = '#16A8A0', shine = (x, y, a, b) => { g.globalAlpha = .5; flat(round(x, y, a, b, 9), WHITE); g.globalAlpha = 1; };
      card(round(39, 6, 8, 15, 12), dark(c, .9)); for (const x of [-19, 19]) { card(round(x, 34, 12, 14, 13), c); shine(x - 4, 29, 3, 5); } card(round(0, 15, 31, 20), c);
      for (const q of [-1, 1]) { card(round(q * 27, -44, 11, 21, 14), dark(c, .92)); shine(q * 27 - 4, -52, 3, 6); } card(round(0, -20, 32, 27), c); shine(-17, -36, 6, 4); face(0, -23, 12, 9, m, dark(c, .82)); flat(round(0, -13, 5, 4, 8), INK);
    },
    cat(m) { // a copycat, with mismatched patches
      card([[34, 34], [52, 22], [55, 0], [47, -9], [41, -2], [43, 14], [28, 24]], '#E08A3C'); for (const x of [-18, 18]) card(round(x, 39, 13, 8), '#E9D9BE'); card(round(0, 17, 29, 25), '#FFF3DF'); flat(round(13, 20, 11, 13, 9), '#F5A55A');
      card([[-32, -22], [-31, -58], [-9, -42]], '#F5A55A'); card([[32, -22], [31, -58], [9, -42]], '#6B5A78'); card(round(0, -18, 34, 26), '#FFF3DF'); flat([[-32, -22], [-22, -38], [-4, -43], [-3, -28], [-18, -14], [-32, -11]], '#F5A55A'); flat([[32, -22], [22, -38], [10, -42], [9, -30], [20, -16], [32, -12]], '#6B5A78');
      face(0, -22, 13, 9, m, '#D9BE97'); flat([[-5, -11], [5, -11], [0, -5]], '#E8708F'); for (const q of [-1, 1]) for (const y of [-7, -2]) line([[q * 20, y], [q * 38, y + (y + 4) * 1.1]], 2.4);
    },
    fly(m) { // a firefly, whose tail lights up
      g.globalAlpha = .35; flat(round(0, 30, 33, 27, 14), '#FFF08A'); g.globalAlpha = 1; for (const q of [-1, 1]) { g.globalAlpha = .85; card([[q * 14, -2], [q * 40, -26], [q * 56, -18], [q * 50, 2], [q * 24, 12]], '#CFEAF7', 2); g.globalAlpha = 1; }
      card(round(0, 28, 21, 20, 14), '#FFE14D', 4); line([[-18, 23], [18, 23]], 4, '#E9B021'); card(round(0, 8, 22, 16, 13), '#5B4A8A', 3); for (const q of [-1, 1]) { line([[q * 9, -40], [q * 20, -58]], 4); card(round(q * 21, -60, 5, 5, 8), '#FFE14D', 1); }
      card(round(0, -19, 29, 24), '#7360A8'); face(0, -21, 12, 9, m, '#57478A');
    },
    squirrel(m) { // a flying squirrel, with its arms held wide
      card([[20, 34], [40, 34], [56, 14], [58, -14], [46, -26], [34, -16], [38, 0], [28, 16]], '#8E5A34'); for (const q of [-1, 1]) card([[q * 12, -4], [q * 48, -8], [q * 54, 2], [q * 40, 28], [q * 16, 40]], '#D9A877', 3);
      for (const x of [-15, 15]) card(round(x, 41, 11, 7), '#8E5A34'); card(round(0, 18, 25, 25), '#B9774A'); flat(round(0, 22, 15, 17), '#F3DDBD');
      for (const q of [-1, 1]) card([[q * 12, -38], [q * 27, -62], [q * 31, -30]], '#8E5A34'); card(round(0, -20, 31, 25), '#B9774A'); flat(round(0, -8, 16, 10, 12), '#F3DDBD'); face(0, -22, 12, 9, m, '#96603A'); flat(round(0, -12, 4.5, 3.6, 8), INK);
    },
    dragon(m) { // a baby dragon, with small wings and a big head
      for (const q of [-1, 1]) card([[q * 16, 6], [q * 40, -22], [q * 60, -16], [q * 54, -2], [q * 58, 12], [q * 44, 12], [q * 38, 24]], '#F5923E', 3);
      card([[14, 30], [40, 34], [54, 22], [62, 26], [50, 42], [20, 44]], '#3E9A6B', 3); for (const x of [-14, 14]) card(round(x, 41, 11, 7), '#2F7F56'); card(round(0, 20, 24, 24), '#4DB37F'); flat(round(0, 25, 14, 15), '#FBE6A8');
      for (const q of [-1, 1]) card([[q * 12, -38], [q * 20, -60], [q * 27, -34]], '#FBE6A8', 2); card([[-7, -40], [0, -58], [7, -40]], '#F5923E', 2); card(round(0, -18, 32, 26), '#4DB37F'); flat(round(0, -5, 18, 10, 12), '#7FD1A6'); face(0, -22, 13, 9, m, '#358C62'); for (const x of [-5, 5]) flat(round(x, -10, 2, 2, 6), '#1F5A3C');
    },
    king(m) {
      const c = '#C93A55'; for (const x of [-32, 12]) card(box(x, 28, 20, 18), dark(c, .55)); for (const q of [-1, 1]) card(round(q * 50, 8, 11, 20), dark(c, .8));
      card([[-42, -24], [-26, -44], [0, -50], [26, -44], [42, -24], [52, 14], [42, 40], [-42, 40], [-52, 14]], c); g.globalAlpha = .28; flat(round(0, 26, 27, 13), WHITE); g.globalAlpha = 1;
      card([[-28, -42], [-34, -76], [-14, -60], [0, -82], [14, -60], [34, -76], [28, -42]], YEL, 4); heart(0, -52, .36, RED, 1); face(0, -20, 15, 12, m, dark(c, .78));
      if (m !== 2 && !bare) card([[-20, -2], [0, -7], [20, -2], [26, 5], [8, 2], [0, 0], [-8, 2], [-26, 5]], '#5A1D2C', 1);
    }
  };
  // The same grumps with no face, named with _ at the end, for when `out.face` draws a moving one on top
  const blank = (name, fn) => { if (only) draw(name + '_', () => { bare = true; fn(); bare = false; }); };
  const colours = ['#1F9BCB', '#F08A3C', '#6A4BD1', '#39A892', '#EDB021'];
  for (const m of [0, 1, 2]) {
    colours.forEach((c, i) => { draw('grump' + i + m, () => grump(m, c)); blank('grump' + i + m, () => grump(m, c)); });
    for (const k in cast) { draw(k + m, () => cast[k](m)); blank(k + m, () => cast[k](m)); } draw('hogUp' + m, () => cast.hog(m, true));
  }

  // two very rare ones
  for (const m of [0, 1, 2]) {
    const gold = () => { grump(m, '#FFCB2E'); for (const [x, y, r] of [[-28, 24, 6], [29, 20, 7], [-24, -30, 5], [27, -27, 5]]) flat(star(x, y, r), WHITE); };
    const rainbow = () => {
      grump(m, '#EE4B5F'); g.save(); trace([[-36, -16], [-24, -38], [0, -44], [24, -38], [36, -16], [42, 18], [34, 38], [-34, 38], [-42, 18]]); g.clip();
      ['#EE4B5F', '#F5923E', '#FFD04A', '#4FB56B', '#36A3D9', '#7C5BD6'].forEach((c, i) => flat([[-50, -46 + i * 14.5], [50, -49 + i * 14.5], [50, -33 + i * 14.5], [-50, -30 + i * 14.5]], c)); g.restore(); face(0, -14, 13, 10, m, '#D97A2E');
    };
    draw('gold' + m, gold); blank('gold' + m, gold); draw('rainbow' + m, rainbow); blank('rainbow' + m, rainbow);
  }

  /* ---------- hats. Each is drawn where it sits on a grump, whose head stops at y = -44 and whose eyes are at y = -14 ---------- */
  const band = (x, y, w, h, c) => card(box(x, y, w, h, 1), c, 2);
  const hats = {
    party() { card([[-17, -38], [17, -40], [4, -80]], '#3FA9DC', 3); flat([[-12, -51], [13, -53], [9, -61], [-8, -59]], WHITE); card(round(4, -81, 7, 7, 9), RED, 2); },
    shades() { flat([[-30, -23], [30, -23], [28, -12], [22, -4], [7, -4], [2, -15], [-2, -15], [-7, -4], [-22, -4], [-28, -12]], INK); for (const x of [-20, 9]) flat([[x, -20], [x + 6, -20], [x + 1, -10], [x - 3, -10]], '#6B5C93'); },
    nightcap() { card([[-27, -36], [27, -36], [18, -66], [44, -46], [40, -38], [6, -80], [-18, -64]], '#4E6FD0', 3); band(-30, -43, 60, 12, WHITE); card(round(43, -40, 8, 8, 9), WHITE, 2); },
    hero() { flat([[-29, -25], [29, -25], [27, -8], [14, -3], [0, -10], [-14, -3], [-27, -8]], RED); for (const q of [-1, 1]) line([[q * 13 - 8, -11], [q * 13, -20], [q * 13 + 8, -11]], 4.5, WHITE); },
    chef() { card([[-22, -38], [-24, -56], [-36, -64], [-26, -80], [-8, -78], [2, -88], [18, -79], [32, -76], [36, -62], [24, -55], [22, -38]], WHITE, 3); band(-24, -48, 48, 13, '#E9E3F5'); },
    pirate() { card([[-44, -38], [-34, -56], [-14, -58], [0, -74], [14, -58], [34, -56], [44, -38], [0, -46]], INK, 3); heart(0, -56, .3, WHITE, 1); line([[-30, -34], [30, -14]], 3); flat(round(13, -15, 12, 11, 12), INK); },
    wizard() { card([[-24, -42], [24, -44], [10, -72], [18, -92], [-4, -80]], '#5B3FC3', 3); card([[-42, -40], [42, -44], [38, -34], [-38, -31]], '#4A32A6', 2); flat(star(2, -60, 9), YEL); },
    cowboy() { card([[-24, -42], [-22, -68], [-8, -74], [0, -69], [8, -74], [22, -68], [24, -42]], '#A9683A', 3); band(-24, -53, 48, 8, '#6B3D1E'); card([[-50, -52], [-34, -42], [34, -42], [50, -52], [40, -32], [-40, -32]], '#A9683A', 3); },
    snorkel() { line([[34, 6], [44, -4], [44, -62]], 8, ORG); line([[44, -62], [44, -54]], 9, WHITE); g.globalAlpha = .42; flat(box(-31, -28, 62, 27, 1), '#7FD6F2'); g.globalAlpha = 1; g.beginPath(); g.rect(-31, -28, 62, 27); g.lineWidth = 6; g.strokeStyle = '#1F6FA8'; g.stroke(); },
    daisy() { for (const [x, y, c] of [[-30, -34, '#FF8FAE'], [-11, -44, WHITE], [11, -45, '#B78CF2'], [30, -35, WHITE]]) { for (let k = 0; k < 5; k++) flat(round(x + Math.cos(k * TAU / 5) * 8, y + Math.sin(k * TAU / 5) * 8, 6, 6, 9), c); flat(round(x, y, 5, 5, 9), YEL); } },
    space() { g.globalAlpha = .3; flat(round(0, -12, 46, 43, 22), '#BFEAFF'); g.globalAlpha = 1; g.beginPath(); g.arc(0, -12, 46, 0, TAU); g.lineWidth = 6; g.strokeStyle = '#E9E3F5'; g.stroke(); g.globalAlpha = .8; line([[-32, -28], [-22, -40]], 6, WHITE); g.globalAlpha = 1; line([[0, -58], [0, -72]], 4); card(round(0, -76, 6, 6, 9), RED, 2); },
    bee() { for (const q of [-1, 1]) { line([[q * 9, -42], [q * 15, -62]], 4); card(round(q * 16, -67, 7, 7, 9), INK, 1); } for (const y of [20, 31]) line([[-34, y], [34, y]], 6); },
    star() { band(-34, -41, 68, 9, '#D98A12'); card(star(0, -46, 21), YEL, 3); },
    rainbow() { [[RED, 40], [YEL, 32], ['#3FA9DC', 24]].forEach(([c, r]) => line(Array.from({length: 11}, (_, i) => [Math.cos(Math.PI + i * Math.PI / 10) * r, -36 + Math.sin(Math.PI + i * Math.PI / 10) * r]), 8, c)); for (const q of [-1, 1]) card(round(q * 33, -35, 14, 9, 11), WHITE, 2); }
  };
  Object.assign(hats, { // from the Sweet Shop
    cone() { card([[-22, -47], [22, -48], [3, -90], [-3, -90]], '#E5A85C', 3); for (const [a, b] of [[[-14, -56], [6, -78]], [[14, -57], [-6, -78]], [[-19, -50], [9, -70]]]) line([a, b], 2.4, '#B87A35'); card([[-28, -44], [-22, -54], [-8, -50], [4, -56], [18, -51], [28, -44], [22, -32], [14, -40], [5, -28], [-5, -39], [-15, -31]], '#FFD3E2', 2); },
    donut() { g.beginPath(); g.ellipse(0, -47, 26, 11, 0, 0, TAU); g.lineWidth = 17; g.strokeStyle = '#B4702F'; g.stroke(); g.beginPath(); g.ellipse(0, -50, 26, 11, 0, 0, TAU); g.lineWidth = 14; g.strokeStyle = '#FF7FA3'; g.stroke(); for (const [x, y, c] of [[-24, -53, YEL], [-10, -61, WHITE], [9, -60, '#3FA9DC'], [25, -52, WHITE], [15, -40, YEL], [-13, -40, '#3FA9DC']]) line([[x - 2, y], [x + 2, y + 2]], 3.6, c); },
    cherry() { card(round(0, -44, 29, 10, 13), WHITE, 3); card(round(0, -53, 19, 9, 12), WHITE, 2); line([[0, -72], [5, -84], [15, -90]], 3.5, '#2E7D46'); card(round(0, -67, 11, 11, 13), RED, 3); flat(round(-4, -71, 3, 3, 8), '#FFB3C4'); },
    candy() { for (const q of [-1, 1]) card([[q * 13, -54], [q * 38, -70], [q * 33, -54], [q * 38, -38]], '#FFC526', 2); card(round(0, -54, 17, 16, 14), RED, 3); for (const x of [-7, 5]) flat([[x - 3, -68], [x + 3, -69], [x + 6, -41], [x, -40]], WHITE); },
    bubble() { flat(round(0, 11, 19, 18, 18), '#FF8FBF'); flat(round(-7, 4, 4.5, 6, 9), '#FFD6E8'); },
    mint() { card(round(0, -58, 23, 23, 20), WHITE, 4); for (let i = 0; i < 6; i++) { const a = i * TAU / 6, p = (t, r) => [Math.cos(t) * r, -58 + Math.sin(t) * r]; flat([[0, -58], p(a, 12), p(a + .28, 22), p(a + .75, 22), p(a + .52, 12)], '#2E9E57'); } },
    cake() { card([[-26, -58], [26, -58], [21, -36], [-21, -36]], '#3FA9DC', 3); for (const x of [-13, 0, 13]) line([[x, -55], [x * .84, -39]], 2.6, '#2C87B5'); card(round(0, -61, 31, 11, 12), '#F7A6C4', 3); card(round(0, -72, 21, 10, 11), '#F9BDD3', 2); card(star(0, -87, 11), YEL, 2); }
  });
  Object.assign(hats, { // from Balloon Sky
    pilot() { card([[-36, -22], [-33, -42], [-18, -53], [0, -56], [18, -53], [33, -42], [36, -22], [27, -27], [22, -35], [-22, -35], [-27, -27]], '#8A5A3C', 3); line([[-31, -43], [31, -43]], 5, '#5A3824'); for (const q of [-1, 1]) { card(round(q * 13, -44, 12, 10, 14), '#FFC526', 2); flat(round(q * 13, -44, 8, 7, 12), '#8FD3F0'); flat(round(q * 13 - 3, -47, 2.4, 2, 7), WHITE); } },
    kite() { line([[0, -44], [4, -54]], 3); line([[14, -62], [30, -50], [28, -38], [42, -28]], 3, '#3FA9DC'); for (const [x, y] of [[30, -50], [35, -33]]) card([[x - 7, y - 5], [x, y], [x + 7, y - 5], [x + 7, y + 5], [x, y], [x - 7, y + 5]], YEL, 1); card([[2, -90], [24, -72], [6, -50], [-18, -72]], '#EE2D55', 3); flat([[2, -90], [24, -72], [3, -72]], '#FF7FA3'); flat([[3, -72], [6, -50], [-18, -72]], '#C2264A'); },
    beanie() { card([[-27, -35], [-24, -50], [-11, -59], [0, -61], [11, -59], [24, -50], [27, -35]], '#4FB56B', 3); flat([[-9, -36], [-7, -58], [0, -61], [7, -58], [9, -36]], YEL); line([[0, -61], [0, -71]], 4); card(round(-16, -73, 16, 5, 12), RED, 2); card(round(16, -73, 16, 5, 12), RED, 2); flat(round(0, -73, 4, 4, 8), INK); },
    brolly() { line([[0, -44], [0, -66]], 4, '#8A5A3C'); card([[-48, -58], [-38, -76], [-20, -87], [0, -91], [20, -87], [38, -76], [48, -58], [32, -62], [16, -57], [0, -62], [-16, -57], [-32, -62]], '#7C5BD6', 3); flat([[-16, -57], [-9, -84], [0, -91], [9, -84], [16, -57], [0, -62]], '#A78BF0'); },
    halo() { g.beginPath(); g.ellipse(0, -62, 23, 7, 0, 0, TAU); g.lineWidth = 8; g.strokeStyle = '#D98A12'; g.stroke(); g.beginPath(); g.ellipse(0, -64, 23, 7, 0, 0, TAU); g.lineWidth = 6; g.strokeStyle = YEL; g.stroke(); },
    moonhat() { band(-33, -44, 66, 9, '#2C3270'); card([[4, -84], [-9, -80], [-17, -68], [-15, -54], [-4, -45], [9, -45], [1, -53], [-3, -64], [-1, -75]], '#FFE07A', 3); for (const [x, y, q] of [[17, -66, 7], [-25, -58, 5], [25, -51, 5]]) flat(star(x, y, q), WHITE); },
    sunny() { for (const q of [-1, 1]) flat(round(q * 30, 3, 6, 4, 8), '#FF9B4A'); }
  });
  Object.assign(hats, { // from the Funfair
    popcorn() { for (const [x, y, q] of [[-15, -70, 11], [0, -76, 13], [15, -70, 11], [-6, -84, 9], [9, -86, 8]]) { card(round(x, y, q, q * .9, 8), '#FFF6D6', 2); flat(round(x + 2, y + 2, 3, 3, 6), YEL); } card([[-21, -66], [21, -66], [16, -36], [-16, -36]], WHITE, 3); for (const x of [-15, -2, 11]) flat([[x, -66], [x + 6, -66], [x + 5, -36], [x + 1, -36]], RED); },
    jester() { for (const [q, c] of [[-1, '#7C5BD6'], [1, '#F5923E']]) { card([[0, -36], [q * 30, -35], [q * 24, -58], [q * 48, -52], [q * 26, -80], [0, -58]], c, 3); card(round(q * 49, -49, 7, 7, 9), YEL, 2); } band(-30, -41, 60, 10, YEL); },
    ringer() { band(-38, -45, 76, 9, '#B3274F'); card([[-24, -44], [-28, -86], [28, -88], [24, -44]], '#B3274F', 3); flat([[-25, -53], [25, -53], [24, -44], [-24, -44]], YEL); },
    floss() { for (const [x, y, a, b, c] of [[-20, -50, 20, 16, '#F7A6C4'], [20, -50, 20, 16, '#F7A6C4'], [0, -56, 24, 20, '#F9BDD3'], [-10, -74, 17, 14, '#F7A6C4'], [10, -76, 16, 14, '#F9BDD3'], [1, -91, 11, 10, '#F9BDD3']]) card(round(x, y, a, b, 11), c, 2); },
    ducky() { card([[-26, -58], [-18, -66], [-4, -62], [20, -62], [32, -72], [28, -50], [16, -40], [-14, -40]], YEL, 3); card(round(-13, -73, 14, 13, 12), YEL, 2); card([[-24, -76], [-38, -71], [-24, -67]], '#F5782E', 2); flat(round(-16, -76, 2.6, 3.4, 8), INK); flat(round(10, -53, 9, 5, 8), '#E0A010'); },
    fish() { card(round(0, -64, 27, 24, 14), '#BFE6F5', 3); flat([[-24, -66], [24, -66], [22, -52], [10, -43], [-10, -43], [-22, -52]], '#6CC4E6'); flat([[-12, -56], [-1, -62], [10, -56], [17, -62], [17, -49], [10, -54], [-1, -49]], '#F5782E'); flat(round(-5, -57, 1.8, 2.2, 6), INK); band(-15, -89, 30, 6, '#E4F5FB'); },
    wheel() { for (const q of [-1, 1]) flat(round(q * 30, 3, 6, 4, 8), '#FF9B4A'); }
  });
  Object.assign(hats, { // from the Campfire
    scout() { card([[-46, -42], [-20, -50], [20, -50], [46, -42], [22, -36], [-22, -36]], '#B07F48', 3); card([[-22, -47], [-17, -74], [-5, -67], [0, -76], [5, -67], [17, -74], [22, -47]], '#C59255', 3); flat([[-22, -53], [22, -53], [22, -46], [-22, -46]], RED); flat(star(0, -57, 7), YEL); },
    marsh() { g.translate(0, -8); g.scale(.8, .8); line([[0, -38], [0, -94]], 4, '#8A5A3C'); card(box(-15, -90, 30, 21, 1), WHITE, 3); card(box(-16, -65, 32, 22, 1), '#FFF3DF', 3); flat([[-16, -48], [16, -48], [16, -43], [-16, -43]], '#D9A05B'); },
    lantern() { line([[-10, -78], [0, -90], [10, -78]], 4); card(box(-15, -80, 30, 7, 1), INK, 2); card(box(-13, -73, 26, 27, 1), '#FFE58A', 2); flat([[0, -69], [7, -57], [3, -49], [-3, -49], [-7, -57]], '#F5782E'); card(box(-17, -47, 34, 7, 1), INK, 2); },
    owl() { for (const q of [-1, 1]) card([[q * 6, -82], [q * 20, -93], [q * 21, -74]], '#8A6344', 2); card(round(0, -62, 22, 23, 13), '#A67C56', 3); flat(round(0, -53, 13, 12, 10), '#E9D3AF'); for (const q of [-1, 1]) { flat(round(q * 9, -70, 9, 9, 12), WHITE); flat(round(q * 8, -70, 4, 4, 9), INK); } flat([[-4, -65], [4, -65], [0, -57]], '#F5923E'); },
    tent() { card([[-38, -38], [0, -84], [38, -38]], '#F5782E', 4); flat([[-14, -38], [0, -68], [14, -38]], INK); line([[-5, -90], [0, -84], [5, -90]], 3); flat([[-38, -38], [0, -84], [-20, -38]], '#D9601C'); },
    ghost() { card([[-38, 14], [-37, -26], [-24, -50], [0, -58], [24, -50], [37, -26], [38, 14], [26, 6], [13, 15], [0, 6], [-13, 15], [-26, 6]], '#F4F1FF', 3); for (const q of [-1, 1]) flat(round(q * 13, -14, 9, 11, 12), INK); for (const q of [-1, 1]) flat(round(q * 13 + 3, -18, 3, 3, 8), WHITE); flat(round(0, -1, 5, 4, 8), INK); },
    ember() { card([[-24, -38], [-30, -58], [-17, -54], [-15, -76], [-3, -64], [3, -94], [15, -66], [24, -74], [28, -52], [24, -38]], '#F5782E', 3); flat([[-14, -39], [-16, -52], [-5, -50], [1, -72], [9, -52], [16, -54], [15, -39]], YEL); }
  });
  const leafy = (x, y, q, c, a = 0) => { g.save(); g.translate(x, y); g.rotate(a); card([[0, -q], [q * .3, -q * .55], [q * .85, -q * .5], [q * .6, 0], [q * .8, q * .5], [q * .2, q * .5], [0, q * .8], [-q * .2, q * .5], [-q * .8, q * .5], [-q * .6, 0], [-q * .85, -q * .5], [-q * .3, -q * .55]], c, 2); line([[0, -q * .5], [0, q]], Math.max(1.5, q * .1), dark(c, .7)); g.restore(); };
  Object.assign(hats, { // from the Leafy Woods
    acorn() { line([[0, -66], [4, -80]], 6, '#6B4427'); card([[-36, -36], [-33, -52], [-18, -64], [0, -68], [18, -64], [33, -52], [36, -36], [20, -33], [-20, -33]], '#8A5A3C', 4); for (const [x, y] of [[-20, -46], [-6, -54], [9, -46], [22, -50], [-10, -41], [24, -40]]) flat(round(x, y, 4, 3, 6), '#6B4427'); },
    toadstool() { card(box(-12, -50, 24, 14, 1), '#FFF3DF', 2); card([[-42, -46], [-35, -68], [-16, -82], [0, -85], [16, -82], [35, -68], [42, -46]], RED, 4); for (const [x, y, q] of [[-22, -60, 7], [2, -72, 8], [23, -58, 6], [-2, -52, 4]]) flat(round(x, y, q, q * .8, 9), WHITE); },
    nest() { card([[-34, -52], [34, -54], [26, -36], [-26, -36]], '#A67C56', 3); for (const [a, b] of [[-30, -44], [-12, -40], [8, -46]]) line([[a, b], [a + 24, b - 5]], 3, '#7A5238'); for (const [x, c] of [[-14, '#8FD3F0'], [2, '#A9DDF3'], [17, '#8FD3F0']]) card(round(x, -58, 9, 11, 11), c, 1); },
    fox() { for (const q of [-1, 1]) { card([[q * 9, -40], [q * 24, -76], [q * 37, -32]], '#E8702A', 3); flat([[q * 16, -44], [q * 24, -64], [q * 30, -39]], '#FFF3DF'); } band(-28, -42, 56, 7, '#C2581C'); },
    hood() { card([[-34, -37], [-20, -60], [6, -66], [46, -48], [28, -42], [34, -36]], '#3E9A50', 3); band(-33, -43, 58, 8, '#2C7A3C'); card([[-16, -52], [-30, -72], [-26, -92], [-12, -74]], RED, 2); },
    bear() { for (const q of [-1, 1]) { card(round(q * 25, -47, 14, 14, 13), '#7A5238', 3); flat(round(q * 25, -45, 7, 7, 10), '#C59B6E'); } card([[-32, -34], [-22, -46], [0, -51], [22, -46], [32, -34], [18, -38], [-18, -38]], '#7A5238', 2); },
    maple() { for (const [x, y, q, c, a] of [[-28, -44, 15, '#F5923E', -.7], [28, -44, 15, '#F5923E', .7], [-14, -56, 16, YEL, -.3], [14, -56, 16, YEL, .3], [0, -64, 19, RED, 0]]) leafy(x, y, q, c, a); }
  });
  Object.assign(hats, { // from the Castle
    knight() { card([[-36, -26], [-35, -52], [-20, -68], [0, -72], [20, -68], [35, -52], [36, -26], [26, -30], [-26, -30]], '#AEB9C9', 4); flat([[-29, -42], [29, -42], [27, -35], [-27, -35]], '#5C6A80'); card([[-3, -70], [3, -70], [14, -92], [2, -98], [-12, -88]], RED, 2); },
    lady() { card([[-24, -40], [24, -40], [5, -98], [-1, -99]], '#F48FB6', 4); flat([[-20, -50], [20, -50], [17, -58], [-17, -58]], WHITE); card([[2, -98], [30, -84], [46, -50], [38, -28], [30, -52], [14, -78]], '#FFE3EE', 1); band(-27, -42, 54, 7, YEL); },
    viking() { for (const q of [-1, 1]) card([[q * 24, -50], [q * 42, -58], [q * 46, -80], [q * 57, -58], [q * 48, -42], [q * 28, -38]], '#FFF3DF', 3); card([[-32, -36], [-28, -56], [-12, -68], [12, -68], [28, -56], [32, -36]], '#8E99B8', 4); band(-34, -42, 68, 9, '#B9774A'); for (const x of [-22, 0, 22]) flat(round(x, -37, 3, 3, 8), YEL); },
    turret() { card([[-31, -36], [-31, -76], [-19, -76], [-19, -66], [-6, -66], [-6, -76], [6, -76], [6, -66], [19, -66], [19, -76], [31, -76], [31, -36]], '#B4A5D9', 4); for (const [x, y] of [[-20, -56], [4, -48], [16, -59]]) flat(box(x, y, 10, 5), '#8F7DBE'); flat([[-6, -36], [-6, -50], [0, -56], [6, -50], [6, -36]], '#4A3A8C'); },
    bat() { for (const q of [-1, 1]) { card([[q * 7, -42], [q * 20, -88], [q * 36, -34]], '#4A3A6B', 3); flat([[q * 15, -46], [q * 21, -73], [q * 29, -40]], '#C48FC9'); } card([[-32, -34], [-22, -46], [0, -42], [22, -46], [32, -34], [0, -37]], '#4A3A6B', 2); },
    chest() { card(box(-32, -58, 64, 22), '#8A5A3C', 4); card([[-34, -58], [-28, -76], [28, -76], [34, -58]], '#A8693F', 3); for (const x of [-24, 18]) flat(box(x, -75, 6, 38), YEL); card(box(-7, -64, 14, 14), YEL, 2); flat(round(0, -58, 2.6, 3.6, 8), INK); },
    prince() { card([[-32, -36], [-36, -74], [-18, -56], [0, -84], [18, -56], [36, -74], [32, -36]], YEL, 4); band(-32, -42, 64, 8, '#E0A21F'); for (const [x, y, c] of [[-35, -75, RED], [0, -85, PINK], [35, -75, RED]]) card(round(x, y, 6, 6, 9), c, 1); flat(round(0, -54, 6, 7, 6), RED); }
  });
  draw('back_wheel', () => { g.lineWidth = 5; g.strokeStyle = '#7C5BD6'; for (const r of [60, 42]) { trace(round(0, -8, r, r, 24)); g.stroke(); } for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + .2, x = Math.cos(a), y = Math.sin(a); line([[x * 20, -8 + y * 20], [x * 60, -8 + y * 60]], 4, '#7C5BD6'); card(round(x * 62, -8 + y * 62, 10, 9, 9), [RED, YEL, '#3FA9DC', '#4FB56B'][i % 4], 2); } });
  draw('back_halo', () => { for (const q of [-1, 1]) card([[q * 30, -8], [q * 48, -34], [q * 66, -36], [q * 62, -20], [q * 66, -10], [q * 56, -2], [q * 56, 8], [q * 34, 16]], WHITE, 3); });
  draw('back_sunny', () => { card(Array.from({length: 28}, (_, i) => { const a = i * TAU / 28, k = i % 2 ? 50 : 70; return [Math.cos(a) * k, -3 + Math.sin(a) * k]; }), YEL, 4); });
  for (const k in hats) draw('hat_' + k, hats[k]);
  draw('mask_hero', () => flat([[-29, -25], [29, -25], [27, -8], [14, -3], [0, -10], [-14, -3], [-27, -8]], RED)); // with room for moving eyes
  draw('back_hero', () => card([[-24, -30], [24, -30], [56, 36], [30, 42], [0, 37], [-30, 42], [-56, 36]], RED, 3));
  draw('back_bee', () => { for (const q of [-1, 1]) card(round(q * 44, -14, 19, 26), '#DDF1FA', 2); });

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
  draw('mat', () => { // where hug piles go: a heart sewn onto the quilt
    heart(0, 4, 3.3, '#F4A3BC', 3); heart(0, 3, 2.85, RED, 0); g.save(); g.setLineDash([7, 6]); g.lineWidth = 3; g.strokeStyle = '#FFD3DF';
    trace([[0, 20], [-20, 1], [-23, -10], [-16, -19], [-7, -19], [0, -11], [7, -19], [16, -19], [23, -10], [20, 1]].map(([x, y]) => [x * 2.45, 3 + y * 2.45])); g.stroke(); g.restore();
  });
  ['#EE2D55', '#3FA9DC', '#F5923E'].forEach((c, i) => draw('lolly' + i, () => { // a bumper: 0,0 is the middle of the sweet
    card(box(-5, 20, 10, 66, 1), WHITE, 2); card(round(0, 0, 40, 40, 22), c, 7);
    const sp = Array.from({length: 26}, (_, k) => { const a = k * .52, r = 3 + k * 1.22; return [Math.cos(a) * r, Math.sin(a) * r]; }); line(sp, 6.5, WHITE);
  }));
  [RED, YEL, '#7C5BD6', '#4FB56B', '#F5923E'].forEach((c, i) => draw('balloon' + i, () => {
    card([[-5, 47], [5, 47], [0, 38]], dark(c, .85), 2); card(Array.from({length: 22}, (_, k) => { const a = k * TAU / 22, y = Math.sin(a); return [Math.cos(a) * 34 * (y > 0 ? 1 - y * .12 : 1), y * 41]; }), c, 5); g.globalAlpha = .5; flat(round(-12, -17, 7, 11, 11), WHITE); g.globalAlpha = 1;
  }));
  // what a grump at the Funfair is thinking of: a hug, a tickle or a dance
  const thought = (c, fn) => { card(round(0, 0, 42, 40, 18), WHITE, 4); flat(round(0, 0, 35, 33, 16), c); fn(); };
  draw('wish0', () => thought('#FFD3DF', () => heart(0, 1, 1.15, RED, 2)));
  draw('wish1', () => thought('#FFE9A0', () => { card([[-22, 26], [-14, 4], [2, -16], [22, -26], [20, -4], [6, 14], [-12, 20]], '#2E9E57', 2); line([[-25, 29], [14, -17]], 3, WHITE); for (const [x, y] of [[4, 15], [14, 3]]) flat([[x, y], [x - 9, y - 6], [x - 4, y + 3]], '#FFE9A0'); }));
  draw('wish2', () => thought('#CFE4FF', () => { line([[-10, 18], [-10, -18], [18, -23], [18, 12]], 6, '#6A4BD1'); flat([[-13, -23], [21, -29], [21, -17], [-13, -11]], '#6A4BD1'); for (const [x, y] of [[-17, 18], [11, 12]]) flat(round(x, y, 9, 7.5, 10), '#6A4BD1'); }));
  draw('wish3', () => { card(round(0, 0, 42, 40, 18), WHITE, 4); flat(round(0, 0, 35, 33, 16), '#E3DCF2'); line([[-10, -10], [-7, -19], [4, -21], [11, -14], [9, -5], [1, 1], [1, 8]], 7); flat(round(1, 19, 4.5, 4.5, 8), INK); });
  draw('feather', () => { card([[-34, 40], [-22, 6], [2, -24], [36, -40], [32, -6], [10, 22], [-18, 31]], '#4FB56B', 4); line([[-38, 45], [22, -27]], 4, WHITE); });
  draw('note', () => { line([[-14, 24], [-14, -24], [24, -30], [24, 16]], 7, WHITE); flat([[-17, -30], [28, -37], [28, -22], [-17, -15]], WHITE); for (const [x, y] of [[-24, 24], [14, 16]]) flat(round(x, y, 12, 10, 10), WHITE); });
  draw('carousel', () => {
    card(box(-46, 26, 92, 14, 1), '#7C5BD6', 4); card(box(-5, -30, 10, 60, 1), YEL, 2); for (const x of [-34, 30]) line([[x, -20], [x, 28]], 5, YEL);
    for (const [x, c] of [[-32, '#3FA9DC'], [32, '#F5923E']]) { card(round(x, 10, 14, 9, 10), c, 2); card(round(x + 11, -3, 7, 7, 9), c, 1); }
    card([[-54, -18], [-40, -36], [0, -60], [40, -36], [54, -18]], RED, 4); for (const q of [-1, 1]) flat([[q * 12, -52], [q * 26, -44], [q * 32, -19], [q * 14, -19]], WHITE); card(round(0, -61, 7, 7, 9), YEL, 2);
  });
  // the Leafy Woods: clumps of leaves, single leaves, and the pile
  const AUTUMN = ['#E8702A', '#F2B12E', '#D8432F'];
  AUTUMN.forEach((c, i) => {
    draw('clump' + i, () => { card([[-62, 8], [-54, -20], [-30, -26], [-16, -44], [12, -42], [30, -28], [54, -22], [62, 6], [46, 24], [22, 22], [2, 34], [-22, 24], [-46, 26]], c, 5); g.globalAlpha = .35; for (const [x, y] of [[-34, -4], [-6, -22], [24, -8], [4, 10], [40, 6]]) leafy(x, y, 10, dark(c, .8), x); g.globalAlpha = 1; });
    draw('leaf' + i, () => leafy(0, 0, 38, c, .3));
  });
  draw('leafpile', () => { // 0,0 is the middle of the bottom
    card([[-64, 20], [-56, 0], [-36, -16], [-12, -27], [12, -28], [36, -17], [56, -1], [64, 20]], '#C9541F', 5);
    for (const [x, y, q, c, a] of [[-50, 8, 15, 1, .5], [48, 8, 15, 2, -.4], [-32, -6, 17, 0, -.5], [31, -8, 17, 1, .6], [-10, -18, 17, 2, .2], [12, -19, 16, 0, -.3], [-22, 11, 15, 1, 1.1], [0, 4, 18, 1, -.2], [22, 9, 15, 2, .9]]) leafy(x, y, q, AUTUMN[c], a);
  });
  // the campfire
  const logs = () => { for (const q of [-1, 1]) card([[q * -44, 40], [q * -40, 28], [q * 42, 44], [q * 38, 56]], '#8A5A3C', 4); };
  [0, 1, 2].forEach(i => draw('fire' + i, () => { const w = [-7, 0, 7][i], h = [0, 9, 3][i]; logs(); card([[-30, 38], [-37, 8], [-23, 14 - h], [-20 + w, -26], [-6, -6], [w, -54 - h], [12, -12], [24 - w, -30], [27, 10], [37, 4 + h], [30, 38]], '#F5782E', 4); flat([[-18, 38], [-22, 14], [-10, 14], [w * .6, -24 - h], [10, 10], [20, 6], [18, 38]], YEL); flat([[-8, 38], [-9, 22], [w * .3, 5], [9, 22], [8, 38]], '#FFF3C4'); }));
  draw('fireOut', () => { logs(); for (const [x, y, q] of [[-10, 22, 13], [10, 24, 12], [0, 14, 12]]) card(round(x, y, q, q * .8, 9), '#6B6480', 2); });
  // things for the grumps in the book: treats, a ball, a sponge and bedtime
  draw('cookie', () => { card(round(0, 0, 40, 39, 15), '#DB9A54', 6); for (const [x, y, r] of [[-15, -13, 6], [13, -17, 5], [2, 4, 7], [20, 10, 5], [-18, 15, 5]]) flat(round(x, y, r, r, 8), '#5A3020'); });
  draw('berry', () => { card([[-32, -16], [-14, -26], [14, -26], [32, -16], [28, 10], [0, 42], [-28, 10]], RED, 5); for (const [x, y] of [[-15, -6], [4, -10], [18, 2], [-6, 12], [9, 20]]) flat(round(x, y, 2.6, 4, 8), YEL); card([[-26, -22], [-8, -24], [0, -40], [8, -24], [26, -22], [8, -12], [0, -16], [-8, -12]], '#3E9A50', 2); });
  draw('cupcake', () => { card([[-28, 4], [28, 4], [20, 40], [-20, 40]], '#3FA9DC', 4); for (const x of [-12, 0, 12]) line([[x, 10], [x * .8, 36]], 3, '#2C87B5'); card(round(0, -2, 36, 16, 12), '#F7A6C4', 4); card(round(0, -18, 25, 14, 11), '#F9BDD3', 3); card(round(0, -35, 8, 8, 9), RED, 2); });
  draw('melon', () => { card([[-42, -14], [42, -14], [32, 14], [14, 30], [-14, 30], [-32, 14]], '#3E9A50', 4); flat([[-34, -14], [34, -14], [25, 9], [11, 21], [-11, 21], [-25, 9]], RED); for (const [x, y] of [[-15, -4], [0, 6], [15, -4]]) flat(round(x, y, 3, 4.5, 8), INK); });
  draw('ball', () => { card(round(0, 0, 38, 38, 20), RED, 6); flat([[-37, -8], [37, -12], [37, 6], [-37, 10]], WHITE); flat(star(0, -1, 17), YEL); });
  draw('sponge', () => { card(box(-36, -22, 72, 44, 3), YEL, 7); for (const [x, y, r] of [[-20, -8, 5], [2, 6, 6], [20, -9, 4], [-10, 12, 3], [24, 11, 4]]) flat(round(x, y, r, r, 8), '#D9A012'); for (const [x, y, r] of [[-30, -24, 11], [-10, -30, 13], [12, -26, 10]]) card(round(x, y, r, r, 12), WHITE, 2); });
  draw('mud', () => { for (const [x, y, a, b] of [[0, 0, 26, 19], [-24, 8, 10, 8], [23, -9, 11, 9]]) flat(round(x, y, a, b, 11), '#7A5238'); flat(round(-6, -5, 9, 5, 9), '#946A4C'); });
  draw('moon', () => card([...Array.from({length: 13}, (_, i) => { const t = -1.9 + i / 12 * 4.6; return [Math.cos(t + 1.4) * 38, Math.sin(t + 1.4) * 38]; }), ...Array.from({length: 9}, (_, i) => { const t = 1.95 - i / 8 * 3.1; return [14 + Math.cos(t + 1.4) * 27, -9 + Math.sin(t + 1.4) * 27]; })], '#FFD667', 5));
  draw('dish', () => { // the chef's silver dish cover
    card(round(0, -28, 8, 8, 10), YEL, 3); card([[-46, 34], [-44, 6], [-32, -14], [-14, -24], [14, -24], [32, -14], [44, 6], [46, 34]], '#C9D3E6', 4); flat([[-32, 22], [-30, 4], [-20, -8], [-14, -8], [-22, 6], [-23, 22]], WHITE); card(box(-54, 32, 108, 11, 1), '#9FAECB', 3);
  });
  draw('cross', () => { for (const q of [-1, 1]) line([[-22 * q, -11], [22 * q, 11]], 11, '#B3274F'); }); // X marks the pirate's spots
  draw('bush', () => { card(round(0, 0, 66, 60, 11), '#3E9A50', 7); flat(round(-13, -14, 35, 30, 9), '#58B368'); });
  draw('hand', () => { g.translate(-8, -58); g.rotate(-.3); card([[-8, 0], [-6, -7], [4, -8], [9, -2], [11, 34], [36, 40], [46, 54], [42, 92], [4, 96], [-14, 70], [-26, 50], [-18, 44], [-6, 54]], '#FBD0A6', 4); card([[2, 92], [44, 88], [48, 112], [4, 118]], RED, 4); card(box(0, 84, 46, 12, 2), WHITE, 2); });
  /* ---------- faces that move, for a grump in its own room. Everything is drawn straight onto `ctx`, with 0,0 in the middle of the grump ----------
     `f` says what the face is doing:
       eye    open, happy, shut (asleep), squeeze or dizzy     x, y   where it's looking, from -1 to 1
       lid    how far the eyelids have dropped, from 0 to 1    big    how big the pupils are, 1 is normal
       brow   1 is worried, -1 is cross                        mouth  smile, soft, flat, wobble, pout, open, chew, lick or blow
       open   how wide an open mouth is, from 0 to 1           cheeks, drool, stache (the king's), t (a clock, for the parts that wobble) */
  const FACES = {hog: [2, 12, 9, '#C98A56'], bunny: [-24, 12, 9, '#CDB9E8'], big: [-24, 15, 12, '#7159B8'], cloud: [-8, 14, 10, '#8B94AB'], gummy: [-13, 12, 9, '#C33C75'], pup: [-23, 12, 9, '#128A83'], cat: [-22, 13, 9, '#D9BE97'], fly: [-21, 12, 9, '#57478A'], squirrel: [-22, 12, 9, '#96603A'], dragon: [-22, 13, 9, '#358C62'], king: [-20, 15, 12, '#9D2D42'], gold: [-14, 13, 10, '#D9AD27'], rainbow: [-14, 13, 10, '#D97A2E']};
  colours.forEach((c, i) => FACES['grump' + i] = [-14, 13, 10, dark(c, .85)]);
  function liveEye(ex, y, r, q, f, lid, ink) {
    seed = 41 + q;
    if (f.eye === 'happy') return line([[ex - r * .8, y + 3], [ex, y - r * .6], [ex + r * .8, y + 3]], 4.5, ink);
    if (f.eye === 'squeeze') return line([[ex + q * r * .7, y - r * .6], [ex - q * r * .6, y], [ex + q * r * .7, y + r * .6]], 4.5, ink);
    if (f.eye === 'shut' || f.lid > .92) return line([[ex - r * .85, y], [ex - r * .45, y + r * .42], [ex + r * .45, y + r * .42], [ex + r * .85, y]], 4.5, ink);
    const k = f.eye === 'wide' ? 1.1 : 1, shape = round(ex, y, r * k, r * 1.08 * k, 14); card(shape, WHITE, 0);
    if (f.eye === 'dizzy') return line(Array.from({length: 17}, (_, i) => { const a = i * .75 + f.t * 9 * q; return [ex + Math.cos(a) * r * i / 21, y + Math.sin(a) * r * i / 21]; }), 2.6);
    g.save(); trace(shape); g.clip();
    const b = (f.big || 1) * r * .5, px = ex + f.x * (r - b * .8) * .85, py = y + f.y * (r - b * .8) * .9;
    flat(round(px, py, b, b * 1.08, 12), INK); if (b > r * .55) { flat(round(px - b * .32, py - b * .38, b * .3, b * .3, 8), WHITE); flat(round(px + b * .35, py + b * .35, b * .15, b * .15, 7), WHITE); }
    if (f.lid > .04) { const low = y - r * 1.2 + f.lid * r * 2.2, tip = (f.brow || 0) * -r * .22 * q; flat([[ex - r * 1.3, y - r * 1.5], [ex + r * 1.3, y - r * 1.5], [ex + r * 1.3, low - tip], [ex - r * 1.3, low + tip]], lid); line([[ex - r * 1.3, low + tip], [ex + r * 1.3, low - tip]], 2.4, ink); }
    g.restore();
  }
  function liveMouth(y, f, lid) {
    const o = f.open || 0, w = Math.sin(f.t * 9); seed = 47;
    if (f.drool) { const n = f.t * .7 % 1, d = 4 + n * 9; flat([[8, y], [11, y + d * .6], [11, y + d], [8, y + d + 3], [5, y + d], [5, y + d * .6]], '#4CC3E8'); }
    if (f.mouth === 'smile') { const h = 7 + o * 7; flat([[-11, y - 3], [11, y - 3], [6 + o * 2, y + h], [-6 - o * 2, y + h]], INK); flat([[-5, y + h - 4], [5, y + h - 4], [4, y + h], [-4, y + h]], PINK); }
    else if (f.mouth === 'soft') line([[-8, y - 1], [-4, y + 3], [4, y + 3], [8, y - 1]], 4);
    else if (f.mouth === 'flat') line([[-7, y + 1], [7, y]], 4);
    else if (f.mouth === 'wobble') line([-9, -4.5, 0, 4.5, 9].map((x, i) => [x, y + 1 + (i % 2 ? -1 : 1) * (1.6 + w * .7)]), 4);
    else if (f.mouth === 'pout') line([[-8, y + 5], [-4, y], [4, y], [8, y + 5]], 4.5);
    else if (f.mouth === 'open') { const a = 6 + o * 6, b = 3 + o * 9; flat(round(0, y + 1 + o * 4, a, b, 14), INK); if (o > .25) flat(round(0, y + 1 + o * 4 + b * .5, a * .6, b * .36, 10), PINK); }
    else if (f.mouth === 'chew') { const x = Math.sin(f.t * 15) * 3; for (const q of [-1, 1]) flat(round(q * 13, y - 2 + (q * x > 0 ? -1 : 1), 8, 7, 12), '#FF8FAE'); line([[x - 6, y + 1], [x, y + 3 - Math.abs(x) * .7], [x + 6, y + 1]], 4); }
    else if (f.mouth === 'lick') { const x = 4 + Math.sin(f.t * 5) * 6; flat(round(x, y + 5, 5, 6, 11), PINK); line([[-9, y - 1], [-4, y + 2], [4, y + 2], [9, y - 1]], 4); }
    else if (f.mouth === 'blow') flat(round(0, y + 2, 3.5 + Math.sin(f.t * 2.2) * 1.2, 3.8 + Math.sin(f.t * 2.2) * 1.4, 10), INK);
  }
  out.face = (ctx, img, f, k, ink = INK) => {
    const [y, gap, r, lid] = FACES[img], was = [g, scale], stache = img === 'king' && f.stache, my = y + r + (stache ? 19 : 10); g = ctx; // room for the king's moustache
    scale = k; g.save();
    if (f.cheeks) cheeks(0, y + r + 3, gap + r + 3);
    for (const q of [-1, 1]) { liveEye(q * gap, y, r, q, f, lid, ink); if (f.brow && f.eye !== 'happy' && !(f.lid > .3)) line([[q * (gap - r * .6), y - r * 1.25 - f.brow * 2.5], [q * (gap + r * .8), y - r * 1.25 + f.brow * 2.5]], 3.6, ink); }
    liveMouth(my, f, lid);
    if (stache) card([[-20, -2], [0, -7], [20, -2], [26, 5], [8, 2], [0, 0], [-8, 2], [-26, 5]], '#5A1D2C', 1);
    g.restore(); [g, scale] = was;
  };
  out.colours = colours; out.SIZE = SIZE;
  return out;
};
