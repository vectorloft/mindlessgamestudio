// Every picture in Sock Bandits, drawn as pieces of cut card. Each Frenchie is about 100 units across and stands on y = 45.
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
