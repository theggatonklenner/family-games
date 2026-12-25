// All drawings, centred on 0,0 and roughly 100 units across
const T = Math.PI * 2;
const circ = (c, x, y, r, f) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, T); c.fill() };
const el = (c, x, y, a, b, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, a, b, r, 0, T); c.fill() };
const rr = (c, x, y, w, h, r, f) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill() };
const poly = (c, p, f) => { c.fillStyle = f; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.closePath(); c.fill() };
const line = (c, p, s, w) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.beginPath(); p.forEach(([x, y], i) => c[i ? 'lineTo' : 'moveTo'](x, y)); c.stroke() };
export const INK = '#07323b';
export const at = (c, x, y, s, r, f) => { c.save(); c.translate(x, y); c.rotate(r || 0); c.scale(s, s); f(c); c.restore() };
export { circ, el, rr, poly, line };

export const present = (c, a = '#c98d55', b = '#e8c48f') => { rr(c, -44, -32, 88, 68, 6, a); rr(c, -44, -32, 88, 20, 6, '#ffffff2b'); rr(c, -9, -32, 18, 68, 0, b); rr(c, 14, 10, 22, 16, 2, '#fffdf7') };   // a parcel
export const prawn = c => {
  c.strokeStyle = '#f0774a'; c.lineWidth = 26; c.lineCap = 'butt'; c.beginPath(); c.arc(0, 5, 28, Math.PI * .8, Math.PI * 2.25); c.stroke();
  c.strokeStyle = '#c9512a'; c.lineWidth = 3; for (let i = 0; i < 6; i++) { const a = Math.PI * (.95 + i * .2); c.beginPath(); c.moveTo(Math.cos(a) * 16, 5 + Math.sin(a) * 16); c.lineTo(Math.cos(a) * 41, 5 + Math.sin(a) * 41); c.stroke() }
  poly(c, [[-30, 14], [-14, 26], [-24, 46], [-46, 32]], '#e13f28'); circ(c, 24, 22, 14, '#f0774a'); circ(c, 29, 18, 4, INK);
  line(c, [[30, 28], [46, 40]], '#e13f28', 3); line(c, [[24, 32], [32, 50]], '#e13f28', 3) };
export const mango = c => { el(c, 0, 4, 42, 32, '#ff9d1f', -.4); el(c, -12, 10, 24, 18, '#ffcf33', -.4); line(c, [[30, -18], [38, -32]], '#7a4a1e', 6); el(c, 24, -34, 16, 7, '#2f7d36', .3) };
export const star = c => { const p = []; for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5 - Math.PI / 2, r = i % 2 ? 21 : 48; p.push([Math.cos(a) * r, Math.sin(a) * r]) } poly(c, p, '#fff'); c.scale(.8, .8); poly(c, p, '#ffcf33') };
export const spider = c => { for (const s of [-1, 1]) for (let i = 0; i < 4; i++) line(c, [[0, 0], [s * 30, -26 + i * 14], [s * 44, -8 + i * 17]], '#111', 5); circ(c, 0, 12, 25, '#111'); circ(c, 0, -14, 14, '#111'); poly(c, [[-8, 0], [8, 0], [2, 12], [8, 26], [-8, 26], [-2, 12]], '#e13f28'); circ(c, -5, -17, 3, '#fff'); circ(c, 5, -17, 3, '#fff') };
export const esky = (c, col = '#e13f28') => { line(c, [[-52, -14], [-52, -44], [52, -44], [52, -14]], '#dfe9ea', 7); rr(c, -62, -20, 124, 62, 9, col); rr(c, -68, -30, 136, 20, 7, '#fff'); rr(c, -62, 14, 124, 9, 0, '#fff') };
export const balloon = (c, col = '#1f8fd6') => { el(c, 0, 0, 32, 38, col); poly(c, [[-8, 44], [8, 44], [0, 34]], col); el(c, -11, -13, 7, 11, '#ffffffaa', .4) };
export const pav = c => { el(c, 0, 40, 62, 10, '#dfe9ea'); rr(c, -48, 2, 96, 38, 14, '#fbeed8'); el(c, 0, 4, 48, 15, '#fff'); for (const [x, y] of [[-26, -4], [4, -10], [30, -2]]) { poly(c, [[x - 11, y - 8], [x + 11, y - 8], [x, y + 13]], '#e13f28'); el(c, x, y - 9, 11, 5, '#e13f28'); rr(c, x - 5, y - 17, 10, 5, 2, '#3f9b46') } el(c, -10, 10, 9, 7, '#7dbb42'); el(c, 18, 11, 9, 7, '#7dbb42') };
export const HATS = 14, FACES = 8;
export function hat(c, h) {     // sits on a head of radius 40
  if (h === 0) { c.fillStyle = '#1f6fc9'; c.beginPath(); c.arc(0, -22, 37, Math.PI, 0); c.fill(); rr(c, -41, -32, 82, 17, 8, '#ffcf33'); circ(c, 0, -60, 11, '#ffcf33') }
  if (h === 1) { el(c, 0, -24, 62, 13, '#fff'); rr(c, -34, -60, 68, 36, 14, '#fff'); rr(c, -34, -36, 68, 9, 0, '#3f9b46') }
  if (h === 2) { el(c, 0, -24, 64, 12, '#a5632c'); rr(c, -34, -64, 68, 40, 16, '#a5632c'); rr(c, -34, -38, 68, 8, 0, INK); for (const x of [-54, -36, 36, 54]) { line(c, [[x, -20], [x, -4]], '#fff', 2); rr(c, x - 4, -4, 8, 10, 2, '#e8c48f') } }
  if (h === 3) { poly(c, [[-38, -22], [-44, -58], [-20, -40], [0, -68], [20, -40], [44, -58], [38, -22]], '#ffcf33') }
  if (h === 4) { c.fillStyle = INK; c.beginPath(); c.arc(0, -20, 38, Math.PI, 0); c.fill(); rr(c, 0, -28, 62, 10, 5, INK) }
  if (h === 5) { c.strokeStyle = INK; c.lineWidth = 9; c.beginPath(); c.arc(0, -4, 43, Math.PI * 1.08, Math.PI * 1.92); c.stroke(); for (const s of [-1, 1]) { rr(c, s * 43 - 11, -20, 22, 34, 10, '#e13f28'); rr(c, s * 43 - 5, -14, 10, 22, 5, INK) } }
  if (h === 6) { poly(c, [[-30, -26], [30, -26], [0, -88]], '#6b3fa0'); poly(c, [[-22, -42], [22, -42], [15, -56], [-15, -56]], '#ffcf33'); circ(c, 0, -88, 10, '#f58ab4') }                       // party hat
  if (h === 7) { c.fillStyle = '#ffcf33'; c.beginPath(); c.arc(0, -20, 38, Math.PI, 0); c.fill(); c.fillStyle = '#1f6fc9'; c.beginPath(); c.moveTo(0, -20); c.arc(0, -20, 38, -2.1, -1.05); c.fill(); rr(c, -42, -26, 84, 9, 4, '#e13f28'); line(c, [[0, -58], [0, -70]], INK, 5); el(c, -17, -71, 17, 5, '#e13f28'); el(c, 17, -71, 17, 5, '#1f6fc9') }   // propeller
  if (h === 8) { for (const [x, y, r] of [[-22, -58, 20], [22, -58, 20], [0, -68, 23]]) circ(c, x, y, r, '#fff'); rr(c, -31, -54, 62, 32, 5, '#fff'); line(c, [[-13, -48], [-13, -30]], '#dfe9ea', 4); line(c, [[13, -48], [13, -30]], '#dfe9ea', 4) }       // chef
  if (h === 9) { poly(c, [[-60, -26], [60, -26], [36, -50], [14, -60], [-14, -60], [-36, -50]], INK); circ(c, 0, -44, 9, '#fff'); line(c, [[-14, -32], [14, -32]], '#fff', 5) }     // pirate
  if (h === 10) { for (const [x, y, f] of [[-34, -26, '#f58ab4'], [-14, -38, '#ffcf33'], [14, -38, '#f58ab4'], [34, -26, '#ffcf33'], [0, -42, '#fff']]) { for (let i = 0; i < 5; i++) circ(c, x + Math.cos(i * 1.257) * 8, y + Math.sin(i * 1.257) * 8, 6, f); circ(c, x, y, 5, '#e8622c') } }  // flowers
  if (h === 11) { c.fillStyle = '#59626e'; c.beginPath(); c.moveTo(-26, -28); c.quadraticCurveTo(-6, -84, 24, -88); c.quadraticCurveTo(12, -58, 28, -28); c.fill() }        // shark fin
  if (h === 12) { rr(c, -44, -34, 88, 13, 4, '#fff'); circ(c, 0, -28, 10, '#e13f28'); line(c, [[42, -30], [60, -44]], '#fff', 8); line(c, [[42, -26], [62, -20]], '#fff', 8) }         // headband
  if (h === 13) { rr(c, -30, -72, 60, 48, 5, INK); rr(c, -46, -30, 92, 10, 5, INK); rr(c, -30, -42, 60, 10, 0, '#e13f28') }        // top hat
  if (h === 14) { poly(c, [[-36, -18], [36, -18], [4, -88]], '#e13f28'); rr(c, -40, -26, 80, 12, 6, '#c7351f'); poly(c, [[-30, 14], [30, 14], [0, 58]], '#fff') }   // garden gnome
}
export function face(c, p, o = {}) {
  circ(c, 0, 0, 44, '#fff'); circ(c, 0, 0, 40, p.color);
  const k = p.ink; if (o.out) { for (const x of [-14, 14]) { line(c, [[x - 6, -10], [x + 6, 2]], k, 5); line(c, [[x + 6, -10], [x - 6, 2]], k, 5) } el(c, 0, 20, 8, 9, k) }
  else {
    const f = p.fc || 0, eye = x => circ(c, x, -4, 5, k), smile = (r = 14, y = 8) => { c.strokeStyle = k; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.arc(0, y, r, .3, Math.PI - .3); c.stroke() };
    if (f === 3) { rr(c, -29, -13, 25, 18, 7, INK); rr(c, 4, -13, 25, 18, 7, INK); line(c, [[-30, -10], [30, -10]], INK, 5); line(c, [[-23, -8], [-17, -2]], '#ffffff99', 3); line(c, [[10, -8], [16, -2]], '#ffffff99', 3); smile() }
    else if (f === 4) { eye(-14); line(c, [[8, -4], [20, -4]], k, 5); smile() } else if (f === 6) { eye(-14); eye(14); line(c, [[-23, -17], [-8, -12]], k, 5); line(c, [[23, -17], [8, -12]], k, 5); line(c, [[-10, 18], [10, 18]], k, 5) }
    else { eye(-14); eye(14); if (f === 1) { c.fillStyle = k; c.beginPath(); c.arc(0, 8, 17, 0, Math.PI); c.fill(); rr(c, -13, 8, 26, 6, 1, k === '#fff' ? p.color : '#fff') } else if (f === 2) { smile(); rr(c, -1, 16, 15, 17, 7, '#ff7d93') } else if (f === 5) { el(c, -10, 13, 13, 7, INK, -.25); el(c, 10, 13, 13, 7, INK, .25) } else if (f === 7) el(c, 0, 17, 8, 10, k); else smile() }
  }
  hat(c, p.hat);
}
export function nan(c, st, t) {  // st: 0 asleep, 1 stirring, 2 awake
  rr(c, -96, -100, 192, 240, 36, '#8c3b63'); rr(c, -116, 10, 40, 130, 18, '#a64d79'); rr(c, 76, 10, 40, 130, 18, '#a64d79');
  rr(c, -62, 0, 124, 130, 40, '#5fb3c9'); rr(c, -70, 78, 140, 66, 20, '#ffcf33');
  const y = st === 0 ? Math.sin(t * 2) * 4 : st === 1 ? Math.sin(t * 40) * 3 : 0;
  c.save(); c.translate(0, -40 + y); c.rotate(st === 0 ? .18 : st === 1 ? .08 : 0);
  circ(c, -34, -26, 26, '#e8edef'); circ(c, 34, -26, 26, '#e8edef'); circ(c, 0, -44, 32, '#e8edef'); circ(c, 0, 0, 46, '#f3c7a5');
  for (const s of [-18, 18]) { circ(c, s, -4, 15, '#fff'); if (st === 2) circ(c, s - 5, -2, 7, INK); else line(c, [[s - 9, -2], [s + 9, -2]], INK, 4); c.strokeStyle = INK; c.lineWidth = 4; c.beginPath(); c.arc(s, -4, 16, 0, T); c.stroke() }
  if (st === 2) { line(c, [[-32, -30], [-8, -22]], INK, 5); line(c, [[32, -30], [8, -22]], INK, 5); el(c, 0, 26, 12, 8, '#8c1f1f') } else el(c, 0, 26, 7, st ? 4 : 7 + Math.sin(t * 2) * 3, '#8c1f1f');
  c.restore();
}
const bubble = (c, x, y, s, f, t) => at(c, x, y, s, 0, () => { rr(c, -44, -32, 88, 58, 18, f); poly(c, [[-22, 20], [2, 20], [-26, 46]], f); c.fillStyle = INK; c.font = '800 44px Overpass'; c.textAlign = 'center'; c.fillText(t, 0, 13) });
export const snag = (c, burnt = 1) => { c.save(); c.rotate(-.35); rr(c, -62, -20, 124, 40, 20, burnt ? '#7a3a1e' : '#c9713f'); for (const x of [-34, -10, 14, 38]) line(c, [[x, -13], [x - 9, 13]], burnt ? '#2e1409' : '#8f4526', 7); c.restore() };
export const ICON = {
  snags: c => { at(c, -8, 22, 1.15, 0, k => { line(k, [[-70, 30], [70, 30]], '#07323b', 7); for (let x = -56; x < 70; x += 18) line(k, [[x, 22], [x, 38]], '#07323b', 4) }); at(c, -6, 20, 1.1, 0, k => snag(k)); at(c, 10, -20, .95, .1, k => snag(k, 0)); for (const [x, y] of [[-56, -34], [62, -46]]) poly(c, [[x - 10, y + 14], [x + 10, y + 14], [x, y - 16]], '#ffcf33') },
  prawn: c => { for (const [x, y] of [[-62, 6], [62, 6], [-32, -34], [32, -34]]) at(c, x, y, .62, 0, k => { circ(k, 0, 0, 40, '#8bd8ea'); circ(k, -13, -4, 5, INK); circ(k, 13, -4, 5, INK); line(k, [[-12, 16], [12, 16]], INK, 5) }); at(c, 0, 26, 1, 0, prawn) },
  trivia: c => { bubble(c, -34, 0, 1.15, '#fff', '?'); bubble(c, 52, 14, .85, '#ffcf33', '!') },
  fib: c => { at(c, 0, 14, 1.15, 0, () => { circ(c, 0, 0, 40, '#f3c7a5'); rr(c, 8, -4, 72, 15, 7, '#eab088'); circ(c, 6, -14, 5, INK); circ(c, -18, -14, 5, INK); line(c, [[-14, 22], [10, 20]], INK, 5); hat(c, 0) }) },
  sketch: c => { at(c, 0, 0, 1.25, 0, () => { rr(c, -46, -44, 92, 88, 6, '#fff'); line(c, [[-32, 22], [-12, -14], [4, 14], [16, -2], [32, 22]], '#1f8fd6', 6); circ(c, 20, -22, 9, '#ffcf33'); at(c, 40, 24, 1, .7, () => { rr(c, -7, -50, 14, 60, 0, '#e13f28'); poly(c, [[-7, 10], [7, 10], [0, 26]], '#f3c7a5') }) }) },
  minds: c => { for (const [x, col, h] of [[-46, '#ffcf33', 2], [46, '#8bd8ea', 1]]) at(c, x, 22, .95, 0, () => face(c, { color: col, ink: INK, hat: h })); at(c, 0, -46, .32, 0, star) },
  likely: c => { at(c, 0, 18, 1.1, 0, () => face(c, { color: '#e13f28', ink: '#fff', hat: 3 })); for (const [x, r] of [[-84, .5], [84, -.5]]) at(c, x, 28, 1, r, () => { rr(c, -8, -52, 16, 50, 8, '#f3c7a5'); rr(c, -17, -8, 34, 36, 10, '#f3c7a5') }) },
  bombs: c => { at(c, -46, 10, 1.1, -.5, x => balloon(x, '#e13f28')); at(c, 40, -6, 1.3, .4, x => balloon(x, '#1f8fd6')); for (const [x, y] of [[-6, 46], [4, -44], [84, 44], [-88, -34]]) el(c, x, y, 5, 8, '#fff') },
  esky: c => { at(c, 0, 34, .95, 0, x => esky(x)); at(c, -40, -36, .55, -.3, mango); at(c, 40, -44, .6, .2, prawn) },
  pav: c => { at(c, 0, 0, 1.4, 0, pav) },
};

// Drawings made on phones
const PEN = ['#07323b', '#e13f28', '#ffcf33', '#3f9b46', '#1f8fd6', '#a5632c', '#f58ab4', '#ffffff'];
export const okArt = a => Array.isArray(a) ? a.slice(0, 600).filter(l => Array.isArray(l?.p) && l.p.length > 1 && l.p.length < 9000 && l.p.every(Number.isFinite)) : [];
export function paint(c, art) {
  const x = c.getContext('2d'), k = c.width / 1000; x.lineCap = x.lineJoin = 'round';
  for (const l of art) { x.strokeStyle = PEN[l.c] || PEN[0]; x.lineWidth = ([9, 24, 70][l.w] || 9) * k; x.beginPath(); for (let i = 0; i + 1 < l.p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](l.p[i] * k, l.p[i + 1] * k); if (l.p.length === 2) x.lineTo(l.p[0] * k + .1, l.p[1] * k); x.stroke() }
}

export const thongs = c => { for (const x of [-20, 20]) { rr(c, x - 15, -36, 30, 72, 15, '#e13f28'); line(c, [[x - 11, 4], [x, -16], [x + 11, 4]], '#fff', 5) } };
export const thong = (c, col = '#e13f28') => { rr(c, -15, -36, 30, 72, 15, col); line(c, [[-11, 4], [0, -16], [11, 4]], '#fff', 5) };
export const can = c => { rr(c, -22, -34, 44, 68, 7, '#dfe9ea'); rr(c, -22, -20, 44, 40, 0, '#3f9b46'); star4(c) }; const star4 = c => { circ(c, 0, 0, 11, '#ffcf33') };
export const gull = (c, t = 0) => { const f = Math.sin(t * 9) * 26; poly(c, [[-6, -4], [16, -4], [4, -14 - f - 24], [-34, -10 - f]], '#dfe9ea'); el(c, 0, 0, 34, 15, '#fff'); circ(c, 32, -8, 11, '#fff'); poly(c, [[41, -10], [58, -5], [41, -2]], '#f28a1c'); circ(c, 35, -10, 2.6, INK); poly(c, [[-30, -4], [-54, -12], [-50, 6]], '#07323b') };
export const gnome = c => { rr(c, -22, -4, 44, 46, 14, '#1f6fc9'); circ(c, 0, -10, 19, '#f3c7a5'); poly(c, [[-22, -16], [22, -16], [0, -66]], '#e13f28'); poly(c, [[-18, -6], [18, -6], [0, 28]], '#fff'); circ(c, -6, -13, 2.6, INK); circ(c, 6, -13, 2.6, INK) };
export const bat = (c, w = 1) => { rr(c, -7, -66, 14, 34, 6, '#07323b'); rr(c, -13 * w, -34, 26 * w, 82, 8, '#e8c48f'); line(c, [[0, -30], [0, 44]], '#c9985a', 3) };
export const stumps = c => { for (const x of [-16, 0, 16]) rr(c, x - 4, -46, 8, 92, 4, '#e8c48f'); rr(c, -20, -51, 40, 7, 3, '#fff') };
Object.assign(ICON, {
  tele: c => { for (const s of [-1, 1]) at(c, s * 54, 10, 1, s * -.2, k => { rr(k, -26, -30, 52, 60, 8, '#dfe9ea'); el(k, 0, -30, 26, 9, '#fff') }); c.strokeStyle = INK; c.lineWidth = 5; c.beginPath(); c.moveTo(-30, 12); c.quadraticCurveTo(0, 50, 30, 12); c.stroke(); bubble(c, 0, -40, .6, '#ffcf33', '?') },
  shed: c => { rr(c, -58, -18, 116, 66, 4, '#dfe9ea'); poly(c, [[-72, -14], [0, -58], [72, -14]], '#e13f28'); rr(c, -20, 4, 40, 44, 3, INK); at(c, 0, 24, .36, 0, k => { circ(k, 0, -6, 30, '#ffcf33'); rr(k, -14, 20, 28, 22, 5, '#fff') }) },
  hot: c => { at(c, 0, 14, 1.2, 0, k => snag(k, 1)); line(c, [[66, -10], [78, -30], [70, -44]], INK, 5); at(c, 70, -50, .36, 0, star) },
  close: c => { circ(c, 0, 0, 52, '#fff'); circ(c, 0, 0, 38, '#e13f28'); circ(c, 0, 0, 24, '#fff'); circ(c, 0, 0, 11, '#e13f28'); line(c, [[14, -12], [66, -48]], INK, 7); poly(c, [[60, -54], [84, -66], [74, -36]], '#ffcf33') },
  cricket: c => { at(c, 34, 6, 1, 0, stumps); at(c, -18, 6, 1.05, .5, bat); circ(c, -62, -28, 14, '#a92a18'); line(c, [[-68, -36], [-56, -20]], '#fff', 3) },
  flick: c => { at(c, -34, 16, 1.1, -.6, k => thong(k)); at(c, 46, 12, 1, 0, can); for (const y of [-34, -22]) line(c, [[-10, y], [18, y + 6]], '#fff', 5) }
});
// A T-shirt with a drawing and a slogan on it, 600 x 600
export const TEES = ['#ffffff', '#07323b', '#e13f28', '#ffcf33', '#1f6fc9', '#3f9b46', '#f58ab4', '#8fe0c8'];
export function shirt(cv, art, slogan, tee = 0) {
  const c = cv.getContext('2d'), k = cv.width / 600, col = TEES[tee] || TEES[0], dark = [1, 2, 4, 5].includes(+tee); c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, 600, 600);
  c.fillStyle = col; c.strokeStyle = '#00000030'; c.lineWidth = 6; c.lineJoin = 'round'; c.beginPath(); c.moveTo(208, 34); c.quadraticCurveTo(300, 96, 392, 34); c.lineTo(500, 74); c.lineTo(592, 236); c.lineTo(496, 284); c.lineTo(470, 240); c.lineTo(474, 584); c.lineTo(126, 584); c.lineTo(130, 240); c.lineTo(104, 284); c.lineTo(8, 236); c.lineTo(100, 74); c.closePath(); c.fill(); c.stroke();
  c.beginPath(); c.moveTo(208, 34); c.quadraticCurveTo(300, 124, 392, 34); c.stroke();
  const t = document.createElement('canvas'); t.width = t.height = 560; paint(t, art || []); c.save(); c.beginPath(); c.roundRect(170, 112, 260, 260, 16); c.clip(); c.fillStyle = '#fff'; c.fillRect(170, 112, 260, 260); c.drawImage(t, 170, 112, 260, 260); c.restore();
  const w = String(slogan || '').split(' '); let s = 50, ls; for (; s > 15; s -= 2) { c.font = `800 ${s}px Overpass`; ls = ['']; for (const x of w) { const y = (ls.at(-1) + ' ' + x).trim(); if (c.measureText(y).width > 312 && ls.at(-1)) ls.push(x); else ls[ls.length - 1] = y } if (ls.length * s * 1.08 <= 176 && ls.every(l => c.measureText(l).width <= 318)) break }
  c.fillStyle = dark ? '#fff' : INK; c.textAlign = 'center'; c.textBaseline = 'middle'; ls.forEach((l, i) => c.fillText(l, 300, 480 + (i - (ls.length - 1) / 2) * s * 1.08)); c.setTransform(1, 0, 0, 1, 0, 0);
}
export const croc = (c, open = 0) => {
  c.save(); const g = '#4b8f3f'; el(c, 0, 20, 78, 20, g); poly(c, [[-70, 12], [-128, 26], [-66, 32]], g); for (let i = 0; i < 6; i++) poly(c, [[-54 + i * 18, 4], [-36 + i * 18, 4], [-45 + i * 18, -10]], '#2f6a2a');
  c.save(); c.translate(52, 12); c.rotate(-open * .5); rr(c, 0, -12, 84, 17, 8, g); for (let i = 0; i < 5; i++) poly(c, [[14 + i * 14, 4], [24 + i * 14, 4], [19 + i * 14, 13]], '#fff'); circ(c, 8, -14, 11, g); circ(c, 9, -16, 7, '#fff'); circ(c, 11, -16, 3.4, INK); circ(c, 78, -12, 4, '#2f6a2a'); c.restore(); rr(c, 52, 18, 82, 14, 7, '#3d7a33'); c.restore();
};
Object.assign(ICON, {
  shirts: c => { const t = document.createElement('canvas'); c.save(); c.scale(.26, .26); c.translate(-300, -300); c.fillStyle = '#fff'; c.beginPath(); c.moveTo(208, 34); c.quadraticCurveTo(300, 110, 392, 34); c.lineTo(500, 74); c.lineTo(592, 236); c.lineTo(496, 284); c.lineTo(470, 240); c.lineTo(474, 584); c.lineTo(126, 584); c.lineTo(130, 240); c.lineTo(104, 284); c.lineTo(8, 236); c.lineTo(100, 74); c.fill(); c.restore(); at(c, 0, 4, .55, 0, prawn) },
  slides: c => { at(c, -26, 0, 1, -.12, k => { rr(k, -38, -38, 76, 80, 5, '#fff'); rr(k, -31, -31, 62, 52, 2, '#8bd8ea'); circ(k, 12, -14, 9, '#ffcf33'); poly(k, [[-31, 21], [-8, -6], [14, 21]], '#3f9b46') }); at(c, 36, 8, 1, .12, k => { rr(k, -38, -38, 76, 80, 5, '#fff'); rr(k, -31, -31, 62, 52, 2, '#ffcf33'); at(k, 0, -4, .5, 0, spider) }) },
  croc: c => at(c, -6, 0, .95, 0, k => croc(k, 1)),
  champs: c => { rr(c, -12, 14, 24, 26, 0, '#ffcf33'); rr(c, -32, 36, 64, 14, 4, '#ffcf33'); c.fillStyle = '#ffcf33'; c.beginPath(); c.moveTo(-36, -48); c.lineTo(36, -48); c.quadraticCurveTo(34, 20, 0, 22); c.quadraticCurveTo(-34, 20, -36, -48); c.fill(); c.strokeStyle = '#ffcf33'; c.lineWidth = 8; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 38, -24, 16, 0, T); c.stroke() } at(c, 0, -20, .34, 0, k => { k.rotate(0); poly(k, [[0, -48], [14, -14], [48, -14], [20, 8], [30, 44], [0, 22], [-30, 44], [-20, 8], [-48, -14], [-14, -14]], '#e13f28') }) },
  fence: c => { for (let i = -2; i < 3; i++) poly(c, [[i * 26 - 11, 48], [i * 26 - 11, -14], [i * 26, -28], [i * 26 + 11, -14], [i * 26 + 11, 48]], '#fff'); rr(c, -70, 2, 140, 9, 0, '#dfe9ea'); at(c, 0, -42, .5, 0, k => face(k, { color: '#ffcf33', ink: INK, hat: 1 })) },
  story: c => { at(c, 0, 0, 1.1, 0, k => { poly(k, [[0, -32], [-56, -40], [-56, 34], [0, 44]], '#fff'); poly(k, [[0, -32], [56, -40], [56, 34], [0, 44]], '#fffdf7'); line(k, [[0, -32], [0, 44]], '#c9bfa8', 4); for (const y of [-18, -2, 14]) { line(k, [[-44, y - 4], [-12, y + 1]], '#c9bfa8', 4); line(k, [[12, y + 1], [44, y - 4]], '#c9bfa8', 4) } at(k, 28, -4, .42, .1, q => { circ(q, 0, 0, 44, '#e13f28'); q.fillStyle = '#fff'; q.font = '800 66px Overpass'; q.textAlign = 'center'; q.fillText('?', 0, 23) }) }) }
});
// ---------- taekwondo fighters: feet at 0,0, facing right ----------
export const POSE = {
  idle: t => ({ f: [[-24, 0], [26, 0]], h: [[34, -108 + Math.sin(t * 6) * 3], [22, -92 + Math.sin(t * 6) * 3]], y: Math.sin(t * 6) * 3 }),
  walk: t => ({ f: [[Math.sin(t * 13) * 34, -Math.max(0, Math.cos(t * 13)) * 12], [-Math.sin(t * 13) * 34, -Math.max(0, -Math.cos(t * 13)) * 12]], h: [[34, -108], [20, -92]], y: Math.abs(Math.sin(t * 13)) * -4 }),
  kick: () => ({ f: [[-12, 0], [96, -92]], h: [[14, -118], [-22, -84]], r: -.22 }), head: () => ({ f: [[-8, 0], [84, -160]], h: [[8, -112], [-34, -92]], r: -.42 }),
  fly: () => ({ f: [[-34, -34], [98, -76]], h: [[36, -124], [-34, -112]], r: -.12 }), jump: () => ({ f: [[-20, -16], [22, -26]], h: [[32, -124], [-24, -120]] }),
  block: () => ({ f: [[-28, 0], [24, 0]], h: [[36, -138], [38, -102]], r: -.04 }), punch: () => ({ f: [[-30, 0], [30, 0]], h: [[88, -114], [-16, -88]], r: .08 }),
  hurt: () => ({ f: [[-6, 0], [40, -12]], h: [[-34, -128], [-38, -82]], r: -.4, out: 1 }), bow: () => ({ f: [[-9, 0], [9, 0]], h: [[20, -52], [14, -50]], r: .85 }), win: t => ({ f: [[-20, 0], [20, 0]], h: [[34, -196 + Math.sin(t * 10) * 6], [-34, -196 - Math.sin(t * 10) * 6]], y: -Math.abs(Math.sin(t * 6)) * 12 }),
  chop: () => ({ f: [[-34, 0], [34, 0]], h: [[46, -34], [-30, -96]], r: .5 }), ready: () => ({ f: [[-34, 0], [34, 0]], h: [[30, -168], [-20, -92]], r: -.08 })
};
export function fighter(c, p, pose, t = 0, belt = '#111') {
  const q = (POSE[pose] || POSE.idle)(t), hip = [0, -62 + (q.y || 0)], limb = (a, b, w, col, bend) => { const m = [(a[0] + b[0]) / 2 + bend, (a[1] + b[1]) / 2 - 4]; for (const [s, W] of [[INK, w + 7], [col, w]]) { c.strokeStyle = s; c.lineWidth = W; c.lineCap = 'round'; c.beginPath(); c.moveTo(...a); c.quadraticCurveTo(...m, ...b); c.stroke() } };
  const foot = ([x, y]) => { circ(c, x, y - 4, 12, INK); circ(c, x, y - 4, 9, '#f3c7a5') };
  const R = q.r || 0, rot = ([x, y]) => [hip[0] + (x * Math.cos(R) - y * Math.sin(R)), hip[1] + (x * Math.sin(R) + y * Math.cos(R))], sh = rot([0, -50]);
  limb([-6, hip[1]], q.f[0], 19, '#e9edf0', q.f[0][0] < 0 ? -5 : 8); foot(q.f[0]); limb([sh[0] - 4, sh[1]], q.h[1], 15, '#e9edf0', -8); circ(c, ...q.h[1], 10, '#f3c7a5');
  c.save(); c.translate(...hip); c.rotate(R); rr(c, -24, -66, 48, 76, 15, INK); rr(c, -21, -63, 42, 70, 13, '#fff'); rr(c, -22, -50, 44, 38, 9, p.color); line(c, [[-14, -31], [14, -31]], '#ffffff66', 4); rr(c, -23, -6, 46, 10, 4, belt); line(c, [[-2, 0], [-11, 22]], belt, 6); line(c, [[3, 0], [11, 19]], belt, 6); c.translate(3, -92); c.rotate(-R * .5); c.scale(.72, .72); face(c, p, { out: q.out }); c.restore();
  limb([7, hip[1]], q.f[1], 19, '#fff', 8); foot(q.f[1]); limb([sh[0] + 6, sh[1]], q.h[0], 15, '#fff', 8); circ(c, ...q.h[0], 11, INK); circ(c, ...q.h[0], 8, '#f3c7a5');
}
const MINI = (col, hat) => ({ color: col, ink: col === '#ffcf33' ? INK : '#fff', hat });
Object.assign(ICON, {
  brawl: c => { c.save(); c.translate(-44, 50); c.scale(.62, .62); fighter(c, MINI('#e13f28', 0), 'kick'); c.restore(); c.save(); c.translate(56, 50); c.scale(-.62, .62); fighter(c, MINI('#1f6fc9', 4), 'hurt'); c.restore() },
  spar: c => { c.save(); c.translate(-44, 50); c.scale(.62, .62); fighter(c, MINI('#1f6fc9', 1), 'block'); c.restore(); c.save(); c.translate(44, 50); c.scale(-.62, .62); fighter(c, MINI('#e13f28', 5), 'punch'); c.restore() },
  boards: c => { for (let i = 0; i < 4; i++) rr(c, -52, 14 + i * 10, 104, 8, 2, i % 2 ? '#c98d55' : '#e8c48f'); at(c, -14, -28, 1, 0, k => { poly(k, [[-10, 30], [30, 30], [18, 48]], '#ffcf33'); rr(k, -12, -34, 26, 56, 12, '#f3c7a5'); rr(k, -16, -52, 34, 30, 6, '#fff') }) },
  sabum: c => { c.save(); c.translate(0, 52); c.scale(.7, .7); fighter(c, MINI('#07323b', 3), 'win', .3); c.restore() }
});
Object.assign(ICON, {
  boss: c => { at(c, 14, 14, .82, 0, k => { k.scale(-1, 1); croc(k, .8); rr(k, 42, -18, 40, 8, 2, '#e13f28') }); c.save(); c.translate(-62, 50); c.scale(.5, .5); fighter(c, MINI('#ffcf33', 0), 'kick'); c.restore() },
  dash: c => { rr(c, -56, -42, 92, 78, 6, '#fff'); line(c, [[-42, 18], [-26, -14], [-8, 16], [8, -10], [22, 14]], '#e13f28', 6); at(c, 40, 10, 1.05, .6, k => { rr(k, -8, -52, 16, 62, 0, '#ffcf33'); poly(k, [[-8, 10], [8, 10], [0, 28]], '#f3c7a5') }) },
  ringin: c => { for (const x of [-52, 0, 52]) at(c, x, 6, .62, 0, k => { circ(k, 0, 0, 42, x ? '#8bd8ea' : '#e13f28'); rr(k, -42, -14, 84, 22, 8, INK); circ(k, -15, -3, 6, '#fff'); circ(k, 15, -3, 6, '#fff'); line(k, [[-12, 22], [12, 22]], INK, 5) }) },
  roast: c => { at(c, 0, 8, 1, -.5, k => { rr(k, -9, -4, 18, 54, 8, INK); circ(k, 0, -20, 24, '#dfe9ea'); line(k, [[-20, -26], [20, -26]], '#8b98a8', 4); line(k, [[-22, -14], [22, -14]], '#8b98a8', 4) }); for (const [x, y, s] of [[46, 26, 1], [66, 4, .7], [36, -30, .6]]) at(c, x, y, s, 0, k => { poly(k, [[-16, 16], [16, 16], [10, -8], [2, 0], [0, -26], [-10, -4]], '#ffcf33') }) }
});
Object.assign(ICON, {
  king: c => { el(c, 0, 26, 70, 26, '#1f6fc9'); c.strokeStyle = '#fff'; c.lineWidth = 4; c.beginPath(); c.ellipse(0, 26, 54, 19, 0, 0, T); c.stroke(); c.save(); c.translate(-18, 26); c.scale(.48, .48); fighter(c, MINI('#ffcf33', 3), 'head'); c.restore(); c.save(); c.translate(58, 6); c.rotate(.7); c.scale(-.42, .42); fighter(c, MINI('#e13f28', 0), 'hurt'); c.restore() },
  drill: c => { rr(c, -66, 22, 132, 20, 10, INK); for (const [x, f] of [[-40, '#e13f28'], [-8, '#ffcf33'], [26, '#3fae5a']]) circ(c, x, 32, 13, f); at(c, 26, -20, 1, .3, k => { rr(k, -7, 8, 14, 38, 6, '#c98d55'); el(k, 0, -8, 26, 32, '#e13f28'); el(k, 0, -8, 13, 17, '#fff') }); c.save(); c.translate(-34, 18); c.scale(.42, .42); fighter(c, MINI('#1f6fc9', 1), 'kick'); c.restore() },
  pattern: c => { for (const [x, p, f] of [[-48, 'block', '#1f6fc9'], [4, 'punch', '#1f6fc9'], [56, 'kick', '#1f6fc9']]) { c.save(); c.translate(x, 48); c.scale(.42, .42); fighter(c, MINI(f, 4), p); c.restore() } }
});
const mini = (c, x, y, s, col, h, o) => at(c, x, y, s, 0, k => face(k, MINI(col, h), o));
Object.assign(ICON, {
  trolley: c => { line(c, [[-66, -26], [-48, -26], [-34, 28], [40, 28]], '#dfe9ea', 7); poly(c, [[-46, -18], [58, -18], [44, 18], [-36, 18]], '#ffcf33'); for (const x of [-26, -4, 18, 38]) line(c, [[x, -18], [x, 18]], '#07323b55', 4); circ(c, -26, 42, 10, INK); circ(c, 34, 42, 10, INK); mini(c, 6, -36, .62, '#e13f28', 0) },
  footy: c => { circ(c, 0, 0, 46, INK); circ(c, 0, 0, 41, '#fff'); for (let i = 0; i < 5; i++) { c.save(); c.rotate(i * 1.2566); poly(c, [[-11, -40], [11, -40], [7, -24], [-7, -24]], INK); c.restore() } poly(c, [[0, -15], [14, -4], [9, 13], [-9, 13], [-14, -4]], INK); for (const y of [-14, 4, 22]) line(c, [[-78, y], [-56, y]], '#fff', 5) },
  eskies: c => { at(c, -34, 26, .5, 0, k => esky(k, '#1f6fc9')); at(c, 36, 26, .5, 0, k => esky(k, '#1f6fc9')); mini(c, -34, -8, .55, '#ffcf33', 1); mini(c, 36, -8, .55, '#8fe0c8', 4); mini(c, 0, -46, .42, '#f58ab4', 0, { out: 1 }) },
  magpie: c => { poly(c, [[-8, 0], [-74, -34], [-34, 16]], '#dfe9ea'); poly(c, [[8, 0], [74, -34], [34, 16]], '#dfe9ea'); el(c, 0, 10, 20, 30, '#07323b'); el(c, 0, 0, 12, 9, '#fff'); circ(c, 0, -18, 17, '#07323b'); poly(c, [[-6, -14], [6, -14], [0, 14]], '#dfe9ea'); circ(c, -7, -23, 4, '#ff5a3c'); circ(c, 7, -23, 4, '#ff5a3c') },
  pinch: c => { at(c, 26, 14, .8, .1, present); at(c, -36, 4, 1, -.3, k => { rr(k, -13, 6, 26, 46, 12, '#f3c7a5'); rr(k, -20, -20, 40, 34, 14, '#f3c7a5'); for (const x of [-15, -5, 6, 16]) line(k, [[x, -14], [x + 8, -38]], '#f3c7a5', 9) }) },
  mower: c => { rr(c, -70, 26, 140, 18, 6, '#2f6d2a'); for (let i = -6; i < 7; i++) line(c, [[i * 11, 28], [i * 11 + 4, 16]], '#2f6d2a', 4); line(c, [[34, 4], [66, -44], [80, -44]], INK, 7); rr(c, -44, -14, 84, 34, 10, '#e13f28'); rr(c, -22, -30, 36, 20, 6, INK); circ(c, -28, 24, 14, INK); circ(c, 24, 24, 14, INK) },
  tinsel: c => { for (const [f, o] of [['#e13f28', 0], ['#1f6fc9', 26]]) { c.strokeStyle = f; c.lineWidth = 15; c.lineCap = 'round'; c.lineJoin = 'round'; c.beginPath(); c.moveTo(-70, 30 - o * 2); c.lineTo(-10 + o, 30 - o * 2); c.lineTo(-10 + o, -20 + o); c.lineTo(50, -20 + o); c.stroke() } mini(c, 56, -20, .45, '#e13f28', 0); mini(c, 56, 8, .45, '#1f6fc9', 1) },
  sand: c => { for (const [x, y, o] of [[-50, 20, 0], [0, 20, 1], [50, 20, 0], [-25, -6, 0], [25, -6, 0]]) o ? rr(c, x - 22, y - 8, 44, 36, 6, '#e8622c') : rr(c, x - 23, y - 10, 46, 28, 6, '#ffe2a0'); mini(c, 0, -34, .62, '#1f6fc9', 1, { out: 1 }) },
  flap: c => { rr(c, 38, 16, 34, 50, 4, '#2f6d3a'); rr(c, 32, 10, 46, 12, 4, '#ffcf33'); rr(c, 38, -66, 34, 40, 4, '#2f6d3a'); at(c, -18, -2, .95, -.15, k => { el(k, 0, 12, 36, 25, '#fff'); el(k, -12, -6, 27, 12, '#dfe9ea', -.7); circ(k, 26, -12, 17, INK); circ(k, 30, -16, 5, '#fff'); k.strokeStyle = INK; k.lineWidth = 7; k.beginPath(); k.moveTo(40, -8); k.quadraticCurveTo(62, -6, 66, 14); k.stroke(); el(k, 24, -27, 27, 6, '#8a5a2c', -.1); poly(k, [[10, -28], [38, -31], [34, -48], [14, -46]], '#a5702f') }) },
  hose: c => { c.strokeStyle = '#7dbb42'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.moveTo(-78, -6); c.quadraticCurveTo(0, 96, 78, -6); c.stroke(); c.save(); c.translate(0, 14); c.scale(.46, .46); fighter(c, MINI('#f28a1c', 4), 'jump'); c.restore() },
  tug: c => { line(c, [[-80, 10], [80, 10]], '#ffe2a0', 10); rr(c, -8, 2, 16, 30, 3, '#e13f28'); mini(c, -48, -14, .55, '#ffcf33', 2); mini(c, 48, -14, .55, '#1f6fc9', 0); circ(c, -26, 10, 9, '#f3c7a5'); circ(c, 26, 10, 9, '#f3c7a5') },
  first: c => { poly(c, [[-6, -52], [30, -52], [10, -12], [36, -12], [-20, 52], [-4, 4], [-30, 4]], '#ffcf33'); for (const y of [-30, -6, 18]) line(c, [[-76, y], [-46, y]], '#fff', 6) },
  movies: c => { rr(c, -50, -18, 100, 60, 7, INK); at(c, -48, -22, 1, -.16, k => { rr(k, 0, -14, 100, 18, 4, INK); for (let i = 0; i < 4; i++) poly(k, [[8 + i * 25, 4], [20 + i * 25, 4], [28 + i * 25, -14], [16 + i * 25, -14]], '#fff') }); c.fillStyle = '#ffcf33'; c.font = '800 46px Overpass'; c.textAlign = 'center'; c.fillText('?', 0, 30) },
  porky: c => { circ(c, 0, 4, 44, '#ffb3cf'); poly(c, [[-40, -22], [-30, -52], [-12, -34]], '#ff8db8'); poly(c, [[40, -22], [30, -52], [12, -34]], '#ff8db8'); el(c, 0, 14, 20, 14, '#ff8db8'); circ(c, -7, 14, 4, INK); circ(c, 7, 14, 4, INK); circ(c, -17, -8, 5, INK); circ(c, 17, -8, 5, INK); line(c, [[-10, 36], [12, 33]], INK, 4) },
  four: c => { for (let i = 0; i < 4; i++) { rr(c, -52 + i * 4, -50 + i * 26, 104 - i * 8, 22, 7, ['#ffcf33', '#fff', '#fff', '#fff'][i]); circ(c, -38 + i * 4, -39 + i * 26, 7, INK) } },
  dial: c => { for (const [r, f] of [[56, '#121614'], [48, '#3f9b46'], [48, 0]]) if (f) { c.fillStyle = f; c.beginPath(); c.arc(0, 30, r, Math.PI, 0); c.fill() } c.fillStyle = '#ffcf33'; c.beginPath(); c.moveTo(0, 30); c.arc(0, 30, 48, -1.3, -.75); c.fill(); c.fillStyle = '#e13f28'; c.beginPath(); c.moveTo(0, 30); c.arc(0, 30, 48, -1.12, -.93); c.fill(); line(c, [[0, 30], [26, -18]], '#fff', 7); circ(c, 0, 30, 10, '#fff') },
  caption: c => { rr(c, -46, -50, 92, 66, 5, '#fff'); mini(c, 0, -14, .5, '#8fe0c8', 5); rr(c, -58, 24, 116, 28, 8, INK); for (const [x, w] of [[-46, 50], [12, 34]]) rr(c, x, 34, w, 7, 3, '#fff') },
  stands: c => { for (const [i, l] of ['B', 'B', 'Q'].entries()) at(c, -46 + i * 46, i % 2 ? 6 : -4, 1, (i - 1) * .1, k => { rr(k, -20, -24, 40, 48, 7, '#ffe2a0'); k.fillStyle = INK; k.font = '800 34px Overpass'; k.textAlign = 'center'; k.fillText(l, 0, 12) }) },
  share: c => { at(c, 0, 8, .8, 0, present); for (const s of [-1, 1]) { rr(c, s * 62 - 20, 4, 40, 20, 9, '#f3c7a5'); rr(c, s * 78 - 14, 0, 28, 28, 4, s < 0 ? '#e13f28' : '#1f6fc9') } },
  teeth: c => { el(c, 0, -26, 62, 26, '#8fd07a'); circ(c, -28, -48, 13, '#8fd07a'); circ(c, 28, -48, 13, '#8fd07a'); for (const x of [-28, 28]) { circ(c, x, -49, 8, '#fff'); circ(c, x + 2, -48, 4, INK) } el(c, 0, 30, 62, 24, '#a3283a'); for (let i = -3; i < 4; i++) { rr(c, i * 17 - 7, -14, 14, 18, 4, '#fff'); rr(c, i * 17 - 7, i === 1 ? 30 : 16, 14, i === 1 ? 8 : 20, 4, i === 1 ? '#ffcf33' : '#fff') } }
});

Object.assign(ICON, {
  street: c => { for (const [x, f, s] of [[-46, '#e8622c', 1], [46, '#6b3fa0', 1], [0, '#e13f28', 1.25]]) at(c, x, 26, s, 0, k => { rr(k, -26, -34, 52, 44, 3, f); poly(k, [[-33, -32], [0, -62], [33, -32]], INK); rr(k, -7, -14, 14, 24, 2, INK); rr(k, -22, -26, 11, 11, 2, '#ffd98a'); rr(k, 11, -26, 11, 11, 2, '#ffd98a') }); at(c, -34, 46, .34, 0, present); at(c, 34, 46, .34, 0, k => present(k, '#1f6fc9', '#fff')) },
  rise: c => { circ(c, 4, 0, 50, '#ffcf33'); for (const [x, s, h, p, f] of [[-30, .62, 3, 'fly', '#e13f28'], [58, -.62, 1, 'hurt', '#1f6fc9']]) { c.save(); c.translate(x, 48); c.scale(s, .62); fighter(c, MINI(f, h), p); c.restore() } },
  dodgy: c => { rr(c, -74, 26, 44, 22, 4, '#5a3a22'); rr(c, -74, 26, 44, 9, 4, '#4fae4a'); rr(c, 34, 2, 44, 46, 4, '#5a3a22'); rr(c, 34, 2, 44, 9, 4, '#4fae4a'); circ(c, 2, 30, 7, INK); line(c, [[-20, 46], [24, 14]], '#59626e', 6); circ(c, -22, 47, 11, '#1f8fd6'); circ(c, 25, 13, 11, '#1f8fd6'); c.save(); c.translate(-14, -2); c.scale(.42, .42); fighter(c, MINI('#ffcf33', 1), 'jump'); c.restore(); rr(c, 48, -26, 16, 28, 7, '#3f9b46') },
  nan: c => { rr(c, -44, -4, 88, 50, 12, '#e13f28'); rr(c, -54, -14, 108, 14, 7, '#dfe9ea'); rr(c, -68, 8, 22, 11, 5, INK); rr(c, 46, 8, 22, 11, 5, INK); for (const [x, y, r] of [[-24, -34, 15], [4, -46, 20], [30, -32, 14]]) circ(c, x, y, r, '#ffffffcc'); poly(c, [[-26, 60], [-14, 46], [-4, 60]], '#ffcf33'); poly(c, [[-6, 60], [6, 44], [18, 60]], '#ffcf33') }
});

Object.assign(ICON, {
  hidden: c => { for (const [x, y, s] of [[-50, 2, .5], [50, 2, .5], [-24, 26, .62], [26, 26, .62]]) mini(c, x, y, s, '#e13f28', 14); mini(c, 0, -20, .66, '#e13f28', 14); c.strokeStyle = '#ffcf33'; c.lineWidth = 8; c.beginPath(); c.arc(0, -22, 34, 0, 7); c.stroke(); line(c, [[25, 3], [44, 24]], '#ffcf33', 11) },
  crackers: c => { for (let i = 0; i < 8; i++) at(c, 0, 0, 1, i * .785, k => poly(k, [[-9, -28], [9, -28], [0, -62]], i % 2 ? '#ff8a3c' : '#ffcf33')); at(c, 0, 0, 1.15, -.3, k => { rr(k, -28, -17, 56, 34, 5, '#e13f28'); rr(k, -6, -17, 12, 34, 0, '#ffcf33'); poly(k, [[-28, -17], [-28, 17], [-50, 23], [-42, 0], [-50, -23]], '#1f6fc9'); poly(k, [[28, -17], [28, 17], [50, 23], [42, 0], [50, -23]], '#1f6fc9') }) },
  frenzy: c => { rr(c, -9, -60, 18, 14, 4, INK); circ(c, 0, 4, 52, INK); circ(c, 0, 4, 44, '#fffdf7'); c.fillStyle = '#e13f28'; c.beginPath(); c.moveTo(0, 4); c.arc(0, 4, 44, -1.57, 2.2); c.fill(); c.fillStyle = INK; c.font = '800 50px Overpass'; c.textAlign = 'center'; c.fillText('5', 0, 22) },
  dice: c => { for (const [x, y, r, p] of [[-28, 24, -.2, [[-9, -9], [9, 9], [9, -9], [-9, 9]]], [30, 26, .22, [[0, 0], [-10, -10], [10, 10]]]]) at(c, x, y, 1, r, k => { rr(k, -23, -23, 46, 46, 10, '#fffdf7'); for (const [a, b] of p) circ(k, a, b, 5, INK) }); el(c, 0, -8, 66, 13, INK); rr(c, -36, -56, 72, 48, 14, INK); rr(c, -36, -22, 72, 11, 0, '#e13f28') },
  pudding: c => { for (let i = 0; i < 5; i++) poly(c, [[-22 + i * 9, -34], [-17 + i * 9, -58 - (i % 2) * 12], [-10 + i * 9, -34]], i % 2 ? '#ffcf33' : '#ff8a3c'); circ(c, 0, 6, 44, '#9a5a34'); c.fillStyle = '#e8622c'; c.beginPath(); c.arc(0, 6, 44, Math.PI, 0); c.quadraticCurveTo(32, 28, 20, 10); c.quadraticCurveTo(8, 34, -4, 10); c.quadraticCurveTo(-20, 30, -26, 10); c.quadraticCurveTo(-38, 22, -44, 6); c.fill(); circ(c, -14, 32, 5, INK); circ(c, 16, 34, 5, INK); el(c, 0, 52, 58, 7, '#dfe9ea') }
});

ICON.board = c => { c.lineJoin = 'round'; const P = [[-62, 36], [-20, 36], [22, 36], [62, 22], [62, -14], [22, -22], [-20, -22], [-60, -34]]; line(c, P, '#121614', 34); P.forEach(([x, y], i) => rr(c, x - 14, y - 12, 28, 24, 6, ['#ffcf33', '#e13f28', '#8fe0c8', '#f58ab4', '#1f6fc9', '#fffdf7', '#e8622c', '#ffcf33'][i])); mini(c, 22, 14, .5, '#e13f28', 0); at(c, -30, 2, 1, -.25, k => { rr(k, -17, -17, 34, 34, 8, '#fffdf7'); for (const [x, y] of [[-8, -8], [0, 0], [8, 8]]) circ(k, x, y, 4, INK) }) };

ICON.penguin = c => { el(c, 0, 34, 70, 22, '#bfe6f5'); el(c, 0, 29, 66, 19, '#eaf8fd'); for (const [x, y, s, r, f] of [[24, -6, .92, 0, '#e13f28'], [-34, 14, .8, 1.25, '#ffcf33']]) at(c, x, y, s, r, k => { el(k, -10, 36, 11, 6, '#f28a1c'); el(k, 10, 36, 11, 6, '#f28a1c'); for (const d of [-1, 1]) at(k, d * 28, 0, 1, d * -.5, q => el(q, d * 4, 10, 8, 22, '#07182b')); el(k, 0, 0, 33, 39, '#07182b'); el(k, 0, 8, 24, 29, '#fff'); circ(k, 0, -31, 25, '#07182b'); el(k, -8, -29, 10, 12, '#fff'); el(k, 8, -29, 10, 12, '#fff'); circ(k, -7, -31, 4, '#07182b'); circ(k, 7, -31, 4, '#07182b'); poly(k, [[-7, -23], [7, -23], [0, -12]], '#f28a1c'); rr(k, -26, -14, 52, 12, 6, f) }) };

ICON.dodge = c => { at(c, 40, 6, 1, .25, k => { mini(k, 0, 0, .82, '#ffcf33', 1, { out: 1 }) }); for (let i = 1; i < 4; i++) { c.globalAlpha = .5 - i * .12; circ(c, 2 - i * 19, 0 + i * 5, 23 - i * 3, '#ffcf33') } c.globalAlpha = 1; at(c, 4, 0, 1, .5, k => { circ(k, 0, 0, 27, '#07182b'); circ(k, 0, 0, 23, '#f28a1c'); line(k, [[-21, 0], [21, 0]], '#07182b', 4); k.strokeStyle = '#07182b'; k.lineWidth = 4; k.beginPath(); k.arc(-26, 0, 22, -.8, .8); k.stroke(); k.beginPath(); k.arc(26, 0, 22, 2.34, 3.94); k.stroke() }) };

ICON.giant = c => { mini(c, 0, -10, 1.35, '#ffcf33', 3); for (const [x, y, f, h] of [[-62, 42, '#e13f28', 0], [62, 42, '#1f6fc9', 4], [-34, 52, '#8fe0c8', 1], [36, 52, '#f58ab4', 2]]) mini(c, x, y, .34, f, h) };
ICON.oscars = c => { c.fillStyle = '#ffffff26'; c.beginPath(); c.moveTo(-14, -66); c.lineTo(14, -66); c.lineTo(58, 56); c.lineTo(-58, 56); c.fill(); rr(c, -24, 40, 48, 16, 4, INK); rr(c, -15, 28, 30, 14, 3, '#59626e'); poly(c, [[-13, 28], [13, 28], [19, -14], [-19, -14]], '#ffcf33'); circ(c, 0, -32, 15, '#ffcf33'); line(c, [[-17, -10], [-6, 8], [6, 8], [17, -10]], '#e0a800', 6) };
ICON.seat = c => { for (let i = 0; i < 7; i++) poly(c, [[-54 + i * 16, 46], [-46 + i * 16, 6 - (i % 2) * 16], [-38 + i * 16, 46]], i % 2 ? '#ffcf33' : '#ff8a3c'); rr(c, -28, -10, 56, 14, 5, INK); rr(c, -28, -56, 12, 92, 5, INK); rr(c, 16, -10, 12, 46, 5, INK); mini(c, 4, -34, .62, '#8fe0c8', 1) };

ICON.golf = c => { el(c, 6, 40, 72, 17, '#2f6d3a'); el(c, 6, 36, 68, 14, '#7cc46a'); el(c, 30, 36, 13, 5, INK); line(c, [[30, 36], [30, -58]], '#fff', 5); poly(c, [[30, -58], [68, -44], [30, -28]], '#e13f28'); for (let i = 0; i < 4; i++) at(c, -28, -14, 1, i * 1.571 + .5, k => rr(k, 0, -5, 34, 10, 3, '#ffcf33')); poly(c, [[-38, 34], [-18, 34], [-23, -14], [-33, -14]], '#c98d55'); circ(c, -28, -14, 6, INK); circ(c, 6, 32, 9, INK); circ(c, 6, 32, 7, '#fff') };
ICON.head = c => { mini(c, 0, 16, 1.25, '#8fe0c8', -1); rr(c, -46, -50, 92, 44, 8, INK); rr(c, -40, -45, 80, 34, 5, '#ffcf33'); c.fillStyle = INK; c.font = '800 26px Overpass'; c.textAlign = 'center'; c.fillText('Magpie', 0, -19) };
ICON.tanks = c => { at(c, -10, 14, 1, -.35, k => { rr(k, -46, -36, 88, 14, 6, INK); rr(k, -46, 24, 88, 14, 6, INK); rr(k, -40, -28, 78, 56, 9, '#fff'); rr(k, -36, -24, 70, 48, 7, '#e13f28'); rr(k, 10, -8, 56, 16, 5, INK); rr(k, 14, -5, 50, 9, 3, '#dfe9ea') }); mini(c, -12, 10, .58, '#ffcf33', 4); c.setLineDash([7, 8]); line(c, [[52, -14], [70, -46]], '#fff', 4); c.setLineDash([]); circ(c, 70, -50, 8, '#fff') };
ICON.square = c => { at(c, 0, 0, 1, .785, k => { rr(k, -44, -44, 88, 88, 4, '#121614'); rr(k, -38, -38, 76, 76, 2, '#2f6d9a') }); for (const [a, f] of [[.785, '#e13f28'], [2.356, '#ffcf33'], [3.927, '#8fe0c8'], [5.498, '#f58ab4']]) at(c, Math.cos(a) * 46, Math.sin(a) * 46, 1, a + 1.571, k => rr(k, -17, -5, 34, 10, 4, f)); circ(c, 9, -7, 11, '#fff') };
ICON.fishing = c => { line(c, [[24, -64], [24, -8]], '#fff', 3); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.arc(17, -6, 8, 0, 3.6); c.stroke(); poly(c, [[-26, 26], [-62, 2], [-58, 50]], '#ffcf33'); el(c, 6, 26, 42, 23, '#ffcf33'); poly(c, [[-4, 6], [22, 6], [4, -12]], '#ffcf33'); circ(c, 32, 20, 5, INK); c.strokeStyle = INK; c.lineWidth = 3; c.beginPath(); c.arc(16, 26, 12, -.9, .9); c.stroke() };

ICON.scribble = c => { c.lineCap = 'round'; c.lineJoin = 'round'; for (const [w, f] of [[17, INK], [10, '#8fe0c8']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(-66, 34); c.bezierCurveTo(-40, 4, -20, 50, 4, 30); c.stroke() } for (const [w, f] of [[17, '#ffcf33'], [7, '#ff5a3c']]) { c.strokeStyle = f; c.lineWidth = w; c.beginPath(); c.moveTo(24, 46); c.lineTo(36, 34); c.lineTo(48, 48); c.lineTo(62, 34); c.stroke() } mini(c, -30, -8, .72, '#ffcf33', 0); at(c, 44, -26, 1, .7, k => { rr(k, -8, -36, 16, 48, 3, '#fff'); poly(k, [[-8, 12], [8, 12], [0, 28]], INK) }) };
ICON.dgolf = c => { el(c, 0, 38, 72, 18, '#1c5a3a'); el(c, 0, 34, 66, 15, '#7cc46a'); el(c, -30, 36, 24, 8, '#2bb3cf'); el(c, 46, 34, 10, 4, INK); line(c, [[46, 34], [46, -30]], '#fff', 5); poly(c, [[46, -30], [74, -18], [46, -6]], '#e13f28'); circ(c, 8, 10, 20, '#fff'); circ(c, 8, 10, 15, '#e13f28'); circ(c, 8, 10, 7, '#fff'); for (let i = 0; i < 4; i++) at(c, -34, -22, 1, i * 1.571 + .4, k => rr(k, 0, -5, 32, 10, 3, '#ffcf33')); circ(c, -34, -22, 6, INK) };
ICON.carts = c => { el(c, 0, 40, 66, 10, '#00000040'); for (const x of [-36, 36]) { circ(c, x, 28, 17, INK); circ(c, x, 28, 7, '#dfe9ea') } poly(c, [[-60, -4], [58, 6], [64, 26], [-60, 26]], '#e13f28'); rr(c, -60, 14, 124, 9, 3, '#fff'); mini(c, -14, -20, .8, '#ffcf33', 1); line(c, [[24, 4], [12, -14]], INK, 6) };

ICON.forts = c => { for (const [x, y, f] of [[-36, 18, 0], [-6, 18, 1], [24, 18, 0], [-36, -12, 1], [24, -12, 1], [-6, -42, 0]]) { rr(c, x - 3, y - 3, 34, 34, 5, INK); rr(c, x, y, 28, 28, 3, f ? '#fff' : '#c98d55'); if (f) rr(c, x, y + 10, 28, 18, 3, '#1f8fd6'); else line(c, [[x + 5, y + 5], [x + 23, y + 23]], '#7a4a22', 4) } rr(c, -5, -10, 26, 26, 4, '#ffcf33'); rr(c, 5, -10, 6, 26, 0, '#e13f28'); at(c, 56, -40, .62, -.5, k => thong(k, '#ffcf33')) };
ICON.dojang = c => { rr(c, -70, 34, 140, 20, 6, INK); rr(c, -67, 32, 134, 14, 5, '#e13f28'); rr(c, -68, -8, 50, 14, 5, '#8bd8ea'); rr(c, 22, -8, 46, 14, 5, '#8fe0c8'); mini(c, -40, -32, .56, '#ffcf33', 0); mini(c, 0, 10, .62, '#fff', 3); rr(c, 40, -44, 11, 36, 5, '#5fc46a'); rr(c, 29, -36, 8, 17, 4, '#5fc46a'); rr(c, 54, -40, 8, 17, 4, '#5fc46a') };
ICON.marble = c => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5 - j % 2; i++) circ(c, -52 + i * 26 + j % 2 * 13, -26 + j * 22, 4, '#ffd9a0'); for (const [x, f] of [[-60, '#1f8fd6'], [-19, '#ffcf33'], [22, '#e8622c']]) rr(c, x, 38, 38, 20, 4, f); for (const [x, y, f] of [[-36, -48, '#e13f28'], [8, -14, '#8fe0c8'], [38, 22, '#f58ab4']]) { circ(c, x, y, 14, INK); circ(c, x, y, 11, f); circ(c, x - 4, y - 4, 3, '#fff') } };

ICON.drop = c => { rr(c, -70, 16, 64, 14, 4, '#5fc46a'); at(c, 70, 18, 1, -1.1, k => rr(k, -62, 0, 62, 14, 4, '#e13f28')); mini(c, -38, -14, .7, '#ffcf33', 0); at(c, 28, 34, 1, .5, k => mini(k, 0, 0, .62, '#8fe0c8', 2)); label2(c, 'T', -38, 56); label2(c, 'F', 58, -34) };
const label2 = (c, s, x, y) => { c.font = '800 30px Overpass'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText(s, x, y) };
ICON.where = c => { poly(c, [[-62, 4], [-46, -20], [-22, -36], [-6, -44], [8, -30], [18, -26], [26, -52], [40, -22], [62, 4], [60, 28], [44, 48], [28, 46], [12, 30], [-14, 26], [-40, 40], [-56, 34]], '#ffe2a0'); el(c, 40, 62, 9, 6, '#ffe2a0'); circ(c, 6, -20, 20, INK); poly(c, [[-9, -10], [21, -10], [6, 16]], INK); circ(c, 6, -20, 9, '#e13f28') };
ICON.who = c => { circ(c, 0, -8, 50, INK); circ(c, 0, -8, 44, '#fffdf7'); c.font = '800 74px Overpass'; c.textAlign = 'center'; c.fillStyle = '#e13f28'; c.fillText('?', 0, 18); at(c, 0, -50, 1, -.1, k => { el(k, 0, 0, 52, 9, '#5a3a22'); rr(k, -28, -28, 56, 28, 10, '#5a3a22'); rr(k, -28, -9, 56, 8, 0, '#e8b05a') }) };
ICON.prawns = c => { for (const [x, y, s, f] of [[-32, -18, .8, 1], [30, -26, .7, -1], [2, 22, 1.05, 1]]) at(c, x, y, s, 0, k => { k.scale(f, 1); k.lineCap = 'round'; for (const [w, q] of [[27, INK], [20, '#ff9a6a']]) { k.strokeStyle = q; k.lineWidth = w; k.beginPath(); k.arc(0, 0, 24, -2.6, 1.7); k.stroke() } k.strokeStyle = '#e8622c'; k.lineWidth = 3; for (const a of [-1.6, -.8, 0, .8]) line(k, [[Math.cos(a) * 15, Math.sin(a) * 15], [Math.cos(a) * 33, Math.sin(a) * 33]], '#e8622c', 3); circ(k, -20, -14, 3.5, INK); line(k, [[-26, -20], [-46, -34]], '#ff9a6a', 3) }) };
ICON.inorder = c => { for (const [i, f] of ['#e13f28', '#ffcf33', '#8fe0c8', '#fff'].entries()) { const h = 28 + i * 20; rr(c, -66 + i * 34, 48 - h, 30, h, 5, INK); rr(c, -63 + i * 34, 51 - h, 24, h - 3, 3, f); c.font = '800 20px Overpass'; c.textAlign = 'center'; c.fillStyle = INK; c.fillText(i + 1, -51 + i * 34, 42) } };

ICON.bomber = c => { rr(c, -66, -50, 132, 100, 8, '#1c5a3a'); for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) if ((x + y) % 2) { rr(c, -62 + x * 32, -46 + y * 32, 28, 28, 4, x === 3 ? '#c98d55' : '#2f7d46') } at(c, 0, 4, 1.05, -.35, k => { poly(k, [[-54, -24], [-28, 0], [-54, 24]], '#ffcf33'); poly(k, [[54, -24], [28, 0], [54, 24]], '#ffcf33'); rr(k, -34, -22, 68, 44, 8, INK); rr(k, -31, -19, 62, 38, 6, '#e13f28'); rr(k, -8, -19, 16, 38, 0, '#fff') }) };
ICON.garage = c => { rr(c, -44, -18, 88, 66, 7, INK); rr(c, -40, -14, 80, 58, 5, '#d9a86a'); rr(c, -8, -14, 16, 58, 0, '#c98d55'); c.font = '800 46px Overpass'; c.textAlign = 'center'; c.fillStyle = '#fff'; c.fillText('?', 0, 32); at(c, 40, -34, 1, .25, k => { rr(k, -21, -20, 46, 34, 6, INK); rr(k, -18, -17, 40, 28, 4, '#fff'); k.font = '800 25px Overpass'; k.textAlign = 'center'; k.fillStyle = '#3f9b46'; k.fillText('$', 2, 6) }) };
ICON.stack = c => { for (const [x, y, w] of [[0, 34, 84], [6, 10, 72], [2, -14, 60], [20, -44, 60]]) { rr(c, x - w / 2, y, w, 22, 5, INK); rr(c, x - w / 2 + 3, y + 3, w - 6, 16, 3, '#e13f28'); rr(c, x - w / 2 + 3, y + 3, w - 6, 7, 3, '#fff') } };
ICON.torch = c => { poly(c, [[-34, 14], [70, -50], [78, 34]], '#ffe27a'); circ(c, 46, -8, 10, INK); circ(c, 43, -10, 3, '#fff'); circ(c, 50, -10, 3, '#fff'); mini(c, -44, 4, .72, '#f58ab4', 1); at(c, -20, 20, 1, -.12, k => { rr(k, -14, -8, 32, 16, 5, INK); rr(k, 14, -12, 10, 24, 3, '#ffcf33') }) };
