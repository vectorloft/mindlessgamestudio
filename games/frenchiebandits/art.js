// Every picture in Frenchie Bandits, drawn as pieces of cut card. Each Frenchie is about 100 units across and stands on y = 45.
// makeArt(scale) returns a canvas for each name, 180 units square, with 0,0 in the middle.
window.makeArt = scale => {
  'use strict';
  const INK = '#2A1B4A', RED = '#EE2D55', YEL = '#FFC526', WHITE = '#FFFFFF', TAU = Math.PI * 2;
  const SIZE = 180, out = {};
  let g, seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, jit = n => (rnd() * 2 - 1) * n;
  const dark = (c, k = .74) => '#' + [1, 3, 5].map(i => Math.round(parseInt(c.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  const trace = p => { g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); };
  // One piece of card: a soft shadow, the cut edge (`t` thick), then the face
  function card(p, col, t = 3) {
    g.save(); g.shadowColor = 'rgba(11,31,46,.36)'; g.shadowBlur = 5 * scale; g.shadowOffsetX = 1.6 * scale; g.shadowOffsetY = 3.4 * scale;
    g.translate(0, t); trace(p); g.fillStyle = dark(col); g.fill(); g.restore();
    trace(p); g.fillStyle = col; g.fill();
  }
  const flat = (p, col) => { trace(p); g.fillStyle = col; g.fill(); };
  const box = (x, y, w, h, j = 2) => [[x + jit(j), y + jit(j)], [x + w + jit(j), y + jit(j)], [x + w + jit(j), y + h + jit(j)], [x + jit(j), y + h + jit(j)]];
  const round = (x, y, rx, ry = rx, n = 18) => Array.from({length: n}, (_, i) => { const a = i / n * TAU + .1, k = 1 + jit(.02); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; });
  const line = (pts, w = 4.5, col = INK) => { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.lineWidth = w; g.strokeStyle = col; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
  const at = (x, y, sx, sy, fn) => { g.save(); g.translate(x, y); g.scale(sx, sy); fn(); g.restore(); };
  function draw(name, fn) {
    const c = document.createElement('canvas'); c.width = c.height = SIZE * scale; g = c.getContext('2d');
    g.setTransform(scale, 0, 0, scale, SIZE / 2 * scale, SIZE / 2 * scale); seed = 7 + name.length * 31; fn(); out[name] = c;
  }

  /* ---------- Frenchies. `d` is the coat: c is the colour, l the light patches, mask the bandit mask, scarf a neckerchief ---------- */
  // moods: 'sly' is up to something, 'happy' has been booped, 'sad' is a good dog who got booped, 'nope' won't budge
  function maskShape(x, y, s, col) { card([[-45, -39], [-20, -43], [0, -36], [20, -43], [45, -39], [43, -18], [22, -12], [0, -20], [-22, -12], [-43, -18]].map(([a, b]) => [x + a * s, y + b * s]), col, 2); }
  function head(d, mood) {
    const {c, l} = d;
    for (const q of [-1, 1]) {
      const droop = mood === 'sad' ? 9 : 0;
      card([[q * 13, -38], [q * (17 + droop), -66 + droop], [q * (25 + droop), -79 + droop * 2], [q * (34 + droop), -77 + droop * 2], [q * (40 + droop), -60 + droop], [q * 37, -34]], c);
      flat([[q * 21, -42], [q * (23 + droop), -61 + droop], [q * (28 + droop), -70 + droop * 2], [q * (33 + droop), -60 + droop], [q * 32, -40]], '#F7A6B4');
    }
    card([[-34, -44], [-18, -52], [18, -52], [34, -44], [43, -20], [36, 2], [18, 10], [-18, 10], [-36, 2], [-43, -20]], c);
    flat([[-5, -51], [5, -51], [8, -26], [-8, -26]], l);
    if (d.mask && mood !== 'happy') maskShape(0, 0, 1, d.mask);
    for (const q of [-1, 1]) {
      const x = q * 22;
      if (mood === 'happy') { line([[x - 8, -24], [x, -32], [x + 8, -24]]); continue; }
      card(round(x, -28, 10.5, 11.3, 14), WHITE, 0);
      const look = mood === 'sad' ? [0, 3] : [2, 1]; flat(round(x + look[0], -28 + look[1], 5.2, 5.7, 10), INK);
      const lid = d.mask || dark(c, .8);
      if (mood === 'sly' || mood === 'nope') { const deep = mood === 'nope' ? 5 : 0, a = -36 + deep + (q < 0 ? 0 : 5), b = -36 + deep + (q < 0 ? 5 : 0); flat([[x - 12.5, -42], [x + 12.5, -42], [x + 12.5, b], [x - 12.5, a]], lid); }
      if (mood === 'sad') flat([[x - 12.5, -42], [x + 12.5, -42], [x + 12.5, q < 0 ? -37 : -31], [x - 12.5, q < 0 ? -31 : -37]], lid);
    }
    if (mood === 'happy') card([[-8, -2], [8, -2], [7, 15], [0, 18], [-7, 15]], '#FF7F96', 2);
    card(round(-11, -7, 16, 12, 12), l, 2); card(round(11, -7, 16, 12, 12), l, 2);
    flat([[-9, -22], [9, -22], [6, -13], [0, -10], [-6, -13]], INK); line([[0, -11], [0, -4]], 3);
    if (mood === 'happy') for (const q of [-1, 1]) flat(round(q * 34, -11, 6, 4.5, 9), '#FF8FAE');
    if (mood === 'sad') card([[-26, -16], [-20, -5], [-26, 1], [-32, -5]], '#4CC3E8', 1);
    if (mood === 'sly') flat([[-18, 2], [-10, 3], [-14, -6]], WHITE); // one crooked tooth
  }
  const scarf = (x, y, s, col) => { card([[-24, -3], [24, -3], [20, 6], [0, 26], [-20, 6]].map(([a, b]) => [x + a * s, y + b * s]), col, 2); for (const [a, b] of [[-9, 4], [8, 4], [0, 14]]) flat(round(x + a * s, y + b * s, 2.6 * s, 2.6 * s, 7), WHITE); };
  function sit(d, mood) {
    const {c, l} = d, b = d.fat ? 47 : 35;
    for (const x of [-b + 7, b - 24]) card(box(x, 30, 17, 16), dark(c, .85));
    card(round(0, d.fat ? 16 : 14, b, d.fat ? 31 : 26), c); flat(round(0, 20, b * .6, d.fat ? 21 : 16), l);
    if (d.scarf) scarf(0, 6, 1, d.scarf);
    at(0, -6, d.fat ? 1.14 : 1.1, 1, () => head(d, mood));
  }
  function run(d, mood, stride) { // from the side, running to the right, with its face turned to us
    const {c} = d, f = d.fat ? 6 : 0, leg = (x, k, col) => card([[x - 8, 18], [x + 8, 18], [x + 9 + k, 42], [x - 5 + k, 44]], col);
    const back = dark(c, .72), front = dark(c, .85);
    leg(-26, stride ? 12 : -14, back); leg(22, stride ? -12 : 14, back);
    card(round(-53 - f, -8, 8, 7, 8), c);
    card([[-52 - f, -10], [-36, -22 - f], [10, -20 - f], [34, -8], [34, 22], [8, 30 + f], [-34, 30 + f], [-52 - f, 16]], c);
    leg(-38, stride ? -13 : 11, front); leg(12, stride ? 13 : -11, front);
    if (d.scarf) scarf(30, 0, .95, d.scarf);
    at(32, -8, d.fat ? 1 : .9, d.fat ? 1 : .9, () => { g.rotate(.07); head(d, mood); });
  }
  const cream = '#FBEBD3', coats = {
    dog0: {c: '#D9A05F', l: cream, mask: INK}, dog1: {c: '#F4E2C2', l: '#FFF9EE', mask: INK}, dog2: {c: '#8A9BB8', l: '#E9EEF6', mask: INK}, dog3: {c: '#B06A45', l: cream, mask: INK},
    zoom: {c: '#51486A', l: cream, mask: YEL}, good: {c: '#F4E2C2', l: '#FFF9EE', scarf: '#1F9BCB'}, chonk: {c: '#D9A05F', l: cream, mask: RED, fat: true}
  };
  for (const k in coats) {
    const d = coats[k], mood = k === 'good' ? 'happy' : 'sly';
    for (const n of [0, 1]) { draw(k + 'run' + n, () => run(d, mood, n)); draw(k + 'off' + n, () => run(d, 'happy', n)); }
    draw(k + 'sit', () => sit(d, 'happy')); draw(k + 'sly', () => sit(d, 'sly'));
  }
  draw('goodsad', () => sit(coats.good, 'sad')); draw('chonknope', () => sit(coats.chonk, 'nope'));
  for (const [k, c] of [['mask', INK], ['maskzoom', YEL], ['maskchonk', RED]]) draw(k, () => { maskShape(0, 28, 1, c); for (const q of [-1, 1]) flat(round(q * 22, 0, 10, 9, 12), dark(c, .55)); });

  /* ---------- a laundry basket with somebody under it ---------- */
  function basket(feet) {
    if (feet !== null) for (const x of [-26, 10]) card(box(x + (feet ? 5 : -3), 30, 16, 16), '#C08A50');
    card([[-34, -44], [34, -46], [48, 34], [-48, 36]], '#4FB7D9', 5);
    for (const [y, a, b] of [[-26, 30, 5], [16, 36, 6]]) for (let i = 0; i < b; i++) { const x = -a + i * a * 2 / (b - 1); flat(box(x - 4, y, 8, 13, 1), '#2F86A8'); }
    card([[-52, 28], [52, 26], [53, 38], [-53, 40]], '#78CFEA', 3); card([[-37, -50], [37, -51], [38, -41], [-38, -40]], '#78CFEA', 2);
    flat([[-31, -9], [31, -10], [33, 12], [-33, 13]], INK); // the gap it peeks through
    if (feet !== null) for (const q of [-1, 1]) { flat(round(q * 14, 2, 8.5, 9, 14), WHITE); flat(round(q * 14 + 2, 3, 4.2, 4.7, 10), INK); }
  }
  draw('basket0', () => basket(0)); draw('basket1', () => basket(1)); draw('basketoff', () => basket(null));

  /* ---------- the hallway: a leg lift, a lampshade with legs, and six things that ought to stay dry ---------- */
  function lift(d) { // from the side, facing right, with a back leg up
    const {c} = d, f = d.fat ? 6 : 0, leg = (x, col) => card([[x - 8, 18], [x + 8, 18], [x + 9, 43], [x - 7, 44]], col);
    leg(-22, dark(c, .72)); leg(24, dark(c, .72)); card(round(-50 - f, -14, 8, 7, 8), c);
    card([[-50 - f, -16], [-34, -26 - f], [10, -21 - f], [34, -8], [34, 22], [8, 30 + f], [-32, 26 + f], [-50 - f, 10]], c);
    card([[-46, -2], [-28, 6], [-34, 22], [-58, 24], [-78, 14], [-80, 2], [-68, 0], [-60, 7]], dark(c, .88)); leg(13, dark(c, .85));
    at(32, -8, d.fat ? 1 : .9, d.fat ? 1 : .9, () => { g.rotate(.07); head(d, 'sly'); });
  }
  for (const k in coats) if (k !== 'good') draw(k + 'lift', () => lift(coats[k]));
  function shade(feet) {
    if (feet !== null) for (const x of [-24, 8]) card(box(x + (feet ? 5 : -3), 28, 16, 17), '#C08A50');
    card([[-26, -50], [26, -51], [50, 32], [-50, 34]], '#FF9F43', 5); flat([[-10, -48], [9, -48], [16, 31], [-17, 32]], '#FFB66B');
    card([[-28, -54], [28, -55], [30, -46], [-30, -45]], '#FFF3DF', 2); card([[-52, 26], [52, 25], [54, 36], [-54, 37]], '#FFF3DF', 3); flat([[-30, -10], [30, -11], [33, 11], [-33, 12]], INK);
    if (feet !== null) for (const q of [-1, 1]) { flat(round(q * 14, 1, 8.5, 9, 14), WHITE); flat(round(q * 14 + 2, 2, 4.2, 4.7, 10), INK); }
  }
  draw('shade0', () => shade(0)); draw('shade1', () => shade(1)); draw('shadeoff', () => shade(null));
  draw('thing0', () => { // a potted plant
    for (const [a, n, c] of [[-.95, 58, '#3E9A50'], [.95, 58, '#3E9A50'], [-.45, 72, '#58B368'], [.5, 70, '#58B368'], [0, 80, '#6CC67B']]) { g.save(); g.translate(0, 8); g.rotate(a); card([[-4, 0], [-13, -n * .5], [-6, -n * .85], [0, -n], [7, -n * .85], [13, -n * .5], [4, 0]], c, 2); g.restore(); }
    card([[-27, 6], [27, 5], [20, 43], [-20, 44]], '#E0703F', 4); card([[-32, 0], [32, -1], [31, 12], [-31, 13]], '#F08A55', 2);
  });
  draw('thing1', () => { for (const q of [-1, 1]) at(q * 21, 0, 1, 1, () => { card([[-15, -36], [12, -37], [13, 12], [26, 20], [28, 40], [-15, 41]], RED, 4); card([[-18, -42], [15, -43], [15, -30], [-18, -29]], '#FFF3DF', 2); flat([[-15, 33], [28, 32], [28, 41], [-15, 42]], '#A81E3D'); }); });
  draw('thing2', () => { card(box(-5, -30, 10, 70, 1), '#8A5A3B', 2); card(round(0, 38, 27, 8, 14), '#8A5A3B', 4); card([[-22, -80], [22, -81], [42, -26], [-42, -25]], '#FF7FA3', 4); flat([[-8, -78], [8, -78], [15, -28], [-15, -27]], '#FF9DB8'); });
  draw('thing3', () => { // a school bag
    card([[-14, -40], [-10, -54], [10, -54], [14, -40], [8, -40], [5, -47], [-5, -47], [-8, -40]], dark('#1F9BCB', .7), 2); card([[-34, -24], [-22, -44], [22, -44], [34, -24], [36, 36], [28, 43], [-28, 43], [-36, 36]], '#1F9BCB', 4);
    card([[-25, 6], [25, 5], [26, 36], [-26, 37]], '#4FB7D9', 3); flat(box(-20, 13, 40, 5, 0), '#166F93'); flat([[-27, -20], [27, -21], [27, -15], [-27, -14]], '#166F93'); card(round(0, -30, 7), YEL, 1);
  });
  draw('thing4', () => { // umbrellas in a stand
    for (const [x, r, c] of [[-10, -.22, RED], [12, .2, '#6A4BD1']]) { g.save(); g.translate(x, 10); g.rotate(r); line([[0, 0], [0, -76], [5, -84], [13, -82], [14, -74]], 5, '#8A5A3B'); card([[-4, -64], [4, -64], [13, -4], [-13, -4]], c, 2); g.restore(); }
    card([[-27, -4], [27, -5], [23, 42], [-23, 43]], '#39B8A6', 4); flat([[-26, 8], [26, 7], [25, 16], [-25, 17]], '#7ED8CB');
  });
  draw('thing5', () => { card(round(0, 6, 37), WHITE, 4); const star = (x, y, r) => flat(Array.from({length: 5}, (_, i) => [x + Math.cos(i * TAU / 5 - 1.57) * r, y + Math.sin(i * TAU / 5 - 1.57) * r]), INK); star(0, 6, 13); for (let i = 0; i < 5; i++) { const a = i * TAU / 5 - 1.57; line([[Math.cos(a) * 13, 6 + Math.sin(a) * 13], [Math.cos(a) * 26, 6 + Math.sin(a) * 26]], 3); star(Math.cos(a) * 30, 6 + Math.sin(a) * 30, 6); } });
  draw('puddle', () => { const p = k => Array.from({length: 22}, (_, i) => { const a = i / 22 * TAU, r = 1 + Math.sin(a * 3 + 1) * .1 + Math.sin(a * 5) * .07; return [Math.cos(a) * 66 * k * r, 30 + Math.sin(a) * 21 * k * r]; }); card(p(1), '#FFD23F', 2); flat(p(.72).map(([x, y]) => [x + 3, y + 1]), '#FFE27A'); flat(round(-28, 22, 9, 3.5, 9), '#FFF6CF'); });
  draw('drop', () => card([[0, -40], [16, -10], [25, 10], [20, 28], [0, 36], [-20, 28], [-25, 10], [-16, -10]], '#FFD23F', 4));
  draw('towel', () => { card([[-30, -20], [30, -22], [33, 26], [-32, 28]], WHITE, 4); flat([[-30, 8], [32, 7], [32, 15], [-31, 16]], '#39B8A6'); flat([[-30, -8], [30, -9], [31, -5], [-31, -4]], '#39B8A6'); });

  /* ---------- the living room: six things worth stealing, a blanket with somebody under it, and a pair of slippers with ears ---------- */
  draw('loot0', () => { for (const q of [-1, 1]) at(q * 21, 0, 1, 1, () => { card([[-15, 4], [-8, -10], [10, -10], [17, 6], [18, 38], [10, 43], [-10, 43], [-17, 38]], '#1F9BCB', 4); flat(round(0, 2, 10, 6, 12), '#0F5E80'); card(round(0, 14, 6), WHITE, 1); }); }); // slippers
  draw('loot1', () => { g.translate(0, 10); g.rotate(.32); card([[-16, -50], [16, -50], [18, 34], [-18, 34]], '#3B3154', 4); card(round(0, -36, 6), RED, 1); for (const [x, y] of [[-8, -18], [8, -18], [-8, -4], [8, -4], [-8, 10], [8, 10]]) flat(round(x, y, 4.2, 4.2, 8), '#C9C2DD'); flat(box(-9, 20, 18, 6, 0), YEL); });
  draw('loot2', () => { for (const q of [-1, 1]) { card(round(q * 19, -38, 11), '#C98A56'); flat(round(q * 19, -38, 6), '#F3C9A0'); card(round(q * 25, 8, 10, 13), '#C98A56'); card(round(q * 16, 36, 13, 10), '#C98A56'); } card(round(0, 14, 25, 26), '#C98A56'); flat(round(0, 17, 15, 16), '#F3C9A0'); card(round(0, -20, 26, 23), '#C98A56', 2); flat(round(0, -12, 11, 8), '#F3C9A0'); for (const q of [-1, 1]) flat(round(q * 10, -25, 3.2, 3.8, 8), INK); flat(round(0, -15, 4.5, 3.2, 8), INK); }); // a teddy
  draw('loot3', () => { g.lineWidth = 13; g.strokeStyle = '#B01E40'; g.beginPath(); g.arc(0, 4, 31, Math.PI, 0); g.stroke(); g.lineWidth = 9; g.strokeStyle = RED; g.beginPath(); g.arc(0, 2, 31, Math.PI, 0); g.stroke(); for (const q of [-1, 1]) { card(box(q * 31 - 11, 2, 22, 36, 2), RED, 4); flat(box(q * 24 - 5, 6, 10, 27, 1), INK); } }); // headphones
  draw('loot4', () => { card([[-40, -4], [-24, -18], [24, -18], [40, -4], [44, 30], [32, 38], [18, 18], [-18, 18], [-32, 38], [-44, 30]], '#6A4BD1', 4); flat(box(-30, -5, 16, 5, 0), WHITE); flat(box(-24.5, -10.5, 5, 16, 0), WHITE); for (const [x, y, c] of [[19, -8, YEL], [28, 0, RED], [19, 8, '#58B368']]) flat(round(x, y, 4.2, 4.2, 9), c); }); // a game controller
  draw('loot5', () => { card([[-38, 8], [36, 6], [38, 40], [-37, 42]], '#2E9E8F', 3); flat([[-33, 15], [38, 13], [38, 33], [-33, 35]], '#FFF3DF'); card([[-31, -22], [33, -20], [32, 7], [-32, 9]], YEL, 3); flat([[-33, -15], [28, -14], [27, 1], [-34, 3]], '#FFF3DF'); }); // books
  draw('dust', () => { g.setLineDash([8, 7]); line([[-26, -8], [26, -8], [30, 36], [-30, 36], [-26, -8]], 3, 'rgba(42,27,74,.32)'); });
  draw('blanket', () => { // stands as tall as the silver cover, and does the same job
    card([[-56, 38], [-50, 0], [-40, -34], [-30, -48], [-14, -42], [12, -43], [29, -50], [40, -34], [50, 0], [57, 38], [40, 32], [24, 39], [6, 32], [-12, 39], [-30, 32]], '#F56A2A', 4);
    g.save(); trace([[-54, 33], [-50, 0], [-40, -34], [-30, -48], [-14, -42], [12, -43], [29, -50], [40, -34], [50, 0], [54, 33]]); g.clip(); for (const x of [-36, 0, 36]) flat(box(x - 5, -60, 10, 100, 0), 'rgba(255,243,223,.55)'); for (const y of [-22, 24]) flat(box(-60, y, 120, 9, 0), 'rgba(255,243,223,.55)'); g.restore();
    for (const q of [-1, 1]) { flat(round(q * 14, -3, 12, 12.5, 14), INK); flat(round(q * 14, -3, 8, 8.5, 14), WHITE); flat(round(q * 14 + 1, -2, 4, 4.5, 10), INK); }
  });
  draw('bunny', () => { for (const q of [-1, 1]) at(q * 25, 0, 1, 1, () => { g.rotate(q * .05); for (const e of [-1, 1]) { card([[e * 4, -18], [e * 3, -58], [e * 9, -72], [e * 16, -58], [e * 15, -16]], '#FF9DB8', 3); flat([[e * 7, -22], [e * 6, -54], [e * 9, -63], [e * 12.5, -54], [e * 12, -22]], '#FFE3EB'); } card([[-20, -14], [-10, -24], [10, -24], [20, -14], [23, 36], [12, 44], [-12, 44], [-23, 36]], '#FF9DB8', 4); for (const e of [-1, 1]) flat(round(e * 8, -4, 3.2, 4, 8), INK); flat(round(0, 5, 4.5, 3.4, 8), '#C93A66'); line([[-6, 12], [0, 16], [6, 12]], 2.6); }); });

  /* ---------- bedtime: no masks, just nightcaps ---------- */
  const sleepy = {0: ['dog0', '#6A4BD1', YEL], 1: ['dog1', '#FF7FA3', '#8C1F3B'], 2: ['dog2', '#39B8A6', YEL], 3: ['dog3', '#1F9BCB', '#FFF3DF'], zoom: ['zoom', YEL, '#6A4BD1'], chonk: ['chonk', '#6A4BD1', '#FF7FA3']};
  function cap(c, trim) { // sits between the ears and flops to one side
    card([[-23, -46], [-16, -68], [2, -84], [24, -82], [45, -64], [40, -58], [26, -66], [18, -60], [23, -45]], c, 2); flat([[-19, -60], [-14, -70], [21, -63], [18, -58], [20, -53]], trim);
    card([[-27, -54], [26, -55], [27, -43], [-27, -42]], trim, 2); card(round(45, -58, 7.5), trim, 2);
  }
  function nap(x, y, k, col = INK) { line([[x - 8 * k, y - 2 * k], [x, y + 4 * k], [x + 8 * k, y - 2 * k]], 4 * k, col); }
  function dozy(d, mood) { // 'beg' has big hopeful eyes, 'nap' is fast asleep
    head(d, mood === 'nap' || mood === 'beg' ? 'plain' : mood);
    for (const q of [-1, 1]) {
      if (mood === 'nap') { flat(round(q * 22, -28, 12.5, 13, 14), d.c); nap(q * 22, -28, 1); }
      if (mood === 'beg') { flat(round(q * 22, -28, 12.5, 13.3, 16), WHITE); flat(round(q * 22, -29, 9.3, 10, 14), INK); flat(round(q * 22 - 3, -33, 3.6, 3.8, 9), WHITE); flat(round(q * 22 + 4, -25, 1.9, 2, 7), WHITE); line([[q * 13, -45], [q * 25, -48 + 6]], 3, dark(d.c, .7)); }
    }
  }
  for (const k in sleepy) {
    const [n, c, trim] = sleepy[k], d = {...coats[n], mask: null};
    for (const m of ['beg', 'nap', 'sad', 'happy']) draw('cap' + k + m, () => {
      const b = d.fat ? 47 : 35; for (const x of [-b + 7, b - 24]) card(box(x, 30, 17, 16), dark(d.c, .85));
      card(round(0, d.fat ? 16 : 14, b, d.fat ? 31 : 26), d.c); flat(round(0, 20, b * .6, d.fat ? 21 : 16), d.l);
      at(0, -6, d.fat ? 1.14 : 1.1, 1, () => { dozy(d, m); cap(c, trim); });
    });
    draw('curl' + k, () => { // the sploot: flat on the belly, legs straight out front and back
      const far = dark(d.c, .8), h = d.fat ? 13 : 0, leg = (x, y, w, c, q) => { card(box(x, y, w, 12, 1), c, 2); card(round(x + (q > 0 ? w : 0), y + 6, 8.5, 8, 10), c === far ? far : d.l, 2); };
      leg(40, 23, 32, far, 1); leg(-72, 23, 40, far, -1); // the far side
      card([[-30, 18], [-8, 12 - h], [22, 10 - h], [44, 14 - h], [54, 24], [52, 36], [40, 43], [-30, 43]], d.c, 4); // flat as a pancake
      card([[48, 19], [55, 9], [61, 14], [55, 25]], d.c, 2); // tail
      leg(36, 32, 41, d.c, 1); card(round(36, 31, 15, 12, 14), d.c, 2); // a round thigh, with the leg kicked out behind
      for (const [x, y] of [[74, 35], [74, 41], [80, 38]]) flat(round(x, y, 2.2, 2.2, 7), '#F7A6B5'); // toe beans
      leg(-77, 32, 50, d.c, -1);
      at(-23, 28, .78, .74, () => { g.rotate(-.06); dozy(d, 'nap'); cap(c, trim); }); // chin on the mattress
    });
  }
  const bulb = c => { card(box(-9, -44, 18, 16, 1), '#3B3154', 2); card([[0, 36], [-34, 4], [-38, -14], [-27, -28], [-12, -28], [0, -16], [12, -28], [27, -28], [38, -14], [34, 4]], c, 4); };
  draw('light', () => { flat(round(0, 0, 62, 60, 24), 'rgba(255,196,110,.22)'); flat(round(0, 0, 50, 48, 22), 'rgba(255,196,110,.28)'); bulb('#FF7FA3'); flat([[-24, -14], [-16, -22], [-10, -20], [-20, -4]], '#FFD6E1'); });
  draw('lightoff', () => bulb('#5B6296'));
  draw('zed', () => card([[-20, -22], [20, -22], [20, -11], [-2, 11], [20, 11], [20, 22], [-20, 22], [-20, 11], [2, -11], [-20, -11]], WHITE, 4));

  /* ---------- socks ---------- */
  const socks = [[RED, WHITE], [YEL, '#6A4BD1'], ['#39B8A6', WHITE], ['#FF7FA3', RED], ['#6A4BD1', YEL], ['#FFD84D', '#FFF3B8']];
  socks.forEach(([c, t], i) => {
    draw('sock' + i, () => at(-8, 0, 1.5, 1.5, () => {
      card([[-13, -34], [13, -34], [13, 8], [36, 20], [37, 34], [26, 40], [-6, 32], [-14, 20]], c, 3); flat([[24, 14], [36, 20], [37, 34], [27, 39.6]], t);
      flat(box(-13, -17, 26, 8, .3), t); card([[-15, -38], [15, -38], [14, -26], [-14, -26]], t, 1.5);
    }));
    draw('tug' + i, () => { // stretched flat between two dogs
      card([[-66, -16], [40, -13], [48, -30], [74, -26], [76, 12], [46, 18], [-66, 14]], c, 5); flat([[56, -28.5], [74, -26], [76, 12], [56, 15.5]], t);
      for (const x of [-34, -6]) flat(box(x, -14.4, 13, 28.8, .3), t); card([[-78, -20], [-56, -19], [-56, 17], [-78, 18]], t, 3);
    });
  });
  draw('gone', () => at(-8, 0, 1.5, 1.5, () => { g.setLineDash([7, 6]); line([[-13, -36], [13, -36], [13, 8], [36, 20], [37, 34], [26, 40], [-6, 32], [-14, 20], [-13, -36]], 3, 'rgba(42,27,74,.35)'); }));
  draw('peg', () => { card([[-13, -40], [13, -41], [11, 40], [-11, 41]], '#C98A56', 5); flat([[-13, -8], [13, -9], [13, 2], [-13, 3]], '#8E5C36'); });

  /* ---------- dinner: everything here stands on y = 45 ---------- */
  const food = (name, fn) => draw(name, () => at(0, 43, 1.5, 1.5, fn));
  food('food0', () => { card([[-31, -10], [31, -10], [27, 2], [-27, 2]], '#D98E3F', 2); card([[-34, -19], [34, -19], [32, -10], [-32, -10]], '#7A4327', 2); card([[-37, -26], [37, -26], [26, -16], [12, -22], [0, -15], [-14, -22], [-28, -15]], '#58B368', 2); card([[-32, -26], [-26, -46], [-8, -54], [10, -54], [27, -46], [33, -26]], '#E8A24E', 2); for (const [x, y] of [[-12, -42], [4, -46], [16, -38]]) flat(round(x, y, 3, 2, 7), '#FFF3DF'); });
  food('food1', () => { card(round(0, -26, 31, 28), '#D99A4E', 3); flat(round(0, -29, 28, 24, 14), '#FF7FA3'); flat(round(0, -27, 10, 9), '#7A4B2A'); [[-17, -36, .5], [-6, -46, 1.4], [14, -42, .2], [19, -24, 1], [-18, -18, 2], [4, -13, .3]].forEach(([x, y, r], i) => { g.save(); g.translate(x, y); g.rotate(r); flat(box(-4, -1.5, 8, 3, 0), [YEL, WHITE, '#1F9BCB'][i % 3]); g.restore(); }); });
  food('food2', () => { card([[-34, -34], [34, -34], [34, 2], [-34, 2]], '#F6DDB4', 3); flat([[-34, -20], [34, -20], [34, -12], [-34, -12]], RED); card([[-37, -46], [37, -46], [37, -30], [24, -24], [12, -31], [0, -23], [-14, -31], [-26, -24], [-37, -31]], '#FFB3C6', 2); card(round(0, -50, 8), RED, 2); });
  food('food3', () => { g.translate(0, -2); g.rotate(-.12); card([[-34, -50], [34, -46], [2, 4]], '#F7C04A', 3); card([[-38, -54], [37, -50], [34, -40], [-34, -44]], '#C9803B', 2); for (const [x, y, r] of [[-9, -32, 7.5], [11, -30, 7], [1, -15, 6]]) card(round(x, y, r), '#D9392F', 1); });
  food('food4', () => { g.translate(-4, -20); g.rotate(-.5); card(box(18, -5, 26, 10, 1), '#FFF3DF', 2); card(round(45, -6, 7), '#FFF3DF', 2); card(round(45, 5, 7), '#FFF3DF', 2); card([[-34, -6], [-22, -24], [4, -22], [26, -6], [26, 6], [4, 20], [-24, 20]], '#B9692F', 3); flat([[-22, -12], [-12, -17], [0, -15], [-14, -7]], '#D98E4F'); });
  food('food5', () => { card([[-38, -34], [38, -34], [26, -8], [0, 2], [-26, -8]], '#3E9A50', 3); flat([[-33, -35], [33, -35], [22, -13], [0, -5], [-22, -13]], '#FF5A6B'); for (const [x, y] of [[-14, -26], [0, -18], [14, -26]]) flat(round(x, y, 2.5, 4, 7), INK); });
  food('bone', () => { g.translate(0, -20); g.rotate(-.25); for (const q of [-1, 1]) for (const p of [-1, 1]) card(round(q * 27, p * 7, 10, 9), '#FFD84D', 3); card(box(-26, -7, 52, 14, 1), '#FFD84D', 3); flat(box(-18, -4, 30, 3, 0), '#FFF3B8'); });
  draw('plate', () => { card(round(0, 40, 62, 11, 18), WHITE, 5); flat(round(0, 39, 40, 6, 16), '#E3E9F2'); });
  draw('crumbs', () => { for (const [x, y, r] of [[-20, 38, 4], [-6, 42, 3], [8, 36, 5], [22, 41, 3.5]]) flat(round(x, y, r, r * .7, 7), '#C98A56'); });
  draw('cloche', () => { // a silver dish cover with somebody under it
    card([...Array.from({length: 15}, (_, i) => [Math.cos(Math.PI + i * Math.PI / 14) * 50, 30 + Math.sin(Math.PI + i * Math.PI / 14) * 66])], '#B9C6D8', 4); card([[-57, 27], [57, 26], [58, 38], [-58, 39]], '#DCE5F0', 4); card(round(0, -42, 9), '#DCE5F0', 3);
    flat([[-36, 6], [-28, -14], [-18, -24], [-14, -20], [-24, -8], [-29, 8]], '#E9F0F8'); flat([[-29, -1], [29, -2], [31, 19], [-31, 20]], INK);
    for (const q of [-1, 1]) { flat(round(q * 13, 9, 8, 8.5, 14), WHITE); flat(round(q * 13 + 1, 10, 4, 4.5, 10), INK); }
  });
  draw('links', () => { for (let i = 0; i < 4; i++) { const x = -57 + i * 38, y = Math.sin((i + .5) / 4 * Math.PI) * 14 - 8; card(round(x, y, 21, 11, 14), '#D9583B', 4); flat(box(x - 10, y - 6, 15, 3.5, 0), '#F08A68'); } });
  for (const k in coats) draw('paw' + k, () => { card(round(0, 0, 14, 10, 11), coats[k].c, 4); for (const x of [-4, 4]) line([[x, 1], [x, 6]], 2, dark(coats[k].c, .7)); });

  /* ---------- odds and ends ---------- */
  draw('toot', () => {
    const c = '#A9D63C'; card(round(-36, 12, 36, 31, 12), c, 6); card(round(37, 14, 34, 28, 12), c, 6); card(round(0, -14, 43, 40, 13), c, 4); flat(round(0, 14, 47, 30, 13), '#BCE255');
    for (const q of [-1, 1]) { card(round(q * 16, -8, 12, 12.5, 14), WHITE, 0); flat(round(q * 16, -9, 5.6, 6, 10), INK); flat([[q * 2, -11], [q * 31, -17], [q * 31, -25], [q * 2, -25]], c); } line([[-13, 20], [-5, 14], [5, 20], [13, 14]], 5);
  });
  draw('heart', () => card([[0, 20], [-20, 1], [-23, -10], [-16, -19], [-7, -19], [0, -11], [7, -19], [16, -19], [23, -10], [20, 1]].map(([a, b]) => [a * 1.7, b * 1.7]), '#FF7FA3', 6));
  draw('bush', () => { card(round(0, 0, 66, 60, 11), '#3E9A50', 7); flat(round(-13, -14, 35, 30, 9), '#58B368'); });
  draw('hand', () => { g.translate(-8, -58); g.rotate(-.3); card([[-8, 0], [-6, -7], [4, -8], [9, -2], [11, 34], [36, 40], [46, 54], [42, 92], [4, 96], [-14, 70], [-26, 50], [-18, 44], [-6, 54]], '#FBD0A6', 4); card([[2, 92], [44, 88], [48, 112], [4, 118]], RED, 4); card(box(0, 84, 46, 12, 2), WHITE, 2); });
  out.SIZE = SIZE; out.sockColours = socks.map(s => s[0]);
  return out;
};
