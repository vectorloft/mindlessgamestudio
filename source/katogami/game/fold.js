// Real paper folding. A square starts flat; each step drags the point `from` onto the point `to`, and everything on that side of the crease turns over with it.
// makeFold(who) keeps the paper; draw it with .draw(ctx, turn), where turn goes from 0 (flat) to 1 (folded).
(() => {
'use strict';
const SQUARE = [[0,-100],[100,0],[0,100],[-100,0]];
// front and back: the two sides of the paper. up: which side starts on top. A step with only:'last' folds just the piece that moved in the step before
const PAPER = {
  kat:   {front:'#2E2A31', back:'#C9302B', up:0, steps:[{from:[0,100],to:[0,-100]},{from:[0,-100],to:[0,-6]},{from:[-100,0],to:[-47,-72]},{from:[100,0],to:[47,-72]}]},
  sora:  {front:'#F6E9D2', back:'#E3BE7C', up:1, steps:[{from:[-100,0],to:[0,-41]},{from:[100,0],to:[0,-41]},{from:[0,100],to:[44,-140]},{from:[44,-140],to:[84,-104],only:'last'}]},
  mochi: {front:'#7DB33A', back:'#F1DDB8', up:1, steps:[{from:[0,-100],to:[0,14]},{from:[0,100],to:[0,-4]},{from:[-100,0],to:[-48,-26]},{from:[100,0],to:[48,-26]}]},
  kiko:  {front:'#DF6423', back:'#F3DDBC', up:0, steps:[{from:[0,100],to:[0,-100]},{from:[0,-100],to:[0,-26]},{from:[-100,0],to:[-32,-96]},{from:[100,0],to:[32,-96]}]},
  hoot:  {front:'#6B4A40', back:'#EBD3AC', up:1, steps:[{from:[-100,0],to:[-8,0]},{from:[100,0],to:[8,0]},{from:[0,-100],to:[0,-4]},{from:[0,100],to:[0,34]}]},
  yuki:  {front:'#F7ECDE', back:'#4F7DBE', up:0, steps:[{from:[0,100],to:[0,-100]},{from:[0,0],to:[0,-34]},{from:[-83,-17],to:[-18,-112]},{from:[83,-17],to:[18,-112]},{from:[0,-100],to:[0,-44]}]}
};
const tint = (c, k) => { const v = [1,3,5].map(i => parseInt(c.substr(i, 2), 16)); return `rgb(${v.map(x => Math.round(k > 1 ? x + (255 - x) * (k - 1) : x * k)).join()})`; };
function cut(p, side) { // the part of a shape where side(point) >= 0
  const out = []; p.forEach((a, i) => { const b = p[(i + 1) % p.length], A = side(a), B = side(b); if (A >= 0) out.push(a); if (A > 1e-6 && B < -1e-6 || A < -1e-6 && B > 1e-6) { const t = A / (A - B); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } });
  let area = 0; out.forEach((a, i) => { const b = out[(i + 1) % out.length]; area += a[0] * b[1] - a[1] * b[0]; }); return out.length > 2 && Math.abs(area) > 1 ? out : null;
}
window.PAPER = PAPER;
window.makeFold = who => {
  const P = PAPER[who]; let layers = [{p: SQUARE, up: P.up, last: 0}], n = 0;
  const crease = s => { const [a, b] = s.from, [c, d] = s.to, L = Math.hypot(a - c, b - d), nx = (a - c) / L, ny = (b - d) / L, mx = (a + c) / 2, my = (b + d) / 2; return {nx, ny, L, side: ([x, y]) => (x - mx) * nx + (y - my) * ny}; };
  const split = s => { const k = crease(s), stay = [], go = []; for (const l of layers) { if (s.only && !l.last) { stay.push(l); continue; } const a = cut(l.p, q => -k.side(q)), b = cut(l.p, k.side); if (a) stay.push({...l, p: a}); if (b) go.push({...l, p: b}); } return {k, stay, go}; };
  const paint = (g, l, up, lift, i) => {
    const c = up ? P.front : P.back; g.beginPath(); l.forEach(([x, y], j) => j ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath();
    g.save(); g.shadowColor = 'rgba(40,14,20,.4)'; g.shadowBlur = (5 + lift * 22) * 2; g.shadowOffsetY = (2 + lift * 14) * 2; g.fillStyle = c; g.fill(); g.restore();
    const G = g.createLinearGradient(-70, -90, 70, 90), k = i % 2 ? -.05 : .03; G.addColorStop(0, tint(c, 1.14 + k)); G.addColorStop(1, tint(c, .84 + k)); g.fillStyle = G; g.fill();
    g.save(); g.clip(); g.globalAlpha = .75; g.scale(.42, .42); g.translate(i * 60, i * 35); g.fillStyle = g.createPattern(makeArt.washi(), 'repeat'); g.fillRect(-600, -600, 1500, 1500); g.restore();
    g.lineWidth = .9; g.lineJoin = 'round'; g.strokeStyle = up && who === 'kat' ? 'rgba(255,214,170,.5)' : 'rgba(255,250,235,.75)'; g.stroke();
  };
  return {
    who, steps: P.steps, get n() { return n; }, get step() { return P.steps[n]; }, get done() { return n >= P.steps.length; },
    draw(g, turn = 0) {
      const s = P.steps[n]; if (!s || turn <= 0) { layers.forEach((l, i) => paint(g, l.p, l.up, 0, i)); return; }
      const {k, stay, go} = split(s), a = Math.min(1, turn) * Math.PI, over = a > Math.PI / 2, c = Math.cos(a), lift = Math.sin(a);
      stay.forEach((l, i) => paint(g, l.p, l.up, 0, i));
      (over ? [...go].reverse() : go).forEach((l, i) => paint(g, l.p.map(q => { const d = k.side(q), m = d * c - d, z = 1 + lift * d * .0016; return [(q[0] + k.nx * m) * z, (q[1] + k.ny * m) * z]; }), over ? !l.up : l.up, lift, i + stay.length));
    },
    fold() { const {k, stay, go} = split(P.steps[n]); layers = [...stay.map(l => ({...l, last: 0})), ...go.reverse().map(l => ({p: l.p.map(q => { const d = k.side(q); return [q[0] - 2 * d * k.nx, q[1] - 2 * d * k.ny]; }), up: !l.up, last: 1}))]; n++; }
  };
};
})();
