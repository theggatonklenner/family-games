import { hostNet, LOCAL, VER, LITE, CRASHED, CRASHES, LOG, because } from './net.js?v=38';
import { ICON, HATS, FACES, face } from './art.js?v=38';
import { scene, lights } from './scene.js?v=38';
import { sfx, music, setlist, skipSong, speak, hush, quip, chatting, opt, saveOpt } from './baz.js?v=38';
import { GAMES, KINDS } from './list.js?v=38';
export { sfx, music, quip, opt };
export const $ = s => document.querySelector(s);
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt()};`);
export const shuffle = a => { a = [...a]; for (let i = a.length; i-- > 1;) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]] } return a };
const stage = $('#stage'), cv = $('#cv'), FAST = +(new URLSearchParams(location.search).get('fast') || 1);
const COL = [['#e13f28', '#fff'], ['#ffcf33', '#07323b'], ['#1f6fc9', '#fff'], ['#ffffff', '#07323b'], ['#f58ab4', '#07323b'], ['#2f7d36', '#fff'], ['#f28a1c', '#07323b'], ['#6b3fa0', '#fff'], ['#8fe0c8', '#07323b'], ['#7a4a1e', '#fff'], ['#b9d532', '#07323b'], ['#222b2e', '#fff']];
const MAX = COL.length, HOST = 'Tate';

// ---------- room, kept over a TV refresh ----------
const load = k => { try { return JSON.parse(sessionStorage.getItem(k) || localStorage.getItem(k)) } catch { return null } };
const saved = load('bx') || {};
if (LITE) { document.documentElement.classList.add('lite'); cv.width = 1280; cv.height = 720 }
const code = saved.code || Array.from({ length: 4 }, () => 'BCDFGHJKLMNPRSTVWXZ'[Math.random() * 19 | 0]).join('');
export const P = new Map((Date.now() - (saved.at || Date.now()) < 12 * 36e5 ? saved.players || [] : []).map(p => [p.pid, { ...p, on: false, seen: 0, in: {} }]));
let moving = false; const save = () => { if (moving) return; try { const s = JSON.stringify({ code, at: Date.now(), players: [...P.values()].map(({ pid, name, color, ink, hat, cup, fc }) => ({ pid, name, color, ink, hat, cup, fc })) }); sessionStorage.setItem('bx', s); localStorage.setItem('bx', s) } catch {} };
export const online = () => [...P.values()].filter(p => p.on);
// The host is one phone: the first to join as Tate, remembered on this computer
let vip = null; try { vip = localStorage.getItem('bx-vip') } catch {}
// Whoever is in first hosts until Tate turns up. A host someone chose by hand stays put.
let auto = true; try { auto = localStorage.getItem('bx-auto') !== '0' } catch {}
const setVip = (id, a = false) => { vip = id; auto = a; try { localStorage.setItem('bx-auto', a ? '1' : '0') } catch {} try { localStorage.setItem('bx-vip', id) } catch {}; P.forEach(p => { you(p); remote(p) }); line(); if (!game) lobbyViews() };
const boss = () => { const p = P.get(vip); return p?.on ? p : null };

// ---------- phones ----------
const same = (a, b) => a.replace(/ \d$/, '').toLowerCase() === b.replace(/ \d$/, '').toLowerCase(), gone1 = x => !x.on || x.hid || Date.now() - x.seen > 3200;
const past = new Map();   // people taken out in the middle of a game, so their face can still be drawn
function swap(o, pid) { P.delete(o.pid); if (vip === o.pid) { vip = pid; try { localStorage.setItem('bx-vip', pid) } catch {} } o.pid = pid; P.set(pid, o); crowd = '' }
/** Two of the same person (say the app and an old Safari tab) become one as soon as one of them has gone quiet. */
function twins() {
  for (const a of [...P.values()]) for (const b of [...P.values()]) if (a !== b && P.has(a.pid) && P.has(b.pid) && same(a.name, b.name) && a.on && !a.hid && gone1(b)) {
    const inA = game && a.pts !== undefined, keep = inA && !(game && b.pts !== undefined) ? a : b, pid = a.pid, cup = Math.max(a.cup || 0, b.cup || 0), was = keep === b ? a.view : null; P.delete(a.pid); P.delete(b.pid); if (vip === a.pid || vip === b.pid) { vip = pid; try { localStorage.setItem('bx-vip', pid) } catch {} }
    keep.pid = pid; keep.cup = cup; keep.name = b.name.length <= a.name.length ? b.name : a.name; keep.name = keep.name.replace(/ \d$/, ''); keep.on = true; keep.hid = false; keep.seen = Date.now(); keep.info = 0; P.set(pid, keep); crowd = ''; save(); P.forEach(you); remotes(); line(); if (!game) { lobbyViews(); cards() } else if (keep.view) view(keep, keep.view); return true
  }
}
let qn = 0, pending = null, game = null, paused = false;
const over2 = html => { const e = document.createElement('div'); e.className = 'rival'; e.innerHTML = html; document.body.append(e); return e };
const net = hostNet(code, {
  onRival(take) { const e = over2(`<div class="mid"><h1>Already on another screen</h1><p>Room ${code} is open somewhere else. You can bring it here, or start a different room on this one.</p><div class="act"><button class="p">Move it here</button><button>Start a new room</button></div></div>`), [a, b] = e.querySelectorAll('button'); a.onclick = () => { e.remove(); take(); for (const p of online()) net.send(p.pid, { t: 'reload' }) }; b.onclick = () => { for (const k of [sessionStorage, localStorage]) try { k.setItem('bx', JSON.stringify({ code: newCode(), at: Date.now(), players: [] })) } catch {} moving = true; location.reload() } },
  onTaken() { const ps = [...P.values()].map(({ pid, name, color, ink, hat, cup, fc }) => ({ pid, name, color, ink, hat, cup, fc })); moving = true; setTimeout(() => location.replace('moved.html'), 700); return ps },
  onState(ps) { for (const p of ps || []) if (p?.pid && !P.has(p.pid) && P.size < MAX) P.set(p.pid, { ...p, on: false, seen: 0, in: {} }); crowd = ''; save(); line() },
  onStatus: s => $('#st').textContent = s.direct || s.relay ? '' : 'Connecting to the internet',
  onMsg(pid, m) {
    let p = P.get(pid);
    if (m.t === 'join') {
      if (m.soft && !p && online().some(x => same(x.name, String(m.name || '')))) return net.send(pid, { t: 'moved' });
      const name = String(m.name || '').trim().slice(0, 12) || 'Mystery', fresh = !p;
      // same person on a new browser or the app: hand them their old seat, score and all
      const old = !p && [...P.values()].find(x => same(x.name, name));
      if (old) { net.send(old.pid, { t: 'moved' }); net.drop(old.pid); swap(old, pid); p = old }
      if (!p) {
        if (P.size >= MAX) { const old = [...P.values()].find(x => !x.on && !game); if (!old) return net.send(pid, { t: 'full' }); P.delete(old.pid) }
        const used = [...P.values()].map(x => x.color), c = COL.find(x => !used.includes(x[0]));
        p = { pid, color: c[0], ink: c[1], hat: P.size % 6, cup: 0, in: {} }; P.set(pid, p); sfx.join(); dress(p, m.look);
      }
      p.info = 0; const re = p.on || p.view; { let n = name, k = 2; while ([...P.values()].some(x => x !== p && x.name.toLowerCase() === n.toLowerCase())) n = `${name.replace(/ \d$/, '').slice(0, 10)} ${k++}`; p.name = old ? old.name.replace(/ \d$/, '') : n } p.on = true; p.hid = false; p.seen = Date.now();
      if (vip !== pid && (p.name.toLowerCase() === HOST.toLowerCase() ? auto || !P.get(vip)?.on : !P.has(vip))) setVip(pid, true);
      save(); you(p); remote(p); net.send(p.pid, { t: 'paused', on: paused }); line();
      if (!game) { lobbyViews(); cards(); if (fresh) speak(quip(pid === vip ? 'boss' : 'joined', name)) } else view(p, p.view && p.view.v !== 'menu' ? p.view : { v: 'wait', title: 'Game on', msg: "You're in the next one." }, re);
      return;
    }
    if (!p) return m.t !== 'ping' ? 0 : net.send(pid, { t: 'who' });      // we do not know this phone: ask it to say hello again
    p.seen = Date.now(); if (m.t === 'hid') { p.hid = !!m.on; return } p.hid = false; if (!p.on) { p.on = true; line(); if (!game) { lobbyViews(); cards() } else if (p.view) view(p, p.view, true) }
    if (m.t === 'ping') { net.send(pid, { t: 'pong' }); if (!!m.pz !== paused) net.send(pid, { t: 'paused', on: paused }); if (m.vn !== undefined && p.view && m.vn !== p.vn) view(p, p.view, true) }   // the phone missed a screen: send it again
    if (m.t === 'in') Object.assign(p.in, num(m));
    if (m.t === 'ans' || m.t === 'draft') paused ? net.send(pid, { t: 'err', m: 'The game is paused.' }) : pending?.take(p, m);
    if (m.t === 'like') pending?.like?.(p, m.a) || likes?.(p, m.a);
    if (m.t === 'emote') emote(p, m.a);
    if (m.t === 'vote' && !game) { p.vote = p.vote === m.g || !byId(m.g) ? null : m.g; if (p.vote) { sfx.join(); if (Date.now() - held > 6000) feature(byId(p.vote)) } lobbyViews(); badge() }
    if (m.t === 'info') net.send(pid, INFO());
    if (m.t === 'me') {
      if (game) return net.send(pid, { t: 'err', m: 'You can change that after this game.' });
      const n = String(m.name ?? p.name).trim().slice(0, 12); if (n && ![...P.values()].some(q => q !== p && q.name.toLowerCase() === n.toLowerCase())) p.name = n; dress(p, m); crowd = ''; P.forEach(you); save(); line(); lobbyViews(); badge();
    }
    if (m.t === 'rate' && byId(m.g) && (m.v === 1 || m.v === -1)) { (RATE[m.g] ||= {})[p.pid] = { v: m.v, n: p.name }; try { localStorage.setItem('bx-rate', JSON.stringify(RATE)) } catch {} const e = $('.end + .sub .rt'); if (e && cur === m.g) e.textContent = said(m.g); return }
    if (m.t === 'unbin' && byId(m.g)) { for (const k in RATE[m.g]) if (RATE[m.g][k].v < 0) delete RATE[m.g][k]; try { localStorage.setItem('bx-rate', JSON.stringify(RATE)) } catch {} if (!game) { lobbyViews(); feat = null; feature(byId(m.g), true) } return }
    if (pid === vip) {
      if (m.t === 'next' && pending?.next) pending.next(m.a);
      if (m.t === 'line' && !game && byId(m.g)) { list = list.includes(m.g) ? list.filter(x => x !== m.g) : [...list, m.g].slice(0, 20); sfx.tick(); lobbyViews(); badge() }
      if (m.t === 'peek' && !game && m.k) { const k = KS().find(x => x[1] === m.k); const g = k && ORDER.find(x => fits(x) && kof(x) === k[0]); if (g) { feature(g, true); sfx.tick() } }
      if (m.t === 'peek' && !game && byId(m.g)) { feature(byId(m.g), true); sfx.tick() }
      if (m.t === 'pick' && !game) { const can = pool(online().length); if (m.g === 'night') { list = []; return startNight() } if (m.g === 'line') return list.length && play(list.shift()); if (m.g === 'any') play(can[0]?.id); else if (m.g === 'mix') { const seen = new Set(); list = can.filter(g => !seen.has(g.kind) && seen.add(g.kind)).slice(0, 3).map(g => g.id); play(list.shift()) } else { list = list.filter(x => x !== m.g); play(m.g) } }
      if (m.t === 'vip') command(m.c, m.a);
    }
  }
});
const num = m => { const o = {}; if (Number.isInteger(m.mv) && m.mv >= 0 && m.mv < 8) o.mv = m.mv; for (const k of ['j', 'k', 'hk', 'g', 'x', 'sx', 'sy', 'h', 'b', 'lag', 'ax', 'ay']) if (Number.isFinite(m[k])) o[k] = Math.max(-1, Math.min(1, m[k])); return o };
/** Apply the hat, face, colour and name someone picked. A colour only if nobody else is wearing it. */
function dress(p, l) { if (!l || typeof l !== 'object') return; if (Number.isInteger(l.hat) && l.hat >= 0 && l.hat < HATS) p.hat = l.hat; if (Number.isInteger(l.fc) && l.fc >= 0 && l.fc < FACES) p.fc = l.fc; const c = COL.find(x => x[0] === l.color); if (c && ![...P.values()].some(q => q !== p && q.color === c[0])) [p.color, p.ink] = c }
const you = p => net.send(p.pid, { t: 'you', name: p.name, color: p.color, ink: p.ink, hat: p.hat, fc: p.fc || 0, cup: p.cup, vip: p.pid === vip, ver: VER, cols: COL, used: [...P.values()].filter(x => x !== p).map(x => x.color) });
const remote = p => p.pid === vip && net.send(p.pid, { t: 'remote', game: !!game, paused, code, upd: stale, lite: LITE, crashes: CRASHES, log: LOG, ...opt, ps: [...P.values()].filter(x => x !== p).map(x => ({ id: x.pid, n: x.name, off: !x.on })) });
const remotes = () => { const b = boss(); b && remote(b) };
let sky = 'dusk'; const setSky = s => { if (s === sky && setSky.on) return; sky = s; setSky.on = 1; scene($('#scene'), s) };
export const view = (p, v, again = false) => { v.sky = sky; if (v !== p.view) p.vn = (p.vn || 0) + 1; p.view = v; net.send(p.pid, { t: 'view', v, vn: p.vn, again: !!again }) };
let J = { stop: 0, shake: 0, slow: 0 }, live = 0;
/** Impact: freeze a few frames, rattle the screen, or slow time right down. Only affects the action games. */
export const juice = { stop: s => { J.stop = Math.max(J.stop, s) }, shake: n => { J.shake = Math.max(J.shake, n) }, slow: s => { J.slow = Math.max(J.slow, s) }, replay: () => { if (!J.mark) J.mark = 1 } };
const film = []; let shot = 0;   // the last couple of seconds of action, kept small, for replays
export const hit = (p, c, ms) => { if (live && c === '#e13f28' && ms >= 200) { juice.stop(.06); juice.shake(ms > 400 ? 20 : 11); if (ms > 400) sfx.ooh() } net.send(p.pid, { t: 'hit', c, ms }) };
// A new version is out: say so, and swap over quietly if nobody is here
// Reload for a new version. The address changes with it, or the web host can hand back the old page and we would go round in circles.
const renew = (v, r = 'someone pressed reload') => { because(r); save(); const u = new URL(location.href); u.searchParams.set('u', v || Date.now()); location.replace(u) };
let stale = false, nextV = 0; async function fresh() { if (LOCAL || stale || document.hidden) return; try { const t = await (await fetch('index.html?t=' + Date.now(), { cache: 'no-store' })).text(), v = +(/tv\.js\?v=(\d+)/.exec(t)?.[1] || 0); if (v > VER) { stale = true; nextV = v; $('#bupd').hidden = false; remotes() } } catch {} }
setInterval(fresh, 180000); setTimeout(fresh, 20000);
// every phone shows when the game is paused
let told = false; setInterval(() => { if (told !== paused) { told = paused; for (const p of P.values()) net.send(p.pid, { t: 'paused', on: paused }) } }, 120);
let lone = 0; setInterval(() => { twins(); if (boss() || !online().length) lone = Date.now(); else if (Date.now() - lone > 12000) { const L = online(); setVip((L.find(p => p.name.toLowerCase() === HOST.toLowerCase()) || L[0]).pid, true) } let ch = 0; for (const p of P.values()) if (p.on && Date.now() - p.seen > 9000) { p.on = false; ch = 1 } if (ch) { line(); if (!game) { lobbyViews(); cards() } pending?.check?.() } }, 1500);
function command(c, a) {
  if (c === 'skip') skip(); if (c === 'quit') quit(); if (c === 'pause') pause(); if (c === 'time') pending?.more?.();
  if (['voice', 'music', 'short', 'easy'].includes(c)) { opt[c] = !opt[c]; saveOpt(); if (c === 'voice' && !opt.voice) hush(); if (c === 'easy' && !game) { list = list.filter(x => fits(byId(x))); lobby() } labels() }
  if (c === 'kick' && a !== vip) kick(a); if (c === 'reset') reset(); if (c === 'update' || c === 'rtv') { save(); setTimeout(() => renew(nextV, c === 'update' ? 'update pressed on a phone' : 'reload pressed on a phone'), 150) } if (c === 'rph') for (const p of P.values()) net.send(p.pid, { t: 'reload' }); if (c === 'code') recode(a);
  if (c === 'song') skipSong(); if (c === 'vol') { opt.vol = { 1: .5, 0.5: 1.6, 1.6: 1 }[opt.vol] || 1; saveOpt() }
  remotes();
}

/** Move the whole room to a new code. Phones are told first and follow by themselves; scores come along. */
const newCode = () => Array.from({ length: 4 }, () => 'BCDFGHJKLMNPRSTVWXZ'[Math.random() * 19 | 0]).join('');
function recode(want) {
  const n = String(want || newCode()).toUpperCase().replace(/[^A-Z0-9]/g, ''), b = boss(); if (moving) return; if (game) return b && net.send(b.pid, { t: 'err', m: 'Finish this game first, then change the code.' }); if (n.length !== 4) return b && net.send(b.pid, { t: 'err', m: 'The code has to be 4 letters or numbers.' }); if (n === code) return;
  save(); moving = true; for (const p of P.values()) net.send(p.pid, { t: 'code', code: n }); for (const k of [sessionStorage, localStorage]) try { k.setItem('bx', JSON.stringify({ ...JSON.parse(k.getItem('bx')), code: n })) } catch {}
  show(`<div class="mid"><p class="fz">Your new code</p><h1>${n}</h1><p>Phones will move over by themselves</p></div>`); because('the room code was changed'); setTimeout(() => location.reload(), 1600);
}
/** Fresh start: scores to zero, anyone who has left is cleared out. The room code and everyone still here stay. */
function reset() {
  list = []; again = null; night = null; poll = 0; if (game) quit();
  for (const p of [...P.values()]) { p.cup = 0; p.vote = null; if (!p.on) { net.send(p.pid, { t: 'gone' }); P.delete(p.pid) } else you(p) }
  played.clear(); try { localStorage.removeItem('bx-played') } catch {} crowd = ''; save(); line(); if (!game) lobby(); speak('Clean slate. Same code, everyone on zero.');
}

// ---------- game engine ----------
const QUIT = Symbol('quit');
/** Wait until test() is true or ms pass. Pausing stops the clock; skipping ends it. */
const until = (test, ms) => new Promise((ok, no) => {
  const g = game; let t = 0, was = Date.now();
  const end = () => { clearInterval(iv); g.wake = null; g.dead ? no(QUIT) : ok() };
  const iv = setInterval(() => { const n = Date.now(); if (!paused) t += (n - was) * FAST; was = n; if (g.dead || t >= ms || test()) end() }, 40); g.wake = () => { hush(); end() };
});
export const sleep = ms => until(() => false, ms);
/** Baz says it, in a bubble unless it is already on screen, and we wait for him. */
export const say = async (text, bubble = true) => { const s = speak(text, bubble); await until(s.done, s.est * 2.2); if (bubble) hush() };
export const bg = (text, bubble = false) => { speak(text, bubble) };      // talk without waiting
// The timer never sits on top of words: it looks at what is under it and moves to a clear corner
let ckT = 0; function clear(c) {
  if (Date.now() - ckT < 250) return; ckT = Date.now(); if (!cv.hidden || $('#stage .full')) { c.dataset.p = 'tr'; return }
  const R = [], w = document.createTreeWalker($('#stage'), NodeFilter.SHOW_TEXT), add = r => r.width && R.push(r); let n; while (n = w.nextNode()) if (n.textContent.trim() && getComputedStyle(n.parentElement).opacity > .2) { const g = document.createRange(); g.selectNodeContents(n); for (const r of g.getClientRects()) add(r) } for (const e of document.querySelectorAll('#stage canvas, #stage .a, #stage .mug, #line .pal, #nav button, #say, #baz')) if (e.offsetParent !== null || e.tagName === 'CANVAS') add(e.getBoundingClientRect());
  const hits = p => { c.dataset.p = p; const r = c.getBoundingClientRect(); return R.filter(q => q.right > r.left - 8 && q.left < r.right + 8 && q.bottom > r.top - 8 && q.top < r.bottom + 8).length }, now = c.dataset.p || 'tr'; if (!hits(now)) return; const best = ['tr', 'br', 'tl', 'r'].map(p => [hits(p), p]).sort((a, b) => a[0] - b[0])[0]; c.dataset.p = best[1];
}
const clock = s => { const c = $('#clock'); if (s == null) c.dataset.p = 'tr'; c.hidden = s == null; if (s != null) { clear(c); c.textContent = Math.ceil(s); c.classList.toggle('low', s <= 5) } };
let likes = null; export const setLikes = f => { likes = f };
/** Ask some players something at once. viewOf(p) -> phone view. Resolves Map(player -> answer). */
export function ask(ps, viewOf, secs, { check, done = 'Got it', msg = 'Eyes on the TV.', next, after, like, tune = 'think', nag = true, ctl = {}, hide, draft: onDraft } = {}) {
  return new Promise((ok, no) => {
    const g = game, q = ++qn, got = new Map(), draft = new Map(); let last = 99, left = secs, was = Date.now(), nagged = !nag; if (tune) music(tune);
    const end = a => { clearInterval(iv); pending = null; g.wake = null; clock(null); line(); if (tune) music(null); if (g.dead) return no(QUIT); for (const [p, d] of draft) if (!got.has(p)) got.set(p, d); if (!after) for (const p of ps) if (!got.has(p) || next) view(p, { v: 'wait', title: 'Look up', msg }); got.next = a; ok(got) };
    const all = () => { if (!next && ps.every(p => got.has(p) || !p.on)) end() };
    pending = {
      check: all, next: next && end, more: () => { left += 20; sfx.power() }, like: (p, a) => (like?.(p, a), !!like),
      take(p, m) {
        if (m.q !== q || !ps.includes(p) || got.has(p)) return;
        if (m.t === 'draft') { onDraft?.(p, m.a); return void draft.set(p, m.a) }
        const e = check?.(p, m.a); if (e) return net.send(p.pid, { t: 'err', m: e });
        got.set(p, m.a); sfx.in(); view(p, after?.(p, m.a) || { v: 'wait', title: done, msg }); line(new Set(got.keys())); all();
      }
    };
    for (const p of ps) view(p, { ...viewOf(p), q });
    const iv = setInterval(() => {
      const n = Date.now(); if (!paused) left -= (n - was) / 1000 * FAST; was = n; if (!hide) clock(Math.max(0, left));
      if (!nagged && left < secs * .3 && left > 6 && secs >= 40) { nagged = true; const z = ps.filter(p => p.on && !got.has(p)); speak(z.length && z.length <= Math.max(1, ps.length / 2) ? quip('slow', shuffle(z)[0].name) : quip('wait')); setTimeout(() => nagged === true && hush(), 4500) }
      if (!hide && left <= 5 && Math.ceil(left) < last) { last = Math.ceil(left); sfx.tick() } if (left <= 0) end();
    }, 100);
    g.wake = end; ctl.end = () => end(); ctl.left = () => left; all();
  });
}
/** Real-time canvas game. step(dt, t) returns true to finish early. */
export function loop(secs, step, draw, timer = true) {
  return new Promise((ok, no) => {
    const g = game, c = cv.getContext('2d'), Q = cv.width / 1920; let t = 0, was = performance.now(); cv.hidden = false; $('#top').hidden = true; g.wake = () => { t = 1e9 }; music('action'); J = { stop: 0, shake: 0, slow: 0 }; live = 1; shot = 0; let grab = 0;
    (function f(now) {
      const raw = paused ? 0 : Math.min(.05, Math.max(0, (now - was) / 1000)) * FAST; let dt = raw; was = now; if (J.stop > 0) { J.stop -= raw; dt = 0 } else if (J.slow > 0) { J.slow -= raw; dt *= .32 } J.shake *= Math.exp(-raw * 9); t += dt;
      const over = t >= secs || step(dt, t);
      { const q = J.shake > .6 ? J.shake : 0, z = 1 + q / 700; c.setTransform(z * Q, 0, 0, z * Q, Q * (960 * (1 - z) + (Math.random() - .5) * q), Q * (540 * (1 - z) + (Math.random() - .5) * q)) } draw(c, Math.min(t, secs)); if (timer) clock(Math.max(0, secs - t));
      if (!LITE && !paused && (!J.mark || J.mark < 9) && (grab -= raw) <= 0) { grab = .075; if (J.mark) J.mark++; const q = film[shot % 28] ||= Object.assign(document.createElement('canvas'), { width: 640, height: 360 }); q.getContext('2d').drawImage(cv, 0, 0, 640, 360); shot++ }
      if (over && !g.dead && J.mark && !J.shown && shot > 12) {   // show the winning moment again, slowly
        J.shown = 1; clock(null); live = 0; const n = Math.min(shot, 25), t0 = performance.now(); let skip = false; g.wake = () => { skip = true }; sfx.whoosh();
        (function r(q) { const k = (q - t0) / 1000, i = k / 2.9; if (g.dead || skip || i >= 1) return fin(); const e = i < .55 ? i * .75 : .4125 + (i - .55) * 1.3, z = 1.04 + i * .1; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(film[(shot - n + Math.min(n - 1, e * n | 0)) % 28], 960 - 960 * z, 540 - 540 * z, 1920 * z, 1080 * z); c.fillStyle = '#060c16'; c.fillRect(0, 0, 1920, 84); c.fillRect(0, 996, 1920, 84); c.fillStyle = '#ffcf33'; c.font = '800 62px Overpass'; c.textAlign = 'left'; c.fillText('Replay', 54, 62); if (k % .8 < .5) { c.fillStyle = '#e13f28'; c.beginPath(); c.arc(1850, 42, 17, 0, 7); c.fill() } requestAnimationFrame(r) })(t0); return
      }
      function fin() { live = 0; g.wake = null; clock(null); cv.hidden = true; $('#top').hidden = false; music(null); g.dead ? no(QUIT) : ok() }
      if (g.dead || over) { live = 0; g.wake = null; clock(null); cv.hidden = true; $('#top').hidden = false; music(null); return g.dead ? no(QUIT) : ok() }
      requestAnimationFrame(f);
    })(was);
  });
}
export const mugs = (box = stage) => box.querySelectorAll('canvas.mug').forEach(c => { const p = P.get(c.dataset.p) || past.get(c.dataset.p) || (c.dataset.p === 'baz' && { color: '#121614', ink: '#fff', hat: 0 }), x = c.getContext('2d'); if (!p) return; x.setTransform(1, 0, 0, 1, 64, 82); x.clearRect(-64, -82, 128, 128); x.scale(.86, .86); face(x, p, { out: c.dataset.out }) });
export const mug = (p, cls = '', out = '') => `<canvas class="mug ${cls}" width="128" height="128" data-p="${esc(p.pid)}" ${out ? 'data-out="1"' : ''}></canvas>`;
export const show = html => { stage.dataset.s = 'game'; stage.innerHTML = html; mugs() };
export const tag = p => `<span class="tag" style="--c:${p.color};--k:${p.ink}">${mug(p)}${esc(p.name)}</span>`;
export const tell = (ps, title, msg = '') => ps.forEach(p => view(p, { v: 'wait', title: typeof title === 'function' ? title(p) : title, msg: typeof msg === 'function' ? msg(p) : msg }));
/** Full-screen title slam between rounds */
export async function card(big, small = '', line) { sfx.whoosh(); const w = $('#wipe'); w.classList.remove('go'); void w.offsetWidth; w.classList.add('go'); await sleep(280); show(`<div class="mid slam"><h1>${big}</h1>${small ? `<p>${small}</p>` : ''}</div>`); sfx.slam(); if (line && game?.rep && !game.told) { game.told = 1; bg(line.split(/(?<=[.?!]) /)[0]); await sleep(1500) } else if (line) await say(line); else await sleep(1300) }
export function rank(ps, val) { const s = [...ps].sort((a, b) => val(b) - val(a)); return s.map(p => ({ p, n: val(p), place: 1 + s.findIndex(x => val(x) === val(p)) })) }
/** Scoreboard: starts in the old order, counts up, then everyone slides to their new spot */
let led = null;
export async function standings(ps, line) {
  { const r = rank(ps, p => p.pts); const top = r[0], two = r[1], solo = two && top.n > two.n, was = led; if (solo) led = top.p; line ||= !two || top.n === r.at(-1).n ? quip('scores') : solo && was && was !== top.p && ps.includes(was) ? quip('lead', top.p.name) : top.n > 400 && solo && top.n > two.n * 1.8 ? quip('runaway', top.p.name) : top.n > 400 && two.n > top.n * .93 ? quip('tight') : Math.random() < .3 ? quip('scores') : Math.random() < .5 ? quip('first', top.p.name) : quip('last', r.at(-1).p.name) }
  const old = rank(ps, p => p.was || 0), now = rank(ps, p => p.pts), H = ps.length > 8 ? 3.1 : ps.length > 6 ? 4 : 4.9;
  show(`<div class="race" style="height:${H * ps.length}rem;--h:${H - .5}rem">${old.map((r, i) => `<div data-p="${esc(r.p.pid)}" style="--c:${r.p.color};--k:${r.p.ink};transform:translateY(${i * H}rem)">${mug(r.p)}<span>${esc(r.p.name)}</span><b>${r.n}</b></div>`).join('')}</div>`);
  // Phones show where you are, not the controller. Anything a game had up comes back afterwards.
  const ORD = n => ['', '1st', '2nd', '3rd'][n] || n + 'th', back = new Map(ps.map(p => [p, p.view])); tell(ps, p => { const r = now.find(x => x.p === p); return `${now.filter(x => x.place === r.place).length > 1 ? 'Equal ' : ''}${ORD(r.place)}` }, p => { const r = now.find(x => x.p === p), up = now.filter(x => x.n > r.n).at(-1), dn = now.find(x => x.n < r.n), g = p.pts - (p.was || 0); return `${r.n} points${g > 0 ? `, +${g} this round` : ''}. ${up ? `${up.n - r.n} behind ${up.p.name}.` : dn && r.place === 1 ? `${r.n - dn.n} ahead of ${dn.p.name}.` : ''}` }); const mine = new Map(ps.map(p => [p, p.view]));
  bg(line, true); await sleep(900); const el = p => [...stage.querySelectorAll('.race>div')].find(d => d.dataset.p === p.pid);
  for (let i = 1; i <= 20; i++) { for (const p of ps) el(p).lastChild.textContent = Math.round((p.was || 0) + (p.pts - (p.was || 0)) * i / 20); if (i % 3 === 0) sfx.tick(); await sleep(45) }
  now.forEach((r, i) => el(r.p).style.transform = `translateY(${i * H}rem)`); sfx.whoosh(); ps.forEach(p => p.was = p.pts); await sleep(2200); hush(); for (const p of ps) { const v = back.get(p); if (p.view === mine.get(p) && v && v.v !== 'wait' && v.q === undefined) view(p, v) }
}
let conf = []; const cc = $('#conf').getContext('2d');
export const party = (n = 160) => { if (LITE) n = Math.min(40, n * .3 | 0); const l = $('#lights'); l.classList.remove('chase'); void l.offsetWidth; l.classList.add('chase'); for (let i = 0; i < n; i++) conf.push({ x: Math.random() * 960, y: -20 - Math.random() * 300, v: 90 + Math.random() * 160, w: Math.random() * 6, c: COL[i % 8][0], s: 6 + Math.random() * 8 }); if (conf.length === n) requestAnimationFrame(fall) };
let ft = 0; const fall = n => { const dt = Math.min(.05, (n - ft) / 1000); ft = n; cc.setTransform(1, 0, 0, 1, 0, 0); cc.clearRect(0, 0, 960, 540); conf = conf.filter(o => o.y < 560); for (const o of conf) { o.y += o.v * dt; o.w += dt * 5; cc.setTransform(Math.cos(o.w), Math.sin(o.w), -Math.sin(o.w) * .4, Math.cos(o.w) * .4, o.x + Math.sin(o.w) * 12, o.y); cc.fillStyle = o.c; cc.fillRect(-o.s / 2, -o.s / 2, o.s, o.s) } if (conf.length) requestAnimationFrame(fall) };

const heard = new Set(); let again = null, list = [], stopped = 0, cur = '';
const EMO = ['Haha!', 'Boo!', 'Hurry up!', 'Wow!'];
function emote(p, i) { const e = $('#line').children[[...P.keys()].indexOf(p.pid)]; if (!e || !EMO[i] || Date.now() - (p.em || 0) < 900) return; p.em = Date.now(); const b = document.createElement('span'); b.className = 'emo'; b.textContent = EMO[i]; e.append(b); e.classList.remove('hop'); void e.offsetWidth; e.classList.add('hop'); setTimeout(() => b.remove(), 1700); [sfx.laugh, sfx.bad, sfx.tick, sfx.good][i]() }
setInterval(() => { if (!game) return; const a = [...P.values()].filter(p => p.pts !== undefined); for (const p of a) { const pl = 1 + a.filter(q => q.pts > p.pts).length, k = p.pts + '/' + pl; if (p.pk !== k) { p.pk = k; net.send(p.pid, { t: 'pts', n: p.pts, pl: a.some(q => q.pts) ? pl : 0 }) } } }, 700);
async function play(id) {
  const G = GAMES.find(x => x.id === id), ps = [...P.values()].filter(p => p.on || Date.now() - p.seen < 240000); if (game || !G || online().length < G.min) return;
  led = null; const g = game = { dead: false, rep: heard.has(id) }; paused = false; again = null; P.forEach(p => { p.pts = undefined; p.vote = null }); played.add(id); cur = id; try { localStorage.setItem('bx-cur', id); localStorage.setItem('bx-played', JSON.stringify([...played])) } catch {} ps.forEach(p => { p.pts = p.was = p.laughs = 0; p.in = {}; p.pk = null }); setSky(G.sky); setlist(G.songs || 'calm');
  $('#bskip').hidden = $('#bquit').hidden = $('#bpause').hidden = false; $('#tm').hidden = true; remotes(); hush();
  likes = null;
  for (const p of P.values()) if (!ps.includes(p)) view(p, { v: 'wait', title: 'Game on', msg: "You're in the next one." });
  try {
    show(`<div class="mid slam title"><canvas id="art" width="440" height="340"></canvas><h1>${G.name}</h1><p>${G.how}</p></div>`); { const c = $('#art').getContext('2d'); c.translate(220, 176); c.scale(2.2, 2.2); ICON[G.id](c) }
    sfx.slam(); if (!heard.has(id)) { heard.add(id); bg(`${G.name}. ${G.tag}.`) } else bg(`${G.name}. ${quip('start')}`);
    await ask(ps, () => ({ v: 'ready', title: G.name, how: G.how, id: G.id, c: G.c }), 40, { done: 'Ready', msg: 'Waiting for everyone.', tune: 'lobby', nag: false }); hush();
    const awards = await G.run(ps) || []; const lol = rank(ps, p => p.laughs)[0]; if (lol?.n > 1) awards.push([lol.p, 'Biggest laughs']);
    await finale(ps, awards);
  } catch (e) { if (e !== QUIT) { console.error(e) } }
  pending = null; likes = null; clock(null); hush(); cv.hidden = true; $('#top').hidden = false; game = null; paused = false; $('#paused').hidden = true; setlist('party');
  const halt = g.dead || stopped; stopped = 0; if (g.dead) night = null; if (night) { night.last = [...ps].sort((a, b) => a.pts - b.pts)[0]; return showdown() } lobby(); if (again) play(id); else if (poll) { poll = 0; showdown() } else if (list.length && !halt) play(list.shift());
}
// ---------- Backyard Showdown: a run of games where everyone votes for the next one ----------
let night = null, poll = 0;
function startNight() { if (game) return; night = { i: 0, n: 5, done: new Set(), from: new Map([...P.values()].map(p => [p.pid, p.cup])) }; showdown() }
async function showdown() {
  if (game) return; const one = !night, N = night || { done: new Set() }, g = game = { dead: false }; paused = false; $('#bskip').hidden = $('#bquit').hidden = $('#bpause').hidden = false; $('#tm').hidden = true; remotes(); let next = null;
  try {
    const ps = online(), last = !one && N.i === N.n - 1; setSky('blue');
    if (!one && !N.i) await card('Backyard Showdown', `${N.n} games. One champion`, 'Five games. You vote for every one of them. The last one counts double, so nobody is safe.');
    if (!one && N.i >= N.n) { await crown(ps); throw QUIT }
    const can = pool(ps.length).filter(x => !N.done.has(x.id) && x.id !== 'board'), pick3 = []; for (const x of can) if (pick3.length < 3 && !pick3.some(y => y.kind === x.kind)) pick3.push(x); for (const x of can) if (pick3.length < 3 && !pick3.includes(x)) pick3.push(x);
    const L = N.last && P.get(N.last.pid)?.on && ps.length > 2 ? N.last : null, got = new Map(); const draw = win => { document.querySelectorAll('.pz').forEach((e, i) => { e.classList.toggle('won', win === i); e.classList.toggle('lost', win !== undefined && win !== i); e.querySelector('.who3').innerHTML = [...got].filter(([, v]) => v === i).map(([p]) => mug(p) + (p === L ? mug(p) : '')).join('') }); mugs() };
    show(`<div class="mid pzs"><p class="fz">${one ? 'What are we playing?' : last ? 'Last game. Double cup points' : `Game ${N.i + 1} of ${N.n}`}</p><h1>${L ? `${esc(L.name)} came last and gets two votes` : 'Vote on your phone'}</h1><div class="pzr">${pick3.map(x => `<div class="pz" style="--c:${x.c};--k:${x.k}"><canvas width="480" height="300"></canvas><b>${x.name}</b><span>${x.tag}</span><div class="who3"></div></div>`).join('')}</div></div>`);
    document.querySelectorAll('.pz>canvas').forEach((e, i) => { const c = e.getContext('2d'); c.translate(240, 156); c.scale(2.1, 2.1); ICON[pick3[i].id](c) }); bg(last ? 'Last one. Double points. Choose wisely.' : L ? `${L.name} came last. So ${L.name} gets two votes.` : 'What are we playing? You decide.');
    await ask(ps, p => ({ v: 'cards', prompt: p === L ? 'You came last, so you get two votes' : 'What next?', opts: pick3.map((x, i) => ({ id: i, t: x.name, d: `${x.tag}. About ${x.mins} min.`, c: x.c })) }), 18, { done: 'Voted', tune: 'lobby', nag: false, check: (p, a) => pick3[+a] ? '' : 'Pick one of those.', after: (p, a) => { got.set(p, +a); draw(); return { v: 'wait', title: 'Voted', msg: pick3[+a].name } } }); hush();
    const n = pick3.map((_, i) => [...got].reduce((s, [p, v]) => s + (v === i ? p === L ? 2 : 1 : 0), 0)), top = n.map((x, i) => i).filter(i => n[i] === Math.max(...n)); let w = top[Math.random() * top.length | 0]; if (top.length > 1) for (let i = 0; i < 9 + top.indexOf(w); i++) { draw(top[i % top.length]); sfx.tick(); await sleep(90 + i * 22) } draw(w); sfx.slam(); sfx.cheer(.6); await sleep(1300); next = pick3[w].id; if (!one) { N.done.add(next); N.i++ }
  } catch (e) { if (e !== QUIT) console.error(e); night = null }
  pending = null; clock(null); hush(); game = null; paused = false; $('#paused').hidden = true; if (next) play(next); else { setlist('party'); lobby() }
}
async function crown(ps) {
  const f = p => p.cup - (night.from.get(p.pid) || 0), r = rank(ps, f), w = r.filter(x => x.place === 1); music(null); await card('That was the last game', '', 'Five games. One of you is going to be impossible to live with.'); for (let i = r.length - 1; i >= w.length; i--) { show(`<div class="mid"><p class="fz">${['', '1st', '2nd', '3rd'][r[i].place] || r[i].place + 'th'}</p>${mug(r[i].p, 'big')}<h1>${esc(r[i].p.name)}</h1><p>${r[i].n} cup points</p></div>`); sfx.good(); await sleep(1500) }
  sfx.drum(2); show('<div class="mid"><h1>And the champion of the backyard is</h1></div>'); await sleep(2300); show(`<div class="mid crown">${w.map(x => mug(x.p, 'huge')).join('')}<h1>${w.map(x => esc(x.p.name)).join(' and ')}</h1><p>Champion of the Backyard, with ${w[0].n} cup points</p></div>`); sfx.win(); party(260); for (const p of ps) hit(p, '#ffcf33', w.some(x => x.p === p) ? 900 : 80); tell(ps, p => w.some(x => x.p === p) ? 'Champion!' : 'Good night', p => `${f(p)} cup points tonight`); w.forEach(x => net.send(x.p.pid, { t: 'stat', champ: 1 })); await say(`${w.map(x => x.p.name).join(' and ')}. Champion of the Backyard. Everyone else, dishes.`); party(200); sfx.cheer(); await sleep(5000);
}
async function finale(ps, awards) {
  const r = rank(ps, p => p.pts), low = !(r[0].n > 0); music(null);
  tell(ps, 'Final scores', 'Look at the TV.');  await card('Final scores'); const pod = r.slice(0, 3), order = pod.length > 2 ? [1, 0, 2] : pod.length > 1 ? [1, 0] : [0];
  const draw = n => show(`<div class="podium">${order.map(i => { const x = pod[i], on = pod.length - i <= n; return `<div class="${on ? 'on' : ''}" style="--c:${x.p.color};--k:${x.p.ink};--ht:${[21, 15, 10.5][x.place - 1] || 10.5}rem">${mug(x.p, 'big')}<b>${esc(x.p.name)}</b><i><span class="d">${x.place}</span>${x.n}</i></div>` }).join('')}</div>`);
  for (let n = 1; n <= pod.length; n++) { sfx.drum(n === pod.length ? 1.7 : .7); await sleep(n === pod.length ? 1900 : 900); draw(n); sfx.slam() }
  r.forEach(x => { x.cup = low || x.n <= 0 ? 0 : ([0, 5, 3, 2][x.place] || 1) * (night && night.i === night.n ? 2 : 1); x.p.cup += x.cup; you(x.p); net.send(x.p.pid, { t: 'stat', g: GAMES.find(g => g.id === cur)?.name, win: !low && x.place === 1 ? 1 : 0 }) }); save(); line();
  const w = r.filter(x => x.place === 1); if (!low) { sfx.win(); party() } tell(ps, p => !low && w.some(x => x.p === p) ? 'You won!' : 'Good game');
  await say(low ? quip('zero') : w.length > 1 ? quip('ties') : quip('win', w[0].p.name));
  const b = boss();
  show(`<div class="end"><div class="board ${r.length > 7 ? 'tight' : ''}">${r.map(x => `<div style="--c:${x.p.color};--k:${x.p.ink}"><span class="d">${x.place}</span><span>${esc(x.p.name)}</span><span>${x.n}</span><em>+${x.cup} cup</em></div>`).join('')}</div>${awards.length ? `<div class="aw">${awards.slice(0, 4).map(a => `<div>${mug(a[0], 'mid2')}<span><b>${esc(a[1])}</b>${esc(a[0].name)}</span></div>`).join('')}</div>` : ''}</div><p class="sub">${night ? night.i >= night.n ? 'That was the last one' : 'Next vote coming up' : b ? `${esc(b.name)}, what's next? Check your phone.` : 'Press space on the computer for the next game.'} <span class="rt">${said(cur)}</span></p>`);
  const got = await ask(ps, p => { const x = r.find(y => y.p === p); return { v: 'next', rate: cur, had: RATE[cur]?.[p.pid]?.v || 0, title: x.place === 1 && !low ? 'You won!' : `You came ${['', '1st', '2nd', '3rd'][x.place] || x.place + 'th'}`, msg: `${x.n} points, +${x.cup} for the cup.`, btn: p !== b ? [] : night ? [['menu', night.i >= night.n ? 'Crown the champion' : 'Next vote'], ['stop', 'Stop the showdown']] : list.length ? [['menu', `Next: ${GAMES.find(g => g.id === list[0]).name}`], ['stop', 'Stop here']] : [['again', 'Play it again'], ['vote', 'Let everyone vote'], ['menu', 'Pick another game']] } }, night ? 11 : list.length ? 25 : 120, { next: true, tune: 'lobby', nag: false });
  if (got.next === 'again') again = 1; if (got.next === 'stop') { stopped = 1; night = null } if (got.next === 'vote') poll = 1;
}

// ---------- lobby ----------
let crowd = '';
function line(done) {
  const l = $('#line'), ps = [...P.values()], key = ps.map(p => p.pid + p.name + p.hat + p.fc + p.color + (p.pid === vip)).join();
  l.style.setProperty('--sq', Math.min(1, 32 / Math.max(1, ps.length * 9.4)).toFixed(3));
  if (key !== crowd) { const old = new Set([...l.children].map(e => e.dataset.pid)); crowd = key; l.innerHTML = ps.map(p => `<button class="pal ${old.has(p.pid) ? '' : 'new'} ${p.name.length > 8 ? 'long' : ''}" data-pid="${esc(p.pid)}" title="Host and remove options" style="--c:${p.color};--k:${p.ink}">${mug(p)}<b>${esc(p.name)}</b><small></small></button>`).join(''); mugs(l) }
  ps.forEach((p, i) => { const e = l.children[i]; e.classList.toggle('off', !p.on); e.classList.toggle('done', !!done?.has(p)); e.lastChild.innerHTML = !p.on ? 'Away' : `${p.pid === vip ? '<u>Host</u> ' : ''}${p.cup ? p.cup + ' cup' : ''}` });
}
const kick = id => { const p = P.get(id); if (!p) return; net.send(id, { t: 'gone' }); p.on = false; past.set(id, p); P.delete(id); crowd = ''; save(); line(); P.forEach(you); pending?.check?.(); if (!game) { lobbyViews(); cards() } };
$('#line').onclick = e => {
  const b = e.target.closest('.pal'), t = $('#tm'); if (!b) return; const id = b.dataset.pid, r = b.getBoundingClientRect();
  t.hidden = false; t.style.left = r.left + 'px'; t.style.bottom = innerHeight - r.top + 8 + 'px'; t.innerHTML = '<button>Make host</button><button>Remove</button>'; const [h, k] = t.children; h.onclick = () => { setVip(id); t.hidden = true }; k.onclick = () => { kick(id); t.hidden = true }; e.stopPropagation();
};
addEventListener('click', e => { if (!e.target.closest('#tm')) $('#tm').hidden = true });
const ORDER = KINDS.flatMap(k => GAMES.filter(g => g.kind === k[0])), KN = Object.fromEntries(KINDS), byId = id => GAMES.find(g => g.id === id);
const INFO = () => ({ t: 'games', ks: KINDS.map(k => k[1]), list: ORDER.map(g => ({ id: g.id, kind: KN[g.kind], name: g.name, tag: g.tag, how: g.how, min: g.min, c: g.c, k: g.k, nu: g.nu, joy: g.joy, mins: g.mins, best: g.best })) });
const played = new Set((() => { try { return JSON.parse(localStorage.getItem('bx-played')) || [] } catch { return [] } })());
// What people thought of each game, by phone. Loved games come up more, duds stop being picked, and unplayed ones get a turn.
const RATE = (() => { try { return JSON.parse(localStorage.getItem('bx-rate')) || {} } catch { return {} } })(), score = id => Object.values(RATE[id] || {}).reduce((s, r) => s + r.v, 0), fans = id => Object.values(RATE[id] || {}).filter(r => r.v > 0).map(r => r.n), dud = id => Object.values(RATE[id] || {}).filter(r => r.v < 0).length >= 2;   // two people said never again: it goes in the folder
const BIN = ['bin', 'Not for us'], kof = g => dud(g.id) ? 'bin' : g.kind, fits = g => !opt.easy || !g.joy, KS = () => [...KINDS, BIN].filter(k => GAMES.some(g => fits(g) && kof(g) === k[0]));
const and = a => a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a.at(-1), said = id => { const f = fans(id), n = Object.keys(RATE[id] || {}).length; return n ? dud(id) ? 'Two of you said never again, so it goes in the folder.' : f.length ? `Loved by ${f.length === n && n > 2 ? 'everyone' : and(f)}` : 'One vote against. One more and it goes in the folder.' : '' };
const pool = n => GAMES.filter(g => fits(g) && g.best && n >= g.min && !dud(g.id) && g.id !== cur).map(g => [Math.random() ** (1 / (score(g.id) > 0 ? 2.5 + score(g.id) * .5 : played.has(g.id) ? .6 : 1.6)), g]).sort((a, b) => b[0] - a[0]).map(x => x[1]);
const votes = () => { const v = {}; for (const p of online()) if (p.vote) (v[p.vote] ||= []).push(p); return v };
function lobbyViews() {
  const n = online().length, v = votes(), w = Object.fromEntries(Object.entries(v).map(([k, a]) => [k, a.map(p => ({ n: p.name, c: p.color, k: p.ink }))]));
  for (const p of online()) { if (!p.info) { p.info = 1; net.send(p.pid, INFO()) } view(p, { v: 'menu', boss: p.pid === vip, bossName: boss()?.name || HOST, n, votes: w, easy: !!opt.easy, mine: p.vote || '', line: list, played: [...played], loved: GAMES.filter(g => score(g.id) > 0).sort((a, b) => score(b.id) - score(a.id)).map(g => g.id), duds: GAMES.filter(g => dud(g.id)).map(g => g.id) }) } remotes();
}
// the big featured game: follows whoever is hosting, otherwise strolls through the lot
const GOOD = ORDER.filter(g => g.best); let feat = GOOD[Math.random() * GOOD.length | 0], held = 0;
function feature(g, hold) {
  if (!g || game || stage.dataset.s !== 'lobby') return; if (hold) { held = Date.now(); wall.bye?.() } const same = feat === g && $('.hero h1')?.textContent === g.name; feat = g; if (same) return badge(); setSky('blue');
  const h = $('.hero'); h.innerHTML = `<canvas width="560" height="400"></canvas><div class="ht"><h1>${g.name}</h1><p>${g.how}</p><div class="act"><button class="p">Play this</button><p class="hk"></p></div></div>`; h.querySelector('.act button').onclick = () => play(feat.id); h.classList.remove('in'); void h.offsetWidth; h.classList.add('in');
  fitHero(); const c = h.querySelector('canvas').getContext('2d'); c.fillStyle = g.c; c.fillRect(0, 0, 560, 400); c.translate(280, 206); c.scale(2.65, 2.65); ICON[g.id](c);
  // One page of the category at a time, so everything on screen can be read from the couch
  const kg = kof(g), L = ORDER.filter(x => fits(x) && kof(x) === kg), pg = L.indexOf(g) / PAGE | 0, pages = Math.ceil(L.length / PAGE), r = $('.wallg'), rk = kg + L.length + '|' + pg; if (r.dataset.k !== rk) { r.dataset.k = rk; r.innerHTML = L.slice(pg * PAGE, (pg + 1) * PAGE).map(x => `<button data-g="${x.id}"><canvas width="300" height="210"></canvas><b>${x.name}</b><span class="vt"></span></button>`).join(''); r.querySelectorAll('button').forEach(b => { const x = byId(b.dataset.g), c = b.querySelector('canvas').getContext('2d'); c.fillStyle = x.c; c.fillRect(0, 0, 300, 210); c.translate(150, 108); c.scale(1.4, 1.4); ICON[x.id](c); b.onclick = () => feat === x ? play(x.id) : feature(x, true) }) }
  $('.pgs').innerHTML = pages > 1 ? Array.from({ length: pages }, (_, i) => `<button class="${i === pg ? 'on' : ''}" aria-label="Page ${i + 1}">${i + 1}</button>`).join('') : ''; $('.pgs').querySelectorAll('button').forEach((b, i) => b.onclick = () => feature(L[i * PAGE], true));
  $('.kinds').innerHTML = KS().map(k => `<button data-k="${k[0]}" class="${k[0] === kg ? 'on' : ''}">${k[1]}<i>${GAMES.filter(x => fits(x) && kof(x) === k[0]).length}</i></button>`).join(''); $('.kinds').querySelectorAll('button').forEach(b => b.onclick = () => feature(ORDER.find(x => fits(x) && kof(x) === b.dataset.k), true)); badge();
}
const PAGE = 12;
// Long names and long rules shrink to fit instead of pushing into the pictures below
function fitHero() { const t = $('.hero h1'), p = $('.hero .ht>p'); if (!t || !p) return; t.style.fontSize = p.style.fontSize = ''; for (let z = 3.8; t.scrollWidth > t.clientWidth && z > 2; z -= .2) t.style.fontSize = z + 'rem'; for (let z = 1.6; p.scrollHeight > p.clientHeight + 1 && z > 1.2; z -= .05) p.style.fontSize = z + 'rem' }
addEventListener('resize', () => fitHero()); document.fonts?.ready.then(() => fitHero());
function badge() {
  if (!$('.hero')) return; const n = online().length, v = votes(); $('.wallg').querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.g === feat.id); b.classList.toggle('low', n < byId(b.dataset.g).min); b.querySelector('.vt').innerHTML = (v[b.dataset.g] || []).map(p => mug(p)).join('') });
  const w = v[feat.id] || []; $('.hk').innerHTML = `${feat.min === 1 ? 'Any number' : feat.min + '+ players'}, ${feat.mins} min${w.length ? `. ${esc(and(w.map(p => p.name)))} want${w.length === 1 ? 's' : ''} this` : fans(feat.id).length ? `. Loved by ${esc(and(fans(feat.id)))}` : ''}`; { const a = $('.act .p'); a.disabled = n < feat.min; a.textContent = n < feat.min ? `Needs ${feat.min - n} more` : 'Play this' }
  const top = $('.wanted'), s = Object.entries(v).sort((a, b) => b[1].length - a[1].length).slice(0, 4), cup = [...P.values()].filter(p => p.cup).sort((a, b) => b.cup - a.cup).slice(0, 4);
  top.innerHTML = list.length ? `<h3>Line-up</h3>${list.slice(0, 5).map((k, i) => `<div><b>${i + 1}. ${byId(k).name}</b></div>`).join('')}${list.length > 5 ? `<div><b>and ${list.length - 5} more</b></div>` : ''}` : s.length ? `<h3>Wanted next</h3>${s.map(([k, a]) => `<div><b>${byId(k).name}</b><span>${a.map(p => mug(p)).join('')}</span></div>`).join('')}` : cup.length ? `<h3>Cup</h3>${cup.map(p => `<div><b>${esc(p.name)}</b><span>${p.cup}</span></div>`).join('')}` : ''; mugs();
}
const cards = badge;
setInterval(() => { if (game || stage.dataset.s !== 'lobby' || Date.now() - held < 25000 || document.hidden) return; const v = Object.entries(votes()).sort((a, b) => b[1].length - a[1].length); if (v.length && Math.random() < .5) return feature(byId(v[0][0])); feature(pool(Math.max(4, online().length)).find(g => g !== feat)) }, 7000);
const url = new URL('play.html', location.href.split(/[?#]/)[0]); url.search = LOCAL ? 'local' : 'v=38';
/** Every game at once, with the number in the middle. Shown on opening, and again whenever the room has been idle for a bit. */
let wallAt = Date.now(); function wall(ms = 6500) {
  if (game || stage.dataset.s !== 'lobby' || $('.wall')) return; wallAt = Date.now(); const W = document.createElement('div'), n = GAMES.length, cols = 14, rows = Math.ceil(n / cols); W.className = 'wall'; const L = shuffle(GAMES); W.innerHTML = `<canvas width="${LITE ? 960 : 1920}" height="${LITE ? 540 : 1080}"></canvas><div class="wn"><b>0</b><span>games</span></div>`; stage.append(W);
  { const c = W.querySelector('canvas').getContext('2d'); c.scale(LITE ? .5 : 1, LITE ? .5 : 1); const cw = 1900 / cols, ch = 1060 / rows; L.forEach((g, i) => { const x = 10 + i % cols * cw, y = 10 + (i / cols | 0) * ch, k = Math.min(cw / 200, ch / 140); c.fillStyle = g.c; c.beginPath(); c.roundRect(x + 5, y + 5, cw - 10, ch - 10, 16); c.fill(); c.save(); c.clip(); c.translate(x + cw / 2, y + ch / 2 + 3); c.scale(k, k); ICON[g.id]?.(c); c.restore() }) }
  const b = W.querySelector('b'), t0 = Date.now(), iv = setInterval(() => { const k = Math.min(1, (Date.now() - t0) / 1500); b.textContent = Math.round(n * (1 - (1 - k) ** 3)); if (k >= 1) clearInterval(iv) }, 40), bye = () => { clearInterval(iv); clearTimeout(tm); W.classList.add('bye'); setTimeout(() => W.remove(), 400) }, tm = setTimeout(bye, ms); W.onclick = bye; wall.bye = () => W.isConnected && bye();
}
setInterval(() => { if (!game && stage.dataset.s === 'lobby' && Date.now() - held > 45000 && !LITE && Date.now() - wallAt > 60000 && !document.hidden) wall() }, 5000);
function lobby() {
  $('#bskip').hidden = $('#bquit').hidden = $('#bpause').hidden = true; stage.dataset.s = 'lobby'; music('lobby');
  const q = qrcode(0, 'M'); q.addData(url.href + '#' + code); q.make();
  stage.innerHTML = `<div class="home"><div class="rail"><p class="cnt"><b>${GAMES.filter(fits).length}</b> games</p><nav class="kinds"></nav></div><div class="cen"><section class="hero"></section><div class="wallg"></div><div class="pgs"></div></div><aside><div class="ticket">${q.createSvgTag({ scalable: true, margin: 0 })}<p>Scan to play, or use the code</p><div class="code">${code}</div><p class="url">${esc(url.host + url.pathname.replace('play.html', ''))}<b>play.html</b></p></div><div class="wanted"></div></aside></div>`; const f = fits(feat) ? feat : GOOD.find(fits); feat = null; feature(f); if (!lobby.seen) { lobby.seen = 1; wall(5200) }
  cards(); line(); lobbyViews(); labels();
}
const skip = () => game && !paused && game.wake?.();
const quit = () => { if (game) { game.dead = true; paused = false; game.wake?.() } };
const pause = () => { if (!game) return; paused = !paused; $('#paused').hidden = !paused; music.was = paused; if (paused) hush(); remotes() };
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen().catch(() => {});
const labels = () => { $('#bvoice').textContent = opt.voice ? 'Voice on' : 'Voice off'; $('#bmusic').textContent = opt.music ? 'Music on' : 'Music off' };
{ const b = $('#breset'); let t; b.onclick = () => { if (b.dataset.ok) { clearTimeout(t); delete b.dataset.ok; b.textContent = 'Reset game'; return command('reset') } b.dataset.ok = 1; b.textContent = 'Click again to reset'; t = setTimeout(() => { delete b.dataset.ok; b.textContent = 'Reset game' }, 4000) } }
// only one TV page can run a room: the newest one wins
try { const bc = new BroadcastChannel('bx-tv'); bc.onmessage = e => { if (e.data === code) location.replace('moved.html') }; bc.postMessage(code) } catch {}
if (!LOCAL) navigator.serviceWorker?.register('sw.js').catch(() => {});
let offer = null; addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; $('#binst').hidden = false }); addEventListener('appinstalled', () => { $('#binst').hidden = true }); $('#binst').onclick = () => { offer?.prompt(); offer = null; $('#binst').hidden = true };
// No zooming. iPhones ignore the viewport setting, so pinch and trackpad zoom are stopped here; two thumbs on the controls still work.
for(const t of ['gesturestart','gesturechange','gestureend','dblclick'])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener('touchmove',e=>{if(e.touches.length>1||e.scale&&e.scale!==1)e.preventDefault()},{passive:false});addEventListener('wheel',e=>{if(e.ctrlKey)e.preventDefault()},{passive:false});
{ const b = $('#bcode'); let t; b.onclick = () => { if (b.dataset.ok) { clearTimeout(t); return recode() } b.dataset.ok = 1; b.textContent = 'Click again for a new code'; t = setTimeout(() => { delete b.dataset.ok; b.textContent = 'New code' }, 4000) } }
$('#brl').onclick = $('#bupd').onclick = () => renew(nextV);
$('#bset').onclick = () => $('#nav').classList.toggle('open'); addEventListener('click', e => { if (!e.target.closest('#nav')) $('#nav').classList.remove('open') });
$('#bskip').onclick = skip; $('#bquit').onclick = quit; $('#bpause').onclick = pause; $('#bfull').onclick = full; $('#bvoice').onclick = () => command('voice'); $('#bmusic').onclick = () => command('music'); $('#bnext').onclick = skipSong; $('#lights').innerHTML = lights(26, 4); setSky('dusk');
document.querySelectorAll('#nav button').forEach(b => b.addEventListener('click', () => b.blur()));
addEventListener('keydown', e => { if (e.repeat) return; if (e.code === 'Space' && game) { e.preventDefault(); skip() } if (e.key === 'f') full(); if (!game && feat && /^Arrow|Enter/.test(e.key)) { e.preventDefault(); const Z = KS(), k = Z.findIndex(x => x[0] === kof(feat)), L = ORDER.filter(x => fits(x) && kof(x) === Z[k][0]), i = L.indexOf(feat), s = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 6, ArrowUp: -6 }[e.key], go = d => { const M = ORDER.filter(x => fits(x) && kof(x) === Z[(k + d + Z.length) % Z.length][0]); feature(d > 0 ? M[0] : M.at(-1), true) }; if (e.key === 'Enter') { if (document.activeElement?.tagName !== 'BUTTON') play(feat.id) } else if (L[i + s]) feature(L[i + s], true); else if (s === 6 && (i / 6 | 0) < ((L.length - 1) / 6 | 0)) feature(L.at(-1), true); else go(s > 0 ? 1 : -1) } if (e.key === 'p') pause() });
// If everyone just sits on the wall chatting, Baz fills the silence. Not too often.
let quiet = 0; setInterval(() => { if (game || !online().length || document.hidden || chatting()) { quiet = 0; return } if (++quiet > gapN) { quiet = 0; gapN = 5 + Math.random() * 5 | 0; speak(quip('idle')); setTimeout(() => { if (!game) hush() }, 6500) } }, 10000); let gapN = 4;
let hi = false; addEventListener('pointerdown', () => { if (!hi && !game) { hi = true; setTimeout(() => speak(quip('hello')), 300) } });
let moved = 0; addEventListener('pointermove', () => { moved = Date.now(); $('#nav').classList.remove('hide') });
setInterval(() => $('#nav').classList.toggle('hide', !!game && Date.now() - moved > 3000), 500);
let wl = null; const lock = async () => { if (wl || document.hidden) return; try { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null }) } catch {} }; lock(); document.addEventListener('visibilitychange', lock); addEventListener('pointerdown', lock); setInterval(lock, 30000);
addEventListener('beforeunload', e => { if (game && !moving) e.preventDefault() });
if (LOCAL) { window.__play = play; window.__night = startNight }
save(); document.fonts.load('800 40px Overpass').finally(() => { let last = ''; try { last = CRASHED && localStorage.getItem('bx-cur') } catch {} if (last) lobby.seen = 1; lobby(); if (last && byId(last)) feature(byId(last), true) });
