import { TRIVIA, FIBS, MINDS, LIKELY, SKETCH } from './content.js';
import { ask, sleep, show, tell, tag, esc, shuffle, standings, loop, sfx, hit, view } from './tv.js';
import { at, circ, el, rr, line, poly, present, prawn, mango, star, spider, esky, balloon, pav, face, nan } from './art.js';

const LET = [['#e13f28', '#fff'], ['#ffcf33', '#07323b'], ['#1f6fc9', '#fff'], ['#2f7d36', '#fff']];
// Deal without repeats until a list runs out, even across refreshes
function deal(key, list, n) {
  let used = []; try { used = JSON.parse(localStorage.getItem('bx-' + key)) || [] } catch {}
  let free = list.map((_, i) => i).filter(i => !used.includes(i)); if (free.length < n) { used = []; free = list.map((_, i) => i) }
  const pick = shuffle(free).slice(0, n); try { localStorage.setItem('bx-' + key, JSON.stringify([...used, ...pick])) } catch {}
  return pick.map(i => list[i]);
}
const norm = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9 ]/g, '').replace(/^(a|an|the|some|my|your) /, '').replace(/\s+/g, ' ').trim().replace(/([^s])s$/, '$1');
function near(a, b) {   // allow a typo in longer words
  if (a === b) return true; if (Math.min(a.length, b.length) < 5 || Math.abs(a.length - b.length) > 1) return false;
  let r = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(n[j - 1] + 1, r[j] + 1, r[j - 1] + (a[i - 1] !== b[j - 1])); r = n }
  return r[b.length] <= 1;
}
const text = (s, n = 45) => String(s).replace(/\s+/g, ' ').trim().slice(0, n);

async function trivia(ps) {
  const qs = deal('trivia', TRIVIA, 10);
  for (let i = 0; i < qs.length; i++) {
    const [q, right, wrong] = qs[i], opts = shuffle([right, ...wrong]);
    const grid = f => `<div class="grid">${opts.map((o, j) => `<div class="a ${f ? (o === right ? 'yes' : 'no') : ''}" style="--c:${LET[j][0]};--k:${LET[j][1]}">${esc(o)}${f ? `<span class="who">${f(j)}</span>` : ''}</div>`).join('')}</div>`;
    const head = `<p class="sub">Question ${i + 1} of ${qs.length}</p><h2 class="q">${esc(q)}</h2>`;
    show(head + grid()); const t0 = Date.now(), when = new Map();
    const a = await ask(ps, () => ({ v: 'choice', prompt: q, opts: opts.map((o, j) => ({ id: j, label: o, c: LET[j][0], k: LET[j][1] })) }), 20, { check: p => { when.set(p, Date.now() - t0) } });
    let any = 0; for (const [p, j] of a) if (opts[j] === right) { p.pts += 500 + Math.round(Math.max(0, 1 - when.get(p) / 20000) * 50) * 10; any = 1 }
    show(head + grid(j => [...a].filter(x => +x[1] === j).map(x => tag(x[0])).join(''))); any ? sfx.good() : sfx.bad();
    tell(ps, p => opts[a.get(p)] === right ? 'Correct' : a.has(p) ? 'Not this time' : 'Too slow', p => opts[a.get(p)] === right ? `${p.pts} points so far.` : `It was ${right}.`);
    await sleep(4500); if (i % 4 === 3 && i < qs.length - 1) await standings(ps);
  }
}

// Shared by Fib and Sketch: vote on a list of made-up answers plus the true one, then reveal
async function bluff(ps, opts, truth, frame, prompt, { skip, artist } = {}) {
  opts = shuffle(opts); const row = (o, x = '', c = '') => `<div class="a ${c}">${esc(o.text)}${x}</div>`;
  show(frame(opts.map(o => row(o)).join('')));
  const voters = ps.filter(p => p !== skip);
  if (skip) tell([skip], 'Keep a straight face', 'They are guessing your drawing.');
  const v = await ask(voters, p => ({ v: 'choice', prompt, opts: opts.map((o, i) => ({ id: i, label: o.text, off: o.by.includes(p) ? 'You wrote this' : '' })) }), 30, { check: (p, i) => !opts[i] || opts[i].by.includes(p) ? 'Pick another one.' : '' });
  const pick = i => [...v].filter(x => +x[1] === i).map(x => x[0]), shown = new Set();
  const draw = () => show(frame(opts.map((o, i) => shown.has(i) ? row(o, `<span class="who">${pick(i).map(tag).join('')}</span><span class="note">${o === truth ? 'The truth' : o.by.length ? `Made up by ${o.by.map(p => esc(p.name)).join(' and ')}` : 'Made up by the computer'}</span>`, o === truth ? 'yes' : 'no') : row(o)).join('')));
  for (const i of shuffle(opts.map((_, i) => i).filter(i => opts[i] !== truth && pick(i).length))) {
    shown.add(i); draw(); sfx.bad(); opts[i].by.forEach(p => { p.pts += 500 * pick(i).length }); await sleep(2800);
  }
  const ti = opts.indexOf(truth); shown.add(ti); draw(); pick(ti).length ? sfx.good() : sfx.bad();
  pick(ti).forEach(p => { p.pts += 1000 }); if (artist) artist.pts += 500 * pick(ti).length;
  tell(ps, p => pick(ti).includes(p) ? 'You got it' : 'Look up', p => `${p.pts} points so far.`); await sleep(5000);
}
function merge(got, clean) { const o = []; for (const [p, s] of got) { const t = clean(s), m = o.find(x => norm(x.text) === norm(t)); m ? m.by.push(p) : o.push({ text: t, by: [p] }) } return o }

async function fib(ps) {
  const qs = deal('fib', FIBS, 5);
  for (let i = 0; i < qs.length; i++) {
    const [q, truth, alts, house] = qs[i], ok = [truth, ...alts].map(norm), gap = q.replace('___', '______');
    show(`<p class="sub">Fact ${i + 1} of ${qs.length}. Make up a fake answer that sounds true.</p><h2 class="q">${esc(gap)}</h2>`);
    const got = await ask(ps, () => ({ v: 'text', prompt: gap, max: 40, ph: 'Your best lie' }), 60, { done: 'Sneaky', check: (p, s) => !norm(s) ? 'Type an answer.' : ok.some(x => near(x, norm(s))) ? 'Too close to the truth! Try a different one.' : '' });
    const T = { text: truth, by: [] }, opts = [T, ...merge(got, s => text(s).replace(/\.$/, ''))];
    for (const h of shuffle(house)) if (opts.length < 4 && !opts.some(o => norm(o.text) === norm(h))) opts.push({ text: h, by: [] });
    await bluff(ps, opts, T, g => `<h2 class="q" style="font-size:2.9rem">${esc(gap)}</h2><div class="grid ${opts.length > 8 ? 'many' : ''}">${g}</div>`, 'Which one is true?');
    if (i % 2 && i < qs.length - 1) await standings(ps);
  }
}

const PEN = ['#07323b', '#e13f28', '#ffcf33', '#3f9b46', '#1f8fd6', '#a5632c'];
const okArt = a => Array.isArray(a) ? a.slice(0, 600).filter(l => Array.isArray(l?.p) && l.p.length > 1 && l.p.length < 9000 && l.p.every(Number.isFinite)) : [];
function paint(c, art) {
  const x = c.getContext('2d'), k = c.width / 1000; x.lineCap = x.lineJoin = 'round';
  for (const l of art) { x.strokeStyle = PEN[l.c] || PEN[0]; x.lineWidth = (l.w ? 22 : 9) * k; x.beginPath(); for (let i = 0; i + 1 < l.p.length; i += 2) x[i ? 'lineTo' : 'moveTo'](l.p[i] * k, l.p[i + 1] * k); if (l.p.length === 2) x.lineTo(l.p[0] * k + .1, l.p[1] * k); x.stroke() }
}
async function sketch(ps) {
  const pr = deal('sketch', SKETCH, ps.length * 2), mine = new Map(ps.map((p, i) => [p, pr[i]]));
  show(`<div class="mid"><h1>Draw what's on your phone</h1><p>Everyone has something different. Don't let anyone see.</p></div>`);
  const art = await ask(ps, p => ({ v: 'draw', prompt: mine.get(p) }), 90, { done: 'Hung on the fridge' });
  const list = shuffle([...art]).map(([p, a]) => [p, okArt(a)]).filter(x => x[1].length);
  for (let i = 0; i < list.length; i++) {
    const [p, a] = list[i], truth = mine.get(p), others = ps.filter(x => x !== p);
    const pic = side => { show(`<div class="gallery"><canvas width="900" height="900"></canvas><div>${side}</div></div>`); paint(document.querySelector('.gallery canvas'), a) };
    pic(`<h2 style="font-size:4rem">${esc(p.name)} drew this.</h2><p style="font-size:2.1rem;margin-top:1.5rem;line-height:1.4">Everyone else, type a title that could fool people.</p>`);
    tell([p], 'Your drawing is up', 'Say nothing.');
    const got = await ask(others, () => ({ v: 'text', prompt: `What did ${p.name} draw?`, max: 45, ph: 'a kangaroo in a hat' }), 45, { check: (_, s) => !norm(s) ? 'Type a title.' : near(norm(s), norm(truth)) ? "That's the real title! Try a different one to fool the others." : '' });
    const T = { text: truth, by: [] }, opts = [T, ...merge(got, s => text(s).toLowerCase())], spare = pr[ps.length + ps.indexOf(p)];
    if (opts.length < 4) opts.push({ text: spare, by: [] });
    await bluffPic(ps, opts, T, a, p);
  }
}
async function bluffPic(ps, opts, T, a, p) {
  // same as bluff, but the picture has to be repainted whenever the stage changes
  const box = document.querySelector('#stage'), ob = new MutationObserver(() => { const c = box.querySelector('.gallery canvas'); if (c && !c.dataset.p) { c.dataset.p = 1; paint(c, a) } });
  ob.observe(box, { childList: true });
  try { await bluff(ps, opts, T, g => `<div class="gallery"><canvas width="900" height="900"></canvas><div class="grid ${opts.length > 6 ? 'many' : ''}">${g}</div></div>`, 'What is the real title?', { skip: p, artist: p }) } finally { ob.disconnect() }
}

async function minds(ps) {
  const qs = deal('minds', MINDS, 6);
  for (let i = 0; i < qs.length; i++) {
    const head = `<p class="sub">Round ${i + 1} of ${qs.length}. Match the others, no talking.</p><h2 class="q">${esc(qs[i])}</h2>`;
    show(head); const got = await ask(ps, () => ({ v: 'text', prompt: qs[i], max: 30 }), 35, { check: (_, s) => norm(s) ? '' : 'Type an answer.' });
    const gr = []; for (const [p, s] of got) { const g = gr.find(x => near(x.k, norm(s))); g ? g.ps.push(p) : gr.push({ k: norm(s), t: text(s, 30), ps: [p] }) }
    gr.sort((a, b) => b.ps.length - a.ps.length); let any = 0;
    for (const g of gr) if (g.ps.length > 1) { any = 1; g.ps.forEach(p => { p.pts += 100 * g.ps.length }) }
    show(`<h2 class="q" style="font-size:3rem;margin:0 auto">${esc(qs[i])}</h2><div class="grid" style="margin:auto 0">${gr.map(g => `<div class="a ${g.ps.length > 1 ? '' : 'no'}" ${gr.length > 8 ? 'style="font-size:1.6rem;min-height:4.4rem;padding:.6rem 1.2rem"' : ''}>${esc(g.t)}<span class="who">${g.ps.map(tag).join('')}</span></div>`).join('') || '<p>No answers.</p>'}</div>`);
    any ? sfx.good() : sfx.bad(); tell(ps, p => (gr.find(g => g.ps.includes(p))?.ps.length || 0) > 1 ? 'Great minds' : 'On your own', p => `${p.pts} points so far.`); await sleep(6000);
  }
}

async function likely(ps) {
  const qs = deal('likely', LIKELY, 7);
  for (let i = 0; i < qs.length; i++) {
    show(`<p class="sub">Vote on your phone. ${i + 1} of ${qs.length}</p><h2 class="q">Who is most likely to ${esc(qs[i])}?</h2>`);
    const v = await ask(ps, () => ({ v: 'choice', prompt: `Most likely to ${qs[i]}`, opts: ps.map((p, j) => ({ id: j, label: p.name, c: p.color, k: p.ink })) }), 25);
    const n = ps.map((p, j) => ({ p, n: [...v.values()].filter(x => +x === j).length })), top = Math.max(...n.map(x => x.n));
    if (top) for (const [p, j] of v) if (n[j]?.n === top) p.pts += 100;
    show(`<h2 class="q" style="font-size:3rem">Most likely to ${esc(qs[i])}</h2><div class="bars">${n.filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 6).map(x => `<div style="--c:${x.p.color};--k:${x.p.ink};--w:${x.n / top * 100}%"><span>${esc(x.p.name)}</span><span>${x.n}</span></div>`).join('')}</div><p class="sub">100 points if you voted with the crowd.</p>`);
    sfx.good(); tell(ps, p => top && n[v.get(p)]?.n === top ? 'With the crowd' : 'Against the crowd', p => `${p.pts} points so far.`); await sleep(5500);
  }
}

// ---------- action games, drawn at 1920 x 1080 ----------
const label = (c, s, x, y, z = 34, f = '#fff', b = '#07323b') => { c.font = `800 ${z}px Figtree`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z / 5; c.strokeStyle = b; c.strokeText(s, x, y); c.fillStyle = f; c.fillText(s, x, y) };
const chips = (c, ps) => ps.forEach((p, i) => { const w = Math.min(190, 1560 / ps.length), x = 60 + i * w; rr(c, x, 28, w - 10, 62, 12, p.color); c.fillStyle = p.ink; c.textAlign = 'left'; c.font = '800 26px Figtree'; c.save(); c.beginPath(); c.rect(x, 28, w - 66, 62); c.clip(); c.fillText(p.name, x + 12, 68); c.restore(); c.textAlign = 'right'; c.font = '34px Shrikhand'; c.fillText(p.pts, x + w - 20, 71) });
const pops = () => { const l = []; return { add: (x, y, s, f) => l.push({ x, y, s, f, t: 0 }), draw(c, dt = .016) { for (const o of l) { o.t += dt; c.globalAlpha = Math.max(0, 1 - o.t); label(c, o.s, o.x, o.y - o.t * 90, 46, o.f); c.globalAlpha = 1 } while (l[0]?.t > 1) l.shift() } } };

async function eskyGame(ps) {
  const S = new Map(ps.map((p, i) => [p, { x: (i + 1) / (ps.length + 1), stun: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'slide' }) });
  const K = [[present, 1, .42], [mango, 1, .3], [prawn, 2, .16], [star, 5, .04]], items = [], pop = pops(), half = ps.length > 7 ? 66 : 84, Y = 960; let next = .8, clk = 0;
  await loop(60, (dt, t) => {
    clk = t;
    if ((next -= dt) < 0) {
      next = Math.max(.16, (.75 - t * .008) / Math.max(1, ps.length / 3)); const bad = Math.random() < .2 + t * .002; let r = Math.random() * .92, k = K[0]; for (const q of K) if ((r -= q[2]) < 0) { k = q; break }
      items.push({ x: 120 + Math.random() * 1680, y: -60, v: 330 + t * 5 + Math.random() * 160, d: bad ? spider : k[0], n: bad ? -3 : k[1], r: Math.random() * 6, w: bad ? 0 : Math.random() * 3 - 1.5 });
    }
    for (const [p, s] of S) { s.stun = Math.max(0, s.stun - dt); if (!s.stun && p.in.x != null) s.x += (p.in.x - s.x) * Math.min(1, dt * 16) }
    for (let i = items.length; i--;) {
      const o = items[i], y0 = o.y; o.y += o.v * dt; o.r += o.w * dt;
      if (y0 < Y - 40 && o.y >= Y - 40) { let b = null, bd = half + 16; for (const [p, s] of S) { const d = Math.abs(110 + s.x * 1700 - o.x); if (!s.stun && d < bd) { bd = d; b = [p, s] } }
        if (b) { b[0].pts = Math.max(0, b[0].pts + o.n); pop.add(o.x, Y - 90, o.n > 0 ? '+' + o.n : 'Spider!', o.n > 0 ? '#ffcf33' : '#fff'); if (o.n < 0) { b[1].stun = 1; hit(b[0], '#e13f28', 250); sfx.bad() } else sfx.get(); items.splice(i, 1); continue } }
      if (o.y > 1140) items.splice(i, 1);
    }
  }, c => {
    c.fillStyle = '#8bd8ea'; c.fillRect(0, 0, 1920, 1080); circ(c, 1500, 330, 120, '#ffcf33');
    c.fillStyle = '#b9743a'; for (let i = 0; i < 24; i++) c.fillRect(i * 81, 640, 74, 300); c.fillStyle = '#8f5526'; c.fillRect(0, 700, 1920, 16); c.fillRect(0, 850, 1920, 16);
    c.fillStyle = '#3f9b46'; c.fillRect(0, 920, 1920, 160);
    for (const o of items) at(c, o.x, o.y, o.d === star ? 1.1 : .95, o.r, o.d);
    [...S].forEach(([p, s]) => { const x = 110 + s.x * 1700; at(c, x, Y, half / 66, s.stun ? Math.sin(clk * 40) * .08 : 0, k => esky(k, p.color)); label(c, p.name, x, 1052, 32) });
    chips(c, ps); pop.draw(c);
  });
}

async function bombs(ps) {
  const S = new Map(ps.map((p, i) => { const a = i / ps.length * Math.PI * 2; return [p, { x: 960 + Math.cos(a) * 640, y: 580 + Math.sin(a) * 330, a: a + Math.PI, wet: 0, safe: 1, ammo: 3, re: 0, vx: 0, vy: 0 }] }));
  ps.forEach(p => { p.in = {}; view(p, { v: 'stick' }) });
  const B = [{ x: 960, y: 580, r: 46 }, { x: 470, y: 400, r: 78 }, { x: 1450, y: 400, r: 78 }, { x: 470, y: 800, r: 78 }, { x: 1450, y: 800, r: 78 }], sh = [], spl = [], pop = pops(); let clk = 0;
  const L = 60, R = 1860, T = 150, D = 1030;
  await loop(75, (dt, t) => {
    clk = t;
    for (const [p, s] of S) {
      s.wet = Math.max(0, s.wet - dt); s.safe = Math.max(0, s.safe - dt); if (s.ammo < 3 && (s.re += dt) > .9) { s.re = 0; s.ammo++ }
      const ix = s.wet || !p.on ? 0 : p.in.sx || 0, iy = s.wet || !p.on ? 0 : p.in.sy || 0; if (Math.hypot(ix, iy) > .2) s.a = Math.atan2(iy, ix);
      const e = Math.min(1, dt * 12); s.vx += (ix * 430 - s.vx) * e; s.vy += (iy * 430 - s.vy) * e; s.x += s.vx * dt; s.y += s.vy * dt;
      for (const b of B) { const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy) || 1, m = b.r + 38; if (d < m) { s.x = b.x + dx / d * m; s.y = b.y + dy / d * m } }
      s.x = Math.max(L, Math.min(R, s.x)); s.y = Math.max(T, Math.min(D, s.y));
      if (p.in.b) { p.in.b = 0; if (s.ammo && !s.wet) { s.ammo--; let a = s.a, best = .38;      // gentle aim help
          for (const [q, o] of S) if (q !== p && !o.wet) { const g = Math.atan2(o.y - s.y, o.x - s.x), d = Math.abs(Math.atan2(Math.sin(g - s.a), Math.cos(g - s.a))); if (d < best && Math.hypot(o.x - s.x, o.y - s.y) < 800) { best = d; a = g } }
          sh.push({ p, x: s.x + Math.cos(a) * 45, y: s.y + Math.sin(a) * 45, vx: Math.cos(a) * 950, vy: Math.sin(a) * 950, l: .95 }); sfx.throw() } }
    }
    for (let i = sh.length; i--;) {
      const o = sh[i]; o.x += o.vx * dt; o.y += o.vy * dt; o.l -= dt; let end = o.l < 0 || o.x < 20 || o.x > 1900 || o.y < 110 || o.y > 1070 || B.some(b => Math.hypot(o.x - b.x, o.y - b.y) < b.r);
      if (!end) for (const [q, s] of S) if (q !== o.p && Math.hypot(o.x - s.x, o.y - s.y) < 58) { end = true; if (!s.safe) { o.p.pts++; s.wet = 1.1; s.safe = 2.4; pop.add(s.x, s.y - 80, 'Splat!', '#fff'); hit(q, '#1f8fd6', 300); hit(o.p, '#ffcf33', 60) } break }
      if (end) { spl.push({ x: o.x, y: o.y, t: 0 }); sfx.splash(); sh.splice(i, 1) }
    }
    for (const s of spl) s.t += dt; while (spl[0]?.t > 6) spl.shift();
  }, c => {
    c.fillStyle = '#4aa851'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#43994a'; for (let i = 0; i < 10; i++) c.fillRect(i * 192, 110, 96, 970);
    c.fillStyle = '#b9743a'; c.fillRect(0, 0, 1920, 110);
    for (const s of spl) { c.globalAlpha = Math.max(0, .5 - s.t / 12); for (let i = 0; i < 7; i++) { const a = i * .9 + s.x, d = Math.min(1, s.t * 6) * 44; circ(c, s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 15, '#2b7fae') } circ(c, s.x, s.y, 30, '#2b7fae'); c.globalAlpha = 1 }
    for (const b of B.slice(1)) { circ(c, b.x, b.y, b.r + 6, '#fff'); circ(c, b.x, b.y, b.r - 6, '#2bb3cf'); at(c, b.x, b.y, .8, clk * .3 + b.x, k => { c.strokeStyle = '#fff'; c.lineWidth = 24; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.stroke(); c.strokeStyle = '#e13f28'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 32, i * 1.571, i * 1.571 + .78); c.stroke() } }) }
    for (const o of sh) at(c, o.x, o.y, .62, Math.atan2(o.vy, o.vx) + 1.57, k => balloon(k, o.p.color === '#2f7d36' ? '#8fe0c8' : o.p.color));
    for (const [p, s] of [...S].sort((a, b) => a[1].y - b[1].y)) {
      el(c, s.x, s.y + 42, 40, 13, '#00000030'); if (s.safe && !s.wet && Math.sin(clk * 25) > 0) c.globalAlpha = .55;
      at(c, s.x + Math.cos(s.a) * 58, s.y + Math.sin(s.a) * 58, 1, s.a, k => poly(k, [[0, -13], [20, 0], [0, 13]], '#fff'));
      at(c, s.x, s.y, 1, s.wet ? Math.sin(clk * 30) * .25 : 0, k => face(k, p, { out: s.wet > 0 })); c.globalAlpha = 1;
      label(c, p.name, s.x, s.y + 88, 28); for (let i = 0; i < 3; i++) circ(c, s.x - 20 + i * 20, s.y + 106, 7, i < s.ammo ? '#8bd8ea' : '#07323b88');
    }
    at(c, 960, 580, 1, clk * .5, k => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; line(k, [[0, 0], [Math.cos(a) * 190, Math.sin(a) * 190]], '#dfe9ea', 7) } for (const r of [80, 130, 182]) { const q = []; for (let i = 0; i < 5; i++) q.push([Math.cos(i * Math.PI / 2) * r, Math.sin(i * Math.PI / 2) * r]); line(k, q, '#ffffffcc', 3) } }); circ(c, 960, 580, 22, '#dfe9ea');
    chips(c, ps); pop.draw(c);
  });
}

async function pavGame(ps) {
  const S = new Map(ps.map(p => [p, { d: 0, back: 0, done: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'hold' }) });
  let st = 0, left = 3, clk = 0, place = 0, sn = 0; const pop = pops(), X0 = 130, X1 = 1330, H = 900 / Math.max(4, ps.length), yy = i => 160 + H * (i + .5) + (ps.length < 4 ? (4 - ps.length) * H / 2 : 0);
  const prize = [1000, 700, 500];
  await loop(100, (dt, t) => {
    clk = t;
    if ((left -= dt) < 0) { st = (st + 1) % 3; left = st === 0 ? 1.6 + Math.random() * 3.2 : st === 1 ? .55 + Math.random() * .7 : 1.3 + Math.random() * 1.4; if (st === 2) sfx.alarm(); if (st === 2) S.forEach(s => { s.grace = .3 }) }
    if (st === 0 && (sn -= dt) < 0) { sn = 1.7; sfx.snore() }
    let i = -1; for (const [p, s] of S) {
      i++; if (s.done) continue; const go = p.on && p.in.h === 1;
      if (s.back > 0) { s.back -= dt; s.d = Math.max(0, s.d - dt * .9); continue }
      if (st === 2) { s.grace -= dt; if (go && s.grace < 0 && s.d > 0) { s.back = 1.2; hit(p, '#e13f28', 400); sfx.bad(); pop.add(X0 + s.d * (X1 - X0), yy(i) - 30, 'Busted!', '#fff') } continue }
      if (go) s.d += dt * .062;
      if (s.d >= 1) { s.d = 1; s.done = ++place; p.pts = prize[place - 1] || 300; sfx.win(); pop.add(X1, yy(i) - 40, ['1st', '2nd', '3rd'][place - 1] || 'Safe', '#ffcf33'); view(p, { v: 'wait', title: 'You got the pav!', msg: 'Act natural.' }) }
    }
    return [...S].every(([p, s]) => s.done || !p.on) || place >= 3 && ps.length > 4;
  }, c => {
    c.fillStyle = st === 2 ? '#e13f28' : '#0a7480'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#c98d55'; c.fillRect(0, 150, 1440, 930); c.fillStyle = '#b67b45'; for (let y = 150; y < 1080; y += 62) c.fillRect(0, y, 1440, 4);
    c.fillStyle = st === 2 ? '#a92a18' : '#053c47'; c.fillRect(1440, 150, 480, 930);
    at(c, 1680, 480, 1.5, 0, k => nan(k, st, clk)); label(c, st === 0 ? 'Zzzzz' : st === 1 ? 'Hmm?' : 'WHO IS THAT?', 1680, 245, st === 2 ? 56 : 64, st === 2 ? '#ffcf33' : '#fff');
    rr(c, 1500, 900, 360, 24, 8, '#a5632c'); rr(c, 1530, 920, 24, 160, 0, '#a5632c'); rr(c, 1806, 920, 24, 160, 0, '#a5632c'); at(c, 1680, 850, 1.3, 0, pav);
    c.fillStyle = '#ffffff'; for (let y = 150; y < 1080; y += 40) c.fillRect(X1 + 48, y, 8, 22);
    [...S].forEach(([p, s], i) => { const y = yy(i), x = X0 + s.d * (X1 - X0), mv = p.in.h === 1 && st !== 2 && !s.done; if (i) { c.fillStyle = '#ffffff40'; c.fillRect(0, y - H / 2, 1380, 3) } el(c, x, y + 36, 38, 9, '#00000035'); at(c, x, y + (mv ? Math.abs(Math.sin(clk * 12)) * -9 : 0), Math.min(1, H / 125), mv ? Math.sin(clk * 12) * .1 : 0, k => face(k, p, { out: s.back > 0 })); if (x < 1100) { c.textAlign = 'left'; c.font = '800 30px Figtree'; c.fillStyle = '#07323b'; c.fillText(p.name, x + 62, y + 11) } });
    label(c, st === 2 ? "Don't move!" : st === 1 ? "She's stirring" : 'Sneak to the pavlova', 700, 98, 64); pop.draw(c);
  });
  for (const [p, s] of S) if (!s.done) p.pts = Math.round(s.d * 25) * 10;
}

export const GAMES = [
  { id: 'trivia', name: 'Aussie Kicks Quiz', min: 1, c: '#1f6fc9', k: '#fff', run: trivia, tag: 'Australia and taekwondo trivia', how: 'Ten questions about Australia and taekwondo. Faster right answers score more.' },
  { id: 'fib', name: 'Fair Dinkum Fibs', min: 2, c: '#ffcf33', k: '#07323b', run: fib, tag: 'Bluff with strange true facts', how: 'Finish a strange but true fact with a lie. Then find the real answer. Score when people fall for yours.' },
  { id: 'sketch', name: 'Fridge Art', min: 3, c: '#e13f28', k: '#fff', run: sketch, tag: 'Draw, then fool everyone', how: 'Draw something silly on your phone. Everyone invents a fake title for it, then guesses the real one.' },
  { id: 'minds', name: 'Great Minds', min: 2, c: '#ffffff', k: '#07323b', run: minds, tag: 'Match answers without talking', how: 'Type the answer you think everyone else will type. You only score if you match someone.' },
  { id: 'likely', name: 'Who, Me?', min: 3, c: '#f58ab4', k: '#07323b', run: likely, tag: 'Vote on your family', how: 'Vote for who is most likely to do it. Score when you vote with the crowd.' },
  { id: 'bombs', name: 'Water Bombs', min: 2, c: '#2f7d36', k: '#fff', run: bombs, tag: 'Backyard battle, 75 seconds', how: 'Run with your left thumb, throw with your right. One point for every person you soak. The pools and clothesline pole block throws.' },
  { id: 'esky', name: 'Esky Catch', min: 1, c: '#f28a1c', k: '#07323b', run: eskyGame, tag: 'Catch lunch, dodge redbacks', how: 'Slide your esky to catch falling food and presents. Prawns are worth 2, stars are worth 5. Redbacks cost you 3.' },
  { id: 'pav', name: 'Sneak the Pav', min: 1, c: '#6b3fa0', k: '#fff', run: pavGame, tag: "Don't wake Nan", how: 'Hold the button to sneak to the pavlova. Let go when Nan stirs. If she sees you move, you slide back.' },
];
