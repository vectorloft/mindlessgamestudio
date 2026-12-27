// Every picture in Tap Wrap, drawn as pieces of cut card. Each toy is about 90 units across and stands on y = 45.
// makeArt(scale) returns a canvas for each name, 180 units square, with 0,0 in the middle.
window.makeArt = scale => {
  'use strict';
  const INK = '#2A1B4A', RED = '#EE2D55', YEL = '#FFC526', WHITE = '#FFFFFF', ORG = '#F56A2A', GRN = '#58B368', PINK = '#F59AB5', TAU = Math.PI * 2;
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
  const star = (x, y, r) => Array.from({length: 10}, (_, i) => { const a = -Math.PI / 2 + i * TAU / 10, k = i % 2 ? r * .45 : r; return [x + Math.cos(a) * k, y + Math.sin(a) * k]; });
  function eyes(x, y, gap, r, lookX, lid, lidCol, mad) {
    for (const q of [-1, 1]) {
      const ex = x + q * gap;
      card(round(ex, y, r, r * 1.08, 14), WHITE, 0);
      flat(round(ex + lookX * r * .4, y + r * .08, r * .48, r * .52, 10), INK);
      const l = mad ? .45 : lid, a = r * (1 - l * (q < 0 ? .9 : 2)), b = r * (1 - l * (q < 0 ? 2 : .9));
      card([[ex - r * 1.2, y - r * 1.3], [ex + r * 1.2, y - r * 1.3], [ex + r * 1.2, y - b], [ex - r * 1.2, y - a]], lidCol, 0);
    }
  }
  function draw(name, fn) {
    const c = document.createElement('canvas'); c.width = c.height = SIZE * scale; g = c.getContext('2d');
    g.setTransform(scale, 0, 0, scale, SIZE / 2 * scale, SIZE / 2 * scale); seed = 7 + name.length * 31; fn(); out[name] = c;
  }

  /* ---------- toys ---------- */
  const toys = {
    duck(m) {
      for (const x of [-18, 20]) card(round(x, 40, 10), INK); for (const x of [-18, 20]) flat(round(x, 40, 4), YEL);
      card([[-46, -6], [-28, 2], [30, -2], [42, 14], [30, 34], [-26, 34], [-42, 18]], YEL);
      card([[-22, 8], [10, 4], [4, 24], [-14, 24]], '#F2A71B', 2);
      card(round(18, -24, 25, 24), '#FFD24D'); card([[36, -24], [62, -19], [58, -10], [34, -10]], ORG);
      eyes(20, -30, 9, 8.5, .7, .15, '#F2B52B', m);
    },
    robot(m) {
      card(box(-24, 26, 14, 20), INK); card(box(10, 26, 14, 20), INK); card(box(-42, -4, 13, 28), '#8FA3B8'); card(box(29, -4, 13, 28), '#8FA3B8');
      card(box(-30, -10, 60, 42), '#4CC0C9'); card(box(-18, 2, 36, 18), '#E9F7F5', 0);
      flat(round(-9, 11, 4), RED); flat(round(2, 11, 4), YEL); flat(round(12, 11, 4), GRN);
      card(box(-2, -66, 4, 14, 0), INK, 0); card(round(0, -68, 6), RED, 2); card(box(-27, -54, 54, 42), '#6BD3D8');
      eyes(0, -36, 12, 9.5, .6, .2, '#4CC0C9', m); flat([[-10, -20], [10, -21], [8, -17], [-8, -16]], INK);
    },
    teddy(m) {
      card(round(-22, 38, 14, 11), '#8A4F2A'); card(round(22, 38, 14, 11), '#8A4F2A'); card(round(-34, 6, 10, 16), '#A9683A'); card(round(34, 6, 10, 16), '#A9683A');
      card(round(0, 16, 31, 29), '#B87443'); card(round(0, 20, 18, 17), '#F0C795', 0);
      card(round(-24, -50, 12), '#8A4F2A'); card(round(24, -50, 12), '#8A4F2A'); card(round(0, -28, 33, 29), '#C9834F'); card(round(0, -17, 15, 11), '#F0C795', 0);
      flat([[-6, -23], [6, -23], [0, -15]], INK); eyes(0, -34, 12, 8.5, .6, .15, '#A9683A', m);
      card([[-15, -3], [0, 1], [-15, 8]], RED, 1); card([[15, -3], [0, 1], [15, 8]], RED, 1);
    },
    car(m) {
      card([[-52, 6], [-44, -12], [-26, -14], [-14, -36], [20, -36], [32, -14], [52, -8], [54, 26], [-52, 28]], RED);
      card([[-16, -14], [-8, -29], [15, -29], [23, -14]], '#D8F1FA', 0);
      for (const x of [-28, 30]) card(round(x, 29, 15), INK); for (const x of [-28, 30]) flat(round(x, 29, 6), '#C9C3D6');
      eyes(24, 3, 11, 9, .6, .2, '#C41F43', m); card(box(-50, 2, 26, 7, 1), YEL, 0);
    },
    dino(m) {
      card([[-30, 20], [-62, 6], [-34, 36]], '#3E9A50'); card(box(-22, 26, 15, 20), '#3E9A50'); card(box(8, 26, 15, 20), '#3E9A50');
      for (let i = 0; i < 3; i++) card([[-32 - i, 20 - i * 22], [-46, 6 - i * 22], [-24, 2 - i * 22]], YEL, 1);
      card([[-26, -40], [14, -42], [26, -10], [28, 32], [-30, 34], [-34, 0]], '#63C173'); card(round(4, 14, 16, 16), '#D7F0B8', 0);
      card([[-22, -66], [22, -68], [52, -48], [50, -26], [0, -24], [-26, -34]], '#6FCE80'); eyes(4, -53, 10, 9.5, .6, .15, '#4FAE60', m);
      flat([[22, -32], [27, -24], [32, -32], [37, -25], [42, -33], [47, -28], [50, -36]], WHITE); card([[24, 0], [42, 2], [40, 9], [24, 9]], '#4FAE60', 1);
    },
    engine(m) {
      card(box(-46, -46, 34, 66), '#1F9BCB'); card(box(-39, -37, 20, 20, 1), '#FFF0B8', 0); card(box(-52, -54, 46, 11), '#17739A');
      card(box(-14, -14, 60, 36), '#2BB3A3'); card(box(20, -40, 14, 28, 1), INK); card(box(15, -48, 24, 11), YEL); card([[44, 12], [60, 30], [44, 30]], YEL, 2);
      card(box(-50, 16, 98, 12), '#17739A');
      for (const x of [-32, 0, 30]) card(round(x, 34, 12), INK); for (const x of [-32, 0, 30]) flat(round(x, 34, 5), YEL);
      eyes(20, 1, 11, 9, .6, .2, '#21907F', m);
    },
    wagon(m) {
      card(box(-22, -34, 22, 20), PINK); card(box(4, -30, 20, 18), YEL); card([[-44, -14], [44, -16], [38, 24], [-38, 26]], ORG); card(box(-48, -18, 96, 9), '#C94F18', 2);
      card(box(40, 8, 20, 7, 1), INK, 1); for (const x of [-24, 24]) card(round(x, 34, 12), INK); for (const x of [-24, 24]) flat(round(x, 34, 5), YEL);
      eyes(0, 5, 12, 9, .6, .2, '#C94F18', m);
    },
    jack(m) {
      card(box(-32, -2, 64, 47), '#6A4BD1'); flat(star(0, 24, 15), YEL); card(box(-36, -8, 72, 11), '#8C70E6', 2);
      for (let i = 0; i < 3; i++) card([[-13, -12 - i * 6], [13, -15 - i * 6], [13, -11 - i * 6], [-13, -8 - i * 6]], '#C9C3D6', 1);
      card([[-24, -56], [-30, -84], [-6, -66], [2, -88], [12, -66], [32, -82], [24, -54]], RED); for (const [x, y] of [[-30, -84], [2, -87], [32, -82]]) card(round(x, y, 5, 5, 9), YEL, 1);
      card(round(0, -44, 26, 22), '#FFE3C4'); eyes(0, -48, 11, 8.5, .6, .2, '#F2BE8E', m); card(round(0, -37, 5, 5, 9), RED, 1); flat([[-12, -31], [12, -32], [6, -26], [-6, -26]], INK);
    },
    penguin(m) {
      for (const d of [-1, 1]) { at(d < 0 ? -14 : 16, 42, 1, penguinFoot); at(d * 30, -8, d, penguinWing); }
      penguinBody(m);
    },
    snowkid(m) {
      const s = '#F4FAFE';
      g.strokeStyle = '#8A5630'; g.lineWidth = 5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 24, 4); g.lineTo(d * 50, -14); g.moveTo(d * 41, -8); g.lineTo(d * 52, -3); g.stroke(); }
      card(round(0, 20, 33, 26, 18), s, 4); card(round(0, -24, 27, 25, 18), s, 4);
      flat(round(0, 14, 3.5, 3.5, 8), INK); flat(round(0, 28, 3.5, 3.5, 8), INK);
      card([[-26, -8], [26, -10], [27, 1], [-26, 3]], '#2BA46A', 2); card([[10, -2], [23, -3], [25, 20], [12, 21]], '#2BA46A', 2);
      card([[-24, -42], [-17, -62], [2, -72], [20, -62], [25, -43]], RED); card([[-28, -46], [28, -48], [28, -37], [-28, -35]], WHITE, 2); card(round(2, -73, 7, 7, 10), WHITE, 2);
      eyes(2, -28, 11, 8, .5, .1, s, m); card([[2, -21], [33, -14], [2, -11]], ORG, 2);
    },
    snowman(m) {
      const s = '#F4FAFE';
      g.strokeStyle = '#8A5630'; g.lineWidth = 5; g.lineCap = 'round'; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(d * 24, -8); g.lineTo(d * 54, -30); g.moveTo(d * 44, -23); g.lineTo(d * 56, -18); g.stroke(); }
      card(round(0, 20, 38, 28, 20), s, 4); card(round(0, -12, 28, 22, 18), s, 4); card(round(0, -40, 23, 20, 18), s, 4);
      for (const y of [-14, -4, 10, 22]) flat(round(0, y, 3, 3, 8), INK);
      card([[-24, -29], [24, -31], [25, -21], [-24, -19]], RED, 2); card([[8, -23], [20, -24], [22, 0], [10, 1]], RED, 2);
      card([[-17, -84], [17, -85], [18, -57], [-18, -56]], INK); card([[-18, -66], [18, -67], [18, -59], [-18, -58]], YEL, 0); card([[-28, -59], [28, -61], [28, -54], [-28, -52]], INK, 2);
      eyes(1, -44, 9, 7, .4, .1, s, m); card([[1, -38], [28, -32], [1, -29]], ORG, 2);
      if (m) { flat([[-16, -52], [-3, -47], [-4, -44], [-17, -49]], INK); flat([[18, -53], [6, -47], [7, -44], [19, -50]], INK); }
    },
    mouse(m) { g.save(); g.translate(-14, -14); mouseKey(); g.restore(); mouseBody(m); },
    sleigh(m) {
      for (const [x, y, w, h, c, r] of [[-22, -52, 26, 22, '#6A4BD1', YEL], [-44, -34, 28, 26, '#1F9BCB', WHITE], [-14, -34, 30, 28, YEL, RED], [18, -30, 24, 24, GRN, WHITE]]) {
        card(box(x, y, w, h), c); flat(box(x + w / 2 - 2.5, y, 5, h, 0), r); card([[x + w / 2, y + 1], [x + w / 2 - 9, y - 7], [x + w / 2 - 9, y + 2]], r, 1); card([[x + w / 2, y + 1], [x + w / 2 + 9, y - 7], [x + w / 2 + 9, y + 2]], r, 1);
      }
      for (const x of [-38, -2, 32]) card(box(x - 3, 20, 6, 20, 0), YEL, 1);
      card([[-64, 36], [48, 36], [60, 22], [66, 27], [54, 44], [-64, 44]], YEL);
      card([[-62, -18], [-34, -21], [-22, -9], [26, -10], [44, -30], [60, -27], [48, 26], [-52, 28]], RED, 5);
      flat([[-57, -13], [-36, -16], [-25, -4], [28, -5], [46, -24], [53, -22], [47, 0], [-54, 1]], '#C41F43');
      eyes(8, 10, 13, 10.5, .5, .35, '#A91C3C', m);
    },
    sub(m) { g.save(); g.translate(-52, 14); subProp(); g.restore(); subBody(m); },
    alien(m) { for (const d of [-1, 1]) at(d * 13, 38, d, alienFoot); for (const d of [-1, 1]) { g.save(); g.translate(d * 22, 2); g.scale(d, 1); g.rotate(-.5); alienArm(); g.restore(); } alienBody(); for (const d of [-1, 1]) { g.save(); g.translate(d * 11, -40); g.scale(d, 1); g.rotate(.16); alienFeeler(); g.restore(); } g.save(); g.translate(0, -22); alienHead(m); g.restore(); },
    ufo(m) { g.save(); g.translate(0, -20); ufoGlass(); g.scale(.74, .74); alienHead(m); g.restore(); g.save(); g.translate(0, -20); ufoShine(); g.restore(); ufoHull(); for (let i = -3; i < 4; i++) flat(round(i * 16, 16 - Math.abs(i) * 1.4, 4.5, 4.5, 10), i % 2 ? YEL : '#F0788C'); },
    mama(m) { mamaBody(); g.save(); g.translate(-22, 8); mamaWing(); g.restore(); g.save(); g.translate(12, -6); mamaHead(m); g.restore(); },
    nut(m) {
      card(box(-20, 20, 16, 24), WHITE); card(box(4, 20, 16, 24), WHITE); card(box(-23, 36, 20, 10), INK); card(box(3, 36, 20, 10), INK);
      card(box(-40, -14, 13, 34), '#C41F43'); card(box(27, -14, 13, 34), '#C41F43'); card(round(-34, 23, 7, 7, 10), '#FBD0A6', 2); card(round(34, 23, 7, 7, 10), '#FBD0A6', 2);
      card(box(-28, -18, 56, 42), RED); card(box(-30, 10, 60, 8, 1), INK, 0); card(box(-6, 9, 12, 10, 1), YEL, 1); for (const y of [-10, 0]) for (const x of [-12, 12]) flat(round(x, y, 3, 3, 8), YEL);
      card(box(-42, -20, 20, 9), YEL, 2); card(box(22, -20, 20, 9), YEL, 2);
      card(box(-25, -56, 50, 38), '#FBD0A6'); card(box(-30, -86, 60, 32), INK); card(box(-34, -58, 68, 8, 1), YEL, 2); card(star(0, -71, 10), YEL, 1);
      eyes(0, -42, 11, 8.5, .4, .3, '#E0A878', m); card([[-20, -31], [0, -35], [20, -31], [12, -27], [0, -30], [-12, -27]], WHITE, 1); card(box(-14, -27, 28, 9, 1), WHITE, 1);
      for (const x of [-7, 0, 7]) flat(box(x - .8, -27, 1.6, 9, 0), INK); card([[-16, -17], [16, -17], [0, -4]], WHITE, 1);
    }
  };
  /* ---------- the penguin in pieces, so it can waddle, flap, dive and slide ---------- */
  function at(x, y, flip, fn) { g.save(); g.translate(x, y); g.scale(flip, 1); fn(); g.restore(); }
  function penguinFoot() { card(round(0, 0, 14, 7), ORG); }
  function penguinWing() { card([[-3, -3], [5, -4], [21, 25], [14, 34], [-4, 22]], '#2E3A66'); } // hinged at the shoulder
  function penguinBody(m) {
    card(round(0, 0, 33, 41, 20), '#3B4A80'); card(round(4, 12, 23, 27, 18), WHITE, 0);
    card(round(-6, -22, 13, 13, 14), WHITE, 0); card(round(14, -22, 13, 13, 14), WHITE, 0);
    eyes(4, -23, 10, 8.5, .6, .15, '#3B4A80', m); card([[-2, -14], [24, -9], [0, -3]], ORG, 2);
    card([[-30, 0], [31, -3], [32, 8], [-30, 11]], RED, 2); card([[-24, 6], [-10, 6], [-12, 28], [-25, 27]], RED, 2);
  }
  function mouseKey() { // sticks up out of its back and turns
    card(box(-3, -8, 6, 24, 0), '#D79A12', 1);
    for (const d of [-1, 1]) { card(round(d * 11, -17, 11, 10, 12), YEL); flat(round(d * 11, -17, 5, 4.5, 10), '#B97F0C'); }
  }
  function mouseBody(m) {
    g.strokeStyle = '#D9688C'; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.moveTo(-34, 24); g.quadraticCurveTo(-52, 30, -54, 14); g.quadraticCurveTo(-56, 2, -66, 6); g.stroke();
    card(round(-4, -16, 13, 14, 14), '#E27C9E');
    card([[-38, 34], [-39, 12], [-28, -5], [-8, -14], [14, -10], [36, 6], [55, 27], [46, 35]], PINK, 4);
    card(round(12, -15, 15, 16, 16), PINK); flat(round(13, -14, 9, 10, 14), '#E27C9E');
    for (const x of [-20, 24]) { card(round(x, 37, 10, 9, 14), INK, 1); flat(round(x, 37, 4, 4, 8), YEL); }
    eyes(25, 7, 9.5, 8, .6, .1, '#E27C9E', m); card(round(55, 25, 6, 6, 10), RED, 2);
  }
  draw('mouseKey', mouseKey); for (const m of [false, true]) draw('mouseBody' + (m ? 'Mad' : ''), () => mouseBody(m));
  function subProp() { card([[-4, -20], [4, -18], [6, 0], [4, 18], [-4, 20], [-6, 0]], YEL, 1); }
  function subBody(m) { // the periscope is what shows when it dives
    card(box(6, -66, 8, 36, 0), '#C9502A', 2); card(box(6, -70, 24, 11, 1), '#C9502A', 2); flat(round(29, -64, 4, 5, 10), '#BFEAF7');
    card([[-22, -10], [-18, -35], [16, -36], [22, -10]], '#C9502A'); flat(round(-3, -22, 6, 6, 12), '#BFEAF7');
    card([[-46, 30], [-52, 12], [-43, -6], [-20, -15], [26, -15], [47, -5], [55, 12], [47, 30], [24, 40], [-24, 40]], ORG, 4);
    flat([[-49, 14], [54, 13], [52, 20], [-49, 21]], '#FFC526');
    card(round(8, 6, 14, 14), '#C9502A', 0); card(round(34, 6, 14, 14), '#C9502A', 0); eyes(21, 6, 13, 10, .6, .1, '#C9502A', m);
  }
  function mamaBody() { card([[-56, -14], [-32, 0], [30, -4], [50, 14], [38, 38], [-30, 38], [-52, 18]], YEL, 4); }
  function mamaWing() { card([[-6, -4], [32, -6], [26, 16], [4, 20], [-14, 8]], '#F2A71B'); } // hinged at the front of the back
  function mamaHead(m) { // hinged at the neck
    card(round(6, -20, 28, 27, 20), '#FFD24D'); card([[26, -20], [56, -15], [52, -5], [24, -4]], ORG); flat([[26, -13], [53, -11], [52, -9], [26, -10]], '#C9502A');
    eyes(9, -23, 10.5, 9.5, .6, .15, '#F2B52B', m); g.strokeStyle = INK; g.lineWidth = 2.6; g.lineCap = 'round';
    for (const x of [-9, -5, 20, 25]) { g.beginPath(); g.moveTo(x, -31); g.lineTo(x + (x < 5 ? -4 : 4), -36); g.stroke(); }
    card([[-24, -35], [-25, -50], [-13, -63], [7, -68], [26, -62], [37, -48], [35, -35]], '#F59AB5'); for (const [x, y] of [[-13, -49], [3, -57], [20, -52], [4, -43], [28, -42]]) flat(round(x, y, 3.6, 3.6, 9), WHITE);
    card(Array.from({length: 22}, (_, i) => i < 11 ? [-28 + i * 6.8, -40 + (i % 2) * 3] : [-28 + (21 - i) * 6.8, -31 - (i % 2) * 3]), WHITE, 1);
  }
  /* ---------- the alien and its flying saucer, in pieces ---------- */
  function alienFoot() { card(round(0, 0, 11, 8, 14), '#4FAE60'); }
  function alienArm() { card([[-3, -5], [6, -6], [25, -3], [29, 4], [23, 9], [0, 7]], '#6FCE80', 2); card(round(27, 3, 7, 7, 10), '#8BE097', 2); } // hinged at the shoulder
  function alienFeeler() { card([[-2.5, 2], [2.5, 2], [3, -20], [-1, -20]], '#4FAE60', 1); card(round(1, -24, 7, 7, 12), YEL, 2); }
  function alienBody() { card(round(0, 13, 26, 29, 18), '#6FCE80'); card(round(0, 20, 15, 16, 16), '#C9F2B8', 0); }
  function alienHead(m) {
    card(round(0, 0, 35, 25, 20), '#8BE097', 4);
    for (const x of [-17, 17, 0]) { card(round(x, x ? -1 : -4, 9, 9.5, 14), WHITE, 0); flat(round(x + 2.5, x ? 0 : -3, 4.3, 4.7, 10), INK); }
    if (m) card([[-29, -16], [29, -16], [28, -9], [9, -7], [0, -4], [-9, -7], [-28, -9]], '#6FCE80', 1);
    m ? flat([[-8, 17], [0, 13], [8, 17], [6, 19], [0, 16], [-6, 19]], INK) : flat([[-10, 12], [10, 12], [5, 18], [-5, 18]], INK);
  }
  function ufoGlass() { card(round(0, 0, 36, 34, 22), '#8FD3EC', 0); }
  function ufoShine() { flat([[-27, -8], [-17, -23], [-9, -27], [-19, -7]], 'rgba(255,255,255,.75)'); }
  function ufoHull() {
    card([[-24, 30], [24, 30], [17, 40], [-17, 40]], '#4B3F92', 2);
    card(round(0, 15, 68, 19, 28), '#7B5CE0', 6); flat(round(0, 9, 62, 11.5, 28), '#A189F2'); flat(round(0, 5, 38, 6, 24), '#5A3DBB');
  }
  for (const [n, fn] of Object.entries({alienFoot, alienArm, alienFeeler, alienBody, ufoGlass, ufoShine, ufoHull})) draw(n, fn);
  for (const m of [false, true]) draw('alienHead' + (m ? 'Mad' : ''), () => alienHead(m));
  draw('subProp', subProp); draw('mamaBody', mamaBody); draw('mamaWing', mamaWing);
  for (const m of [false, true]) { draw('subBody' + (m ? 'Mad' : ''), () => subBody(m)); draw('mamaHead' + (m ? 'Mad' : ''), () => mamaHead(m)); }
  function penguinSlide(m) { // flat on its belly, heading right, chin up
    card(round(-49, 26, 13, 6), ORG, 2); card(round(-45, 35, 13, 6), ORG, 2);
    card(round(-7, 20, 44, 23, 22), '#3B4A80'); card(round(0, 31, 34, 11, 18), WHITE, 0);
    card(round(28, -2, 25, 24, 18), '#3B4A80'); card(round(24, -5, 12, 12, 14), WHITE, 0); card(round(42, -5, 11, 12, 14), WHITE, 0);
    eyes(34, -6, 9, 8, .7, .1, '#3B4A80', m); card([[36, 3], [66, 7], [37, 14]], ORG, 2);
    card([[-46, 0], [-20, 3], [-18, 12], [-49, 13]], RED, 2); card([[-22, 1], [6, 12], [22, 19], [18, 28], [-2, 24], [-24, 12]], RED, 2);
  }
  draw('penguinFoot', penguinFoot); draw('penguinWing', penguinWing);
  for (const m of [false, true]) { draw('penguinBody' + (m ? 'Mad' : ''), () => penguinBody(m)); draw('penguinSlide' + (m ? 'Mad' : ''), () => penguinSlide(m)); }

  for (const k in toys) { draw(k, () => toys[k](false)); draw(k + 'Mad', () => toys[k](true)); }

  /* ---------- the cat ---------- */
  function catHead(x, y, m) {
    g.save(); g.translate(x - 29, y + 28);
    card([[4, -42], [4, -68], [22, -50]], '#5C5175'); card([[34, -50], [54, -68], [54, -42]], '#5C5175'); flat([[8, -46], [8, -59], [17, -50]], '#F59AB5'); flat([[40, -50], [50, -59], [50, -46]], '#F59AB5');
    card(round(29, -28, 30, 25), '#6B5F88'); card(round(29, -17, 12, 8), WHITE, 0); flat([[25, -23], [33, -23], [29, -18]], '#F59AB5');
    for (const q of [-1, 1]) {
      card(round(29 + q * 12, -33, 9.5, 10), '#D9F05A', 0); flat(round(29 + q * 12, -32, m ? 1.8 : 3, 8, 8), INK);
      const ex = 29 + q * 12, a = m && q > 0 ? -29 : -38, b = m && q < 0 ? -29 : -38; card([[ex - 11, -47], [ex + 11, -47], [ex + 11, m ? b - (q > 0 ? 6 : 0) : b], [ex - 11, m ? a - (q < 0 ? 6 : 0) : a]], '#5C5175', 0);
    }
    g.restore();
  }
  for (const f of [0, 1]) draw('cat' + f, () => {
    const s = f ? 5 : -3, tail = f ? 6 : 0;
    card([[-36, 18], [-66 + tail, -10], [-62 + tail, -44], [-50 + tail, -42], [-50 + tail, -14], [-26, 2]], '#4A4060');
    card(box(-32 + s, 22, 11, 24), '#4A4060'); card(box(-12 - s, 24, 11, 22), '#4A4060'); card(box(12 + s, 24, 11, 22), '#4A4060');
    card([[-38, -4], [26, -8], [32, 28], [-36, 32]], '#5C5175'); card(round(18 + s, 44, 8, 5), WHITE, 0); catHead(29, -28, false);
  });

  /* ---------- the cat at bath time, sitting in a swim ring, in pieces ---------- */
  const RING = {x: 62, y: 23, ix: 33, iy: 10, h: 13}; // outer and inner size, and how tall the tube is
  function ringBand(from, to, drop) { // a slice of the ring between two angles
    const n = 26, at = (i, rx, ry, dy) => { const q = from + (to - from) * i / n; return [Math.cos(q) * rx, 24 + Math.sin(q) * ry + dy]; }, ids = Array.from({length: n + 1}, (_, i) => i);
    return [...ids.map(i => at(i, RING.x, RING.y, drop)), ...ids.reverse().map(i => at(i, RING.ix, RING.iy, 0))];
  }
  function ringPart(from, to, front) {
    if (front) card(ringBand(from - .02, to + .02, RING.h), dark(RED, .8), 3); // the side of the tube, in shade
    card(ringBand(from, to, 0), RED, front ? 0 : 3, front);
    for (let i = 0; i < 4; i++) { const q = from + (to - from) * (i + .28) / 4, w = (to - from) * .115; if (front) flat(ringBand(q, q + w, RING.h), '#D9D3E6'); flat(ringBand(q, q + w, 0), WHITE); }
    if (front) { const n = 9, p = []; for (let i = 0; i <= n; i++) { const q = 1.95 + i * .1; p.push([Math.cos(q) * 50, 21 + Math.sin(q) * 17]); } for (let i = n; i >= 0; i--) { const q = 1.95 + i * .1; p.push([Math.cos(q) * 46, 20 + Math.sin(q) * 14.5]); } flat(p, 'rgba(255,255,255,.75)'); }
  }
  draw('ringBack', () => ringPart(Math.PI, TAU, false)); draw('ringFront', () => ringPart(0, Math.PI, true));
  draw('catChest', () => { card([[-27, 34], [-26, 2], [-15, -18], [15, -18], [26, 2], [27, 34]], '#5C5175'); card([[-9, -10], [11, -10], [15, 16], [2, 27], [-12, 16]], WHITE, 0); });
  draw('catTail', () => { g.strokeStyle = '#4A4060'; g.lineWidth = 11; g.lineCap = g.lineJoin = 'round'; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(-20, -8, -18, -34); g.quadraticCurveTo(-17, -50, -6, -52); g.stroke(); }); // hinged where it meets the cat
  draw('catArm', () => { card([[-7, -3], [7, -3], [8, 22], [-8, 22]], '#6B5F88', 2); card(round(0, 24, 10, 8, 14), WHITE, 2); }); // hinged at the shoulder
  for (const m of [false, true]) draw('catFace' + (m ? 'Mad' : ''), () => catHead(0, 0, m));

  /* ---------- wrapping paper ---------- */
  const papers = [['#1F9BCB', 'stripe', WHITE, YEL], [YEL, 'zig', '#FF9A3C', RED], ['#6A4BD1', 'dot', '#B9A4F5', YEL], [RED, 'stripe', '#FF7D97', WHITE], [GRN, 'tree', '#D9F5C0', RED]];
  function pattern(p, [col, kind, c2]) {
    card(p, col, 5); g.save(); trace(p); g.clip(); g.fillStyle = g.strokeStyle = c2;
    if (kind === 'stripe') for (let x = -170; x < 130; x += 26) flat([[x, 70], [x + 80, -90], [x + 92, -90], [x + 12, 70]], c2);
    if (kind === 'dot') for (let y = -80, k = 0; y < 70; y += 17, k++) for (let x = -80; x < 80; x += 24) flat(round(x + (k % 2) * 12, y, 4.6, 4.6, 8), c2);
    if (kind === 'tree') for (let y = -84, k = 0; y < 70; y += 24, k++) for (let x = -80; x < 90; x += 30) { const a = x + (k % 2) * 15; flat([[a, y], [a + 8, y + 14], [a - 8, y + 14]], c2); }
    if (kind === 'zig') { g.lineWidth = 5; for (let y = -80; y < 80; y += 22) { g.beginPath(); for (let x = -80, u = 0; x <= 80; x += 6, u++) g.lineTo(x, y - (u % 2) * 7); g.stroke(); } }
    g.restore();
  }
  function bow(x, y, s, c) {
    g.save(); g.translate(x, y); g.scale(s, s);
    card([[0, 0], [-14, 26], [-4, 24], [2, 30], [4, 4]], dark(c, .88), 2); card([[0, 0], [16, 24], [7, 24], [2, 30], [-2, 4]], dark(c, .88), 2);
    card([[0, 0], [-30, -19], [-35, 3], [-25, 14]], c); card([[0, 0], [30, -19], [35, 3], [25, 14]], c);
    flat([[-6, -1], [-25, -11], [-26, 3]], dark(c)); flat([[6, -1], [25, -11], [26, 3]], dark(c)); card(round(0, 0, 9, 9, 8), c); g.restore();
  }
  const feet = () => { card([[-24, 38], [-10, 38], [-12, 54], [-30, 54]], INK, 2); card([[10, 38], [24, 38], [30, 54], [12, 54]], INK, 2); };
  papers.forEach((p, i) => {
    const front = () => box(-42, -26, 84, 71, 3);
    draw('half' + i, () => { // paper round the middle, head still out
      pattern([[-44, -6], [-26, 3], [-10, -7], [8, 4], [26, -6], [46, 2], [43, 46], [-42, 47]], p);
      card([[-52, 4], [-32, -6], [-24, 10], [-46, 18]], p[0], 2); card([[52, 0], [34, -8], [26, 10], [46, 18]], p[0], 2);
    });
    draw('taped' + i, () => { // all boxed up, except for the eyes and feet
      feet(); pattern(front(), p); flat([[-30, -12], [31, -15], [28, 10], [-28, 11]], INK); eyes(3, -1, 13, 9, .5, .3, '#4B3A78', true);
      for (const [x, y, r] of [[-30, 28, -.5], [28, 30, .4]]) { g.save(); g.translate(x, y); g.rotate(r); g.globalAlpha = .8; card(box(-13, -4.5, 26, 9, 1), '#FFF6D8', 1); g.restore(); }
    });
    draw('gift' + i, () => { pattern(front(), p); card(box(-6, -26, 12, 71, 1), p[3], 0); card(box(-42, 5, 84, 11, 1), p[3], 0); bow(0, -29, .9, p[3]); });
    draw('catbox' + i, () => { catHead(0, -32, true); pattern(box(-42, -14, 84, 59, 3), p); card(box(-6, -14, 12, 59, 1), p[3], 0); bow(0, -2, .7, p[3]); });
  });

  /* ---------- bits and pieces ---------- */
  draw('heart', () => card([[0, 34], [-36, -2], [-36, -22], [-20, -34], [-6, -30], [0, -20], [6, -30], [20, -34], [36, -22], [36, -2]], RED, 7));
  draw('heartGone', () => card([[0, 34], [-36, -2], [-36, -22], [-20, -34], [-6, -30], [0, -20], [6, -30], [20, -34], [36, -22], [36, -2]], '#D3B98B', 3));
  draw('hand', () => { g.translate(-8, -58); g.rotate(-.3); card([[-8, 0], [-6, -7], [4, -8], [9, -2], [11, 34], [36, 40], [46, 54], [42, 92], [4, 96], [-14, 70], [-26, 50], [-18, 44], [-6, 54]], '#FBD0A6', 4); card([[2, 92], [44, 88], [48, 112], [4, 118]], RED, 4); card(box(0, 84, 46, 12, 2), WHITE, 2); });
  draw('flap', () => card([[-44, 0], [44, 0], [36, 44], [-36, 44]], '#C97B45', 3)); // hinged along y = 0

  /* ---------- the title: a present with something in it ---------- */
  draw('lid', () => { pattern([[-88, -8], [87, -11], [88, 14], [-87, 16]], papers[0]); card(box(-9, -10, 18, 25, 1), YEL, 0); bow(0, -21, 1.35, YEL); });
  // where each face is, for the eyes that shine in the dark: x, y, gap, size
  out.faces = {alien: [0, -24, 17, 9], ufo: [0, -22, 13, 8], duck: [20, -30, 9, 8.5], robot: [0, -36, 12, 9.5], teddy: [0, -34, 12, 8.5], car: [24, 3, 11, 9], dino: [4, -53, 10, 9.5], engine: [20, 1, 11, 9], wagon: [0, 5, 12, 9], jack: [0, -48, 11, 8.5], nut: [0, -42, 11, 8.5], mouse: [25, 7, 9.5, 8], sleigh: [8, 10, 13, 10.5], sub: [21, 6, 13, 10], mama: [21, -29, 10.5, 9.5], cat: [29, -33, 12, 10], taped: [3, -1, 13, 9]};
  out.papers = papers; out.SIZE = SIZE;
  return out;
};
