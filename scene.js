// The backyard at night. Drawn once per sky, then everything else sits on top.
export const SKY = {   // top, middle, horizon, fence, lawn
  dusk: ['#0a1733', '#17405a', '#d07f58', '#4a3328', '#1f4a35'], blue: ['#071430', '#123a68', '#4a8fae', '#2f3440', '#174238'], ember: ['#220d18', '#6b2620', '#e08440', '#4d2a1c', '#2f4a28'],
  green: ['#061d1c', '#0f463c', '#8fb06a', '#3a3524', '#1d5233'], plum: ['#1a0d26', '#472048', '#cf6d72', '#45263a', '#1f4238'], rose: ['#240f28', '#7a2a4a', '#f0946a', '#4f2a30', '#25483a']
};
const rnd = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
const BULB = ['#ffe2a0', '#ffd98a', '#ffe9bd', '#ffd98a', '#ffe2a0'];
export function scene(cv, name = 'dusk', phone = false) {
  const W = cv.width, H = cv.height, c = cv.getContext('2d'), r = rnd(77), S = SKY[name] || SKY.dusk, k = phone ? W / 760 : W / 1920, F = H * (phone ? .8 : .705), L = H * (phone ? .87 : .8);
  let g = c.createLinearGradient(0, 0, 0, F); g.addColorStop(0, S[0]); g.addColorStop(.62, S[1]); g.addColorStop(1, S[2]); c.fillStyle = g; c.fillRect(0, 0, W, H);
  for (let i = 0; i < (phone ? 70 : 170); i++) { c.globalAlpha = .25 + r() * .6; c.fillStyle = '#fff'; c.beginPath(); c.arc(r() * W, r() * F * .6, (.7 + r() * 1.5) * k, 0, 7); c.fill() } c.globalAlpha = 1;
  // Southern Cross
  { const x = W * (phone ? .8 : .285), y = H * (phone ? .16 : .42); c.fillStyle = '#fff'; for (const [a, b, s] of [[0, -52, 4.4], [6, 56, 5], [-38, 2, 4.6], [34, -10, 3.8], [16, 16, 2.4]]) { c.beginPath(); c.arc(x + a * k * .8, y + b * k * .8, s * k * .7, 0, 7); c.fill() } }
  // far hills and roofs
  const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), A = p(a), B = p(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t))})` };
  for (const [y, h, t] of [[.9, 40, .45], [.96, 60, .7]]) { c.fillStyle = mix(S[2], S[0], t); c.beginPath(); c.moveTo(0, F); for (let x = 0; x <= W; x += 14 * k) c.lineTo(x, F * y - (Math.sin(x / k / 97 + t * 9) * .5 + Math.sin(x / k / 41 + t * 4) * .35 + r() * .16) * h * k); c.lineTo(W, F + 20); c.lineTo(0, F + 20); c.fill() }
  const D = mix(S[0], '#000000', .25);
  if (!phone) {
    // the house, with the lights on
    c.fillStyle = D; c.beginPath(); c.moveTo(-10, H * .55); c.lineTo(150, H * .43); c.lineTo(330, H * .55); c.lineTo(350, H * .57); c.lineTo(318, H * .57); c.lineTo(318, L); c.lineTo(-10, L); c.fill(); c.fillRect(230, H * .42, 34, 90);
    for (const [x, w] of [[60, 76], [190, 76]]) { c.fillStyle = '#ffd98a'; c.fillRect(x, H * .61, w, 74); c.fillStyle = D; c.fillRect(x + w / 2 - 3, H * .61, 6, 74); c.fillRect(x, H * .61 + 34, w, 5) }
    // gum tree
    c.strokeStyle = D; c.lineCap = 'round'; const br = (x, y, a, l, w) => { const X = x + Math.cos(a) * l, Y = y + Math.sin(a) * l; c.lineWidth = w; c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .2) * l * .5, y + Math.sin(a + .2) * l * .5, X, Y); c.stroke(); if (w < 7) { c.fillStyle = D; for (let i = 0; i < 26; i++) { const q = r() * 7, d = r() * 62; c.save(); c.translate(X + Math.cos(q) * d, Y + Math.sin(q) * d * .6); c.rotate(1.2 + r() * .8); c.beginPath(); c.ellipse(0, 0, 21, 5, 0, 0, 7); c.fill(); c.restore() } return } br(X, Y, a - .25 - r() * .35, l * .74, w * .66); br(X, Y, a + .25 + r() * .3, l * .7, w * .6) };
    br(1840, L, -1.72, 250, 40);
  }
  // fence
  const pw = 58 * k; for (let x = 0, i = 0; x < W; x += pw, i++) { const o = r() * 10 * k; c.fillStyle = mix(S[3], '#000000', .1 + r() * .22); c.beginPath(); c.moveTo(x, L + 10); c.lineTo(x, F + o); c.lineTo(x + pw / 2, F - 14 * k + o); c.lineTo(x + pw - 4 * k, F + o); c.lineTo(x + pw - 4 * k, L + 10); c.fill(); c.fillStyle = mix(S[3], S[2], .45); c.beginPath(); c.moveTo(x, F + o); c.lineTo(x + pw / 2, F - 14 * k + o); c.lineTo(x + pw - 4 * k, F + o); c.lineTo(x + pw / 2, F - 9 * k + o); c.fill() }
  // lawn with pools of warm light
  g = c.createLinearGradient(0, L, 0, H); g.addColorStop(0, S[4]); g.addColorStop(1, mix(S[4], '#000000', .35)); c.fillStyle = g; c.fillRect(0, L, W, H - L);
  for (let i = 0; i < 6; i++) { const x = W * (.1 + i * .17), y = L + (H - L) * .5; g = c.createRadialGradient(x, y, 0, x, y, 210 * k); g.addColorStop(0, '#ffd98a30'); g.addColorStop(1, '#ffd98a00'); c.fillStyle = g; c.fillRect(0, L, W, H - L) }
  c.lineWidth = 2.4 * k; for (let i = 0; i < 900; i++) { const x = r() * W, y = L + r() * (H - L), h = (7 + r() * 11) * k; c.strokeStyle = r() < .5 ? mix(S[4], '#000000', .3) : mix(S[4], '#ffe9a0', .16); c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r() - .5) * 7 * k, y - h); c.stroke() }
  // the Hills hoist, with the washing still out
  { const x = phone ? W * .84 : 1660, y = L + (phone ? 26 * k : 46), s = phone ? k * .6 : 1, m = mix(S[3], '#ffffff', .45), ln = (a, b, q, r2, w, f = m) => { c.strokeStyle = f; c.lineWidth = w * s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x + a * s, y + b * s); c.lineTo(x + q * s, y + r2 * s); c.stroke() };
    ln(0, 0, 0, -330, 10); for (const q of [-190, -70, 80, 190]) { ln(0, -250, q, -322, 5); } ln(-190, -322, 190, -322, 4); ln(-150, -306, 150, -306, 2.5); ln(-14, -170, 34, -150, 7);
    const peg = (a, f, g2) => { c.fillStyle = f; c.save(); c.translate(x + a * s, y - 320 * s); c.scale(s, s); g2(); c.restore() }; const sq = (w, h) => () => { c.beginPath(); c.roundRect(-w / 2, 0, w, h, 4); c.fill() };
    peg(-150, '#c9573f', sq(58, 92)); peg(-84, '#dfe3e6', () => { c.beginPath(); c.moveTo(-34, 0); c.lineTo(34, 0); c.lineTo(48, 26); c.lineTo(30, 38); c.lineTo(26, 30); c.lineTo(26, 88); c.lineTo(-26, 88); c.lineTo(-26, 30); c.lineTo(-30, 38); c.lineTo(-48, 26); c.fill() }); peg(66, '#e0b04a', sq(76, 70)); for (const q of [130, 152]) peg(q, '#7fb8ab', () => { c.beginPath(); c.roundRect(-7, 0, 14, 40, 5); c.roundRect(-7, 30, 26, 13, 6); c.fill() }) }
}
/** The string of lights: an SVG with swags and bulbs, wide by high in its own units */
export function lights(n, swags, w = 1920, dip = 62) {
  let p = `M0 14`, b = ''; const sw = w / swags; for (let i = 0; i < swags; i++) p += ` Q${(i + .5) * sw} ${14 + dip * 2} ${(i + 1) * sw} 14`;
  for (let i = 0; i < n; i++) { const x = (i + .5) * w / n, t = (x % sw) / sw, y = 14 + dip * 4 * t * (1 - t), c = BULB[i % 5]; b += `<g class="b b${i % 3}" transform="translate(${x} ${y})"><circle cy="17" r="27" fill="${c}" opacity=".16"/><rect x="-5" y="-2" width="10" height="9" rx="2" fill="#0b1220"/><path d="M-7 7h14c5 9 1 19-7 23c-8-4-12-14-7-23z" fill="${c}"/></g>` }
  return `<svg viewBox="0 0 ${w} 130" preserveAspectRatio="xMidYMin slice"><path d="${p}" fill="none" stroke="#0b1220" stroke-width="4"/>${b}</svg>`;
}
