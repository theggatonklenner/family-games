import { hostNet, LOCAL } from './net.js';
import { ICON, HATS } from './art.js';
import { GAMES } from './games.js';
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
export const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const stage = $('#stage'), cv = $('#cv'), FAST = +(new URLSearchParams(location.search).get('fast') || 1);
const COL = [['#e13f28', '#fff'], ['#ffcf33', '#07323b'], ['#1f6fc9', '#fff'], ['#ffffff', '#07323b'], ['#f58ab4', '#07323b'], ['#2f7d36', '#fff'], ['#f28a1c', '#07323b'], ['#6b3fa0', '#fff'], ['#8fe0c8', '#07323b'], ['#7a4a1e', '#fff'], ['#b9d532', '#07323b'], ['#222b2e', '#fff']];
const MAX = COL.length;

// ---------- save, so a TV refresh keeps the room ----------
const load = k => { try { return JSON.parse(sessionStorage.getItem(k)) } catch { return null } };
const newCode = () => Array.from({ length: 4 }, () => 'BCDFGHJKLMNPRSTVWXZ'[Math.random() * 19 | 0]).join('');
const saved = load('bx') || {};
const code = saved.code || newCode();
export const P = new Map((saved.players || []).map(p => [p.pid, { ...p, on: false, seen: 0, in: {} }]));
const save = () => { try { sessionStorage.setItem('bx', JSON.stringify({ code, players: [...P.values()].map(({ pid, name, color, ink, hat, cup }) => ({ pid, name, color, ink, hat, cup })) })) } catch {} };
export const online = () => [...P.values()].filter(p => p.on);
const captain = () => online()[0];

// ---------- sound ----------
let ac, mute = false;
const wake = () => { ac ||= new AudioContext(); ac.resume() };
addEventListener('pointerdown', wake); addEventListener('keydown', wake);
export function beep(f, d = .12, type = 'triangle', v = .15, when = 0, to) {
  if (!ac || mute || ac.state !== 'running') return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + d);
}
export const sfx = {
  join: () => [523, 659, 784].forEach((f, i) => beep(f, .15, 'triangle', .15, i * .08)), in: () => beep(880, .08), tick: () => beep(1200, .04, 'square', .05),
  good: () => [659, 880].forEach((f, i) => beep(f, .16, 'triangle', .16, i * .09)), bad: () => beep(220, .3, 'sawtooth', .1, 0, 90),
  splash: () => beep(700, .22, 'sawtooth', .1, 0, 80), throw: () => beep(300, .12, 'sine', .14, 0, 700), get: () => beep(1000, .07, 'triangle', .1, 0, 1500),
  win: () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => beep(f, .22, 'triangle', .18, i * .13)), snore: () => beep(90, .7, 'sawtooth', .06, 0, 60), alarm: () => { beep(500, .1, 'square', .1); beep(750, .25, 'square', .1, .1) }
};

// ---------- phones ----------
let qn = 0, pending = null, game = null;       // game: the running one, null in the lobby
const net = hostNet(code, {
  onStatus: s => $('#st').textContent = s.direct || s.relay ? '' : 'Connecting to the internet',
  onMsg(pid, m) {
    let p = P.get(pid);
    if (m.t === 'join') {
      const name = String(m.name || '').trim().slice(0, 12) || 'Mystery';
      if (!p) {
        if (P.size >= MAX) { const old = [...P.values()].find(x => !x.on && !game); if (!old) return net.send(pid, { t: 'full' }); P.delete(old.pid) }
        const used = [...P.values()].map(x => x.color), c = COL.find(x => !used.includes(x[0]));
        p = { pid, color: c[0], ink: c[1], hat: P.size % HATS, cup: 0, in: {} }; P.set(pid, p); sfx.join();
      }
      const re = p.on || p.view; p.name = name; p.on = true; p.seen = Date.now(); save(); you(p); line();
      if (!game) lobbyViews(); else view(p, p.view || { v: 'wait', title: 'Game on', msg: "You're in the next one." }, re);
      if (!game && stage.dataset.s === 'lobby') cards();
      return;
    }
    if (!p) return m.t !== 'ping' ? 0 : net.send(pid, { t: 'gone' });
    p.seen = Date.now(); if (!p.on) { p.on = true; line(); if (!game) lobbyViews() }
    if (m.t === 'ping') net.send(pid, { t: 'pong' });
    if (m.t === 'in') Object.assign(p.in, num(m));
    if (m.t === 'ans' || m.t === 'draft') pending?.take(p, m);
    if (m.t === 'next' && pending?.next) pending.next();
    if (m.t === 'pick' && !game && p === captain()) play(m.g);
  }
});
const num = m => { const o = {}; for (const k of ['x', 'sx', 'sy', 'h', 'b']) if (Number.isFinite(m[k])) o[k] = Math.max(-1, Math.min(1, m[k])); return o };
const you = p => net.send(p.pid, { t: 'you', name: p.name, color: p.color, ink: p.ink, cup: p.cup });
export const view = (p, v, again = false) => { p.view = v; net.send(p.pid, { t: 'view', v, again: !!again }) };
export const hit = (p, c, ms) => net.send(p.pid, { t: 'hit', c, ms });
setInterval(() => { let ch = 0; for (const p of P.values()) if (p.on && Date.now() - p.seen > 9000) { p.on = false; ch = 1 } if (ch) { line(); if (!game) { lobbyViews(); cards() } pending?.check?.() } }, 1500);

// ---------- game engine ----------
const QUIT = Symbol('quit');
const guard = g => { if (g.dead) throw QUIT };
export const sleep = ms => new Promise((ok, no) => { const g = game, t = setTimeout(end, ms / FAST); function end() { clearTimeout(t); g.wake = null; g.dead ? no(QUIT) : ok() } g.wake = end });
const clock = s => { const c = $('#clock'); c.hidden = s == null; if (s != null) { c.textContent = Math.ceil(s); c.classList.toggle('low', s <= 5) } };
/** Ask some players something at once. viewOf(p) -> phone view. Resolves Map(player -> answer). */
export function ask(ps, viewOf, secs, { check, done = 'Got it', msg = 'Eyes on the TV.', next } = {}) {
  return new Promise((ok, no) => {
    const g = game, q = ++qn, got = new Map(), draft = new Map(), t0 = Date.now(); let last = 99;
    const end = () => { clearInterval(iv); pending = null; g.wake = null; clock(null); line(); if (g.dead) return no(QUIT); for (const [p, a] of draft) if (!got.has(p)) got.set(p, a); for (const p of ps) if (!got.has(p) || next) view(p, { v: 'wait', title: 'Look up', msg }); ok(got) };
    const all = () => { if (ps.every(p => got.has(p) || !p.on)) end() };
    pending = {
      check: all, next: next && end,
      take(p, m) {
        if (m.q !== q || !ps.includes(p) || got.has(p)) return;
        if (m.t === 'draft') return void draft.set(p, m.a);
        const e = check?.(p, m.a); if (e) return net.send(p.pid, { t: 'err', m: e });
        got.set(p, m.a); sfx.in(); view(p, { v: 'wait', title: done, msg }); line(new Set(got.keys())); all();
      }
    };
    for (const p of ps) view(p, { ...viewOf(p), q });
    const iv = setInterval(() => { const s = secs - (Date.now() - t0) / 1000 * FAST; clock(Math.max(0, s)); if (s <= 5 && Math.ceil(s) < last) { last = Math.ceil(s); sfx.tick() } if (s <= 0) end() }, 200);
    g.wake = end;
  });
}
/** Real-time canvas game. step(dt, t) returns true to finish early. */
export function loop(secs, step, draw) {
  return new Promise((ok, no) => {
    const g = game, c = cv.getContext('2d'); let t = 0, was = performance.now(); cv.hidden = false; $('#line').hidden = true; g.wake = () => { t = 1e9 };
    (function f(now) {
      const dt = Math.min(.05, Math.max(0, (now - was) / 1000)) * FAST; was = now; t += dt;
      const over = t >= secs || step(dt, t);
      c.setTransform(1, 0, 0, 1, 0, 0); draw(c, Math.min(t, secs)); clock(Math.max(0, secs - t));
      if (g.dead || over) { g.wake = null; clock(null); cv.hidden = true; $('#line').hidden = false; return g.dead ? no(QUIT) : ok() }
      requestAnimationFrame(f);
    })(was);
  });
}
export const show = html => { stage.dataset.s = 'game'; stage.innerHTML = html };
export const tag = p => `<span class="tag" style="--c:${p.color};--k:${p.ink}">${esc(p.name)}</span>`;
export const tell = (ps, title, msg = '') => ps.forEach(p => view(p, { v: 'wait', title: typeof title === 'function' ? title(p) : title, msg: typeof msg === 'function' ? msg(p) : msg }));
const board = (rows, f) => `<div class="board ${rows.length > 7 ? 'tight' : ''}">${rows.map(r => `<div style="--c:${r.p.color};--k:${r.p.ink}"><span class="d">${r.place}</span><span>${esc(r.p.name)}</span>${f(r)}</div>`).join('')}</div>`;
export function rank(ps, val) { const s = [...ps].sort((a, b) => val(b) - val(a)); return s.map(p => ({ p, n: val(p), place: 1 + s.findIndex(x => val(x) === val(p)) })) }
export async function standings(ps, title = 'Scores so far') { show(`<h2 class="q" style="margin:0 auto">${title}</h2>${board(rank(ps, p => p.pts), r => `<em></em><span>${r.n}</span>`)}`); await sleep(4500) }

async function play(id) {
  const G = GAMES.find(x => x.id === id), ps = online(); if (game || !G || ps.length < G.min) return;
  const g = game = { dead: false }; ps.forEach(p => { p.pts = 0; p.in = {} });
  $('#bskip').hidden = $('#bquit').hidden = false;
  try {
    show(`<div class="mid"><h1>${G.name}</h1><p>${G.how}</p></div>`);
    await ask(ps, () => ({ v: 'ready', title: G.name, how: G.how }), 30, { done: 'Ready', msg: 'Waiting for everyone.' });
    await G.run(ps);
    const r = rank(ps, p => p.pts), low = !r.some(x => x.n > 0);
    r.forEach(x => { x.cup = low ? 0 : [0, 5, 3, 2][x.place] || 1; x.p.cup += x.cup; you(x.p) }); save(); line(); sfx.win();
    const w = r.filter(x => x.place === 1);
    show(`<h1 class="q" style="margin:0 auto;font-size:4.6rem">${low ? 'Nobody scored!' : w.length > 2 ? "It's a tie!" : w.map(x => esc(x.p.name)).join(' and ') + (w.length > 1 ? ' win!' : ' wins!')}</h1>${board(r, x => `<span>${x.n}</span><em>+${x.cup} cup</em>`)}<p class="sub">Press Next on ${esc(captain()?.name || 'a phone')}'s phone, or space on the computer.</p>`);
    const cap = captain();
    await ask(ps, p => { const x = r.find(y => y.p === p); return { v: 'next', title: x.place === 1 && !low ? 'You won!' : `You came ${['', '1st', '2nd', '3rd'][x.place] || x.place + 'th'}`, msg: `${x.n} points, +${x.cup} for the cup.`, btn: p === cap ? 'Next game' : '' } }, 90, { next: true });
  } catch (e) { if (e !== QUIT) console.error(e) }
  pending = null; clock(null); cv.hidden = true; $('#line').hidden = false; game = null; lobby();
}

// ---------- lobby ----------
function line(done) {
  const n = [...P.values()];
  $('#line').innerHTML = n.map(p => `<button class="towel ${p.on ? '' : 'off'} ${done?.has(p) ? 'done' : ''}" data-pid="${esc(p.pid)}" title="Click to remove" style="--c:${p.color};--k:${p.ink}">${esc(p.name)}<small>${done?.has(p) ? 'In' : p.on ? p.cup + ' cup' : 'Away'}</small><i></i></button>`).join('');
}
$('#line').onclick = e => { const b = e.target.closest('.towel'); if (!b || game) return; const id = b.dataset.pid; net.send(id, { t: 'gone' }); P.delete(id); save(); line(); lobbyViews(); cards() };
function lobbyViews() {
  const n = online().length, cap = captain();
  for (const p of online()) view(p, { v: 'menu', captain: p === cap, capName: cap.name, games: p === cap ? GAMES.map(g => ({ id: g.id, name: g.name, tag: g.tag, min: g.min, ok: n >= g.min })) : [] });
}
function cards() {
  const n = online().length, box = $('.games'); if (!box) return;
  box.querySelectorAll('button').forEach((b, i) => { const g = GAMES[i]; b.disabled = n < g.min; b.querySelector('small').textContent = n < g.min ? `Needs ${g.min} player${g.min > 1 ? 's' : ''}` : g.tag });
}
const url = new URL('play.html', location.href.split(/[?#]/)[0]); if (LOCAL) url.search = 'local';
function lobby() {
  $('#bskip').hidden = $('#bquit').hidden = true; stage.dataset.s = 'lobby';
  const q = qrcode(0, 'M'); q.addData(url.href + '#' + code); q.make();
  stage.innerHTML = `<div class="lobby"><section class="join"><h1>Backyard Christmas</h1><div class="qr">${q.createSvgTag({ scalable: true, margin: 0 })}<div><p>Scan to join, or use code</p><div class="code">${code}</div></div></div><p class="url">${esc(url.host + url.pathname)}</p></section>
  <section class="games">${GAMES.map(g => `<button data-g="${g.id}" style="--c:${g.c};--k:${g.k}"><canvas width="220" height="170"></canvas><b>${g.name}</b><small></small></button>`).join('')}</section></div>`;
  stage.querySelectorAll('.games button').forEach(b => { const c = b.querySelector('canvas').getContext('2d'); c.translate(110, 88); c.scale(1.12, 1.12); ICON[b.dataset.g](c); b.onclick = () => play(b.dataset.g) });
  cards(); line(); lobbyViews();
}
const skip = () => game?.wake?.();
const quit = () => { if (game) { game.dead = true; game.wake?.() } };
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
const snd = () => { mute = !mute; $('#bmute').textContent = mute ? 'Sound off' : 'Sound on' };
$('#bskip').onclick = skip; $('#bquit').onclick = quit; $('#bfull').onclick = full; $('#bmute').onclick = snd;
document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => b.blur()));
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space' && game) { e.preventDefault(); skip() } if (e.key === 'f') full(); if (e.key === 'm') snd() });
let moved = 0; addEventListener('pointermove', () => { moved = Date.now(); $('#nav').classList.remove('hide') });
setInterval(() => $('#nav').classList.toggle('hide', !!game && Date.now() - moved > 3000), 500);
const lock = () => navigator.wakeLock?.request('screen').catch(() => {}); lock(); document.addEventListener('visibilitychange', () => !document.hidden && lock());
addEventListener('beforeunload', e => { if (game) e.preventDefault() });
save(); document.fonts.load('40px Shrikhand').finally(lobby);
