// Baz the bin chicken: the host. Voice, captions, music and sound effects.
import { circ, el, rr, poly, line } from './art.js?v=2';
const $ = s => document.querySelector(s), INK = '#07323b';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
export const opt = Object.assign({ voice: true, music: true, short: false }, get('bx-opt', {}));
export const saveOpt = () => { try { localStorage.setItem('bx-opt', JSON.stringify(opt)) } catch {} };

// ---------- sound ----------
let ac, bus, mus;
const wake = () => {
  if (!ac) { ac = new AudioContext(); bus = ac.createDynamicsCompressor(); bus.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .5; mus.connect(bus) }
  ac.resume().then(() => document.body.classList.add('snd'));
};
addEventListener('pointerdown', wake); addEventListener('keydown', wake);
const live = () => ac && ac.state === 'running';
export function beep(f, d = .12, type = 'triangle', v = .15, when = 0, to, out) {
  if (!live()) return; const t = ac.currentTime + when, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(out || bus); o.start(t); o.stop(t + d + .02);
}
let nb; const noise = (d, v, f, when = 0, out, type = 'bandpass') => {
  if (!live()) return; if (!nb) { nb = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const a = nb.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1 }
  const t = ac.currentTime + when, s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = nb; s.loop = true; q.type = type; q.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(out || bus); s.start(t); s.stop(t + d);
};
const run = (n, gap, type, v, d = .16) => n.forEach((f, i) => beep(f, d, type, v, i * gap));
export const sfx = {
  join: () => run([523, 659, 784], .08, 'triangle', .16), in: () => beep(880, .08), tick: () => beep(1200, .04, 'square', .05), good: () => run([659, 880, 1175], .08, 'triangle', .17), bad: () => { beep(233, .35, 'sawtooth', .1, 0, 110); beep(220, .35, 'sawtooth', .08, .02, 98) },
  splash: () => { noise(.3, .25, 900); beep(500, .2, 'sine', .12, 0, 90) }, throw: () => beep(300, .12, 'sine', .14, 0, 700), get: () => beep(1000, .07, 'triangle', .1, 0, 1500), slam: () => { beep(130, .35, 'sine', .5, 0, 40); noise(.18, .3, 400) },
  whoosh: () => noise(.35, .16, 1400), drum: (s = 1.4) => { for (let i = 0; i < s * 22; i++) noise(.06, .05 + i * .004, 220, i / 22) }, honk: () => { for (const w of [0, .28]) { beep(310, .24, 'sawtooth', .16, w, 240); beep(392, .24, 'square', .07, w, 300) } },
  win: () => { run([523, 659, 784, 1047, 784, 1047, 1319], .12, 'triangle', .2, .26); run([262, 330, 392, 523], .24, 'square', .05, .3) }, snore: () => beep(90, .7, 'sawtooth', .06, 0, 60), alarm: () => { beep(500, .1, 'square', .1); beep(750, .25, 'square', .1, .1) }, laugh: () => run([520, 470, 520, 440], .07, 'square', .05, .06), power: () => run([440, 660, 990], .05, 'square', .07)
};
// A tiny band: bass, plucks and shaker, looping four chords
const TUNE = {
  lobby: { bpm: 124, ch: [[0, 4, 7], [9, 12, 16], [5, 9, 12], [7, 11, 14]], bass: '1..1..1.', pl: '.0.12.1.', hat: '..1...1.', key: 196 },
  think: { bpm: 96, ch: [[0, 3, 7], [8, 12, 15], [3, 7, 10], [10, 14, 17]], bass: '1.......', pl: '0.1.2.1.', hat: '....1...', key: 220 },
  tense: { bpm: 112, ch: [[0, 3, 7], [0, 3, 8], [0, 3, 7], [-1, 3, 6]], bass: '1.1.1.1.', pl: '...2...1', hat: '..1...1.', key: 165 },
  action: { bpm: 158, ch: [[0, 4, 7], [0, 4, 9], [5, 9, 12], [7, 11, 14]], bass: '1.11.11.', pl: '0.21.02.', hat: '.1.1.1.1', key: 220 }
};
let tune = null, step = 0, nextT = 0;
export const music = n => { if (tune === n) return; tune = n; step = 0; nextT = 0 };
setInterval(() => {
  if (!live() || !tune || !opt.music) { nextT = 0; return } const m = TUNE[tune], s = 30 / m.bpm; if (nextT < ac.currentTime) nextT = ac.currentTime + .05;
  while (nextT < ac.currentTime + .25) {
    const i = step % 8, c = m.ch[(step >> 3) % 4], w = nextT - ac.currentTime, hz = n => m.key * 2 ** (n / 12);
    if (m.bass[i] === '1') beep(hz(c[0]) / 2, s * 1.6, 'triangle', .22, w, null, mus);
    if (m.pl[i] !== '.') beep(hz(c[+m.pl[i]]) * 2, s * 1.3, 'triangle', .085, w, null, mus);
    if (m.hat[i] === '1') noise(.05, .05, 7000, w, mus, 'highpass'); step++; nextT += s;
  }
}, 60);

// ---------- voice ----------
let talking = 0, mouth = 0, utter = 0;
const voice = () => { const v = speechSynthesis.getVoices(), f = (l, n) => v.find(x => x.lang.replace('_', '-').startsWith(l) && (!n || n.test(x.name))); return f('en-AU', /natural|james|william|male/i) || f('en-AU') || f('en-GB', /male|george|ryan/i) || f('en-GB') || f('en') };
if ('speechSynthesis' in window) speechSynthesis.getVoices();
export const hush = () => { utter++; talking = 0; $('#say').hidden = true; if (mus) mus.gain.value = .5; try { speechSynthesis.cancel() } catch {} };
/** Starts talking. Returns { done() , est } so the game can wait without getting stuck. */
export function speak(text, bubble = true) {
  hush(); const id = ++utter, est = 900 + text.length * 62; let fin = false; talking = 1; if (mus) mus.gain.value = .18;
  const b = $('#say'); b.hidden = !bubble; b.textContent = text; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  const end = () => { if (id !== utter) return; fin = true; talking = 0; if (mus) mus.gain.value = .5 };
  let spoke = false;
  if (opt.voice && 'speechSynthesis' in window && speechSynthesis.getVoices().length && navigator.userActivation?.hasBeenActive !== false) {
    const u = new SpeechSynthesisUtterance(text.replace(/_+/g, 'blank')), v = voice(); if (v) { u.voice = v; u.lang = v.lang } u.rate = 1.08; u.pitch = .85; u.onstart = () => { spoke = true }; u.onend = u.onerror = end; speak.u = u; speechSynthesis.speak(u);
  }
  setTimeout(() => { if (!spoke) end() }, est); setTimeout(end, est * 2.2);
  return { done: () => fin || id !== utter, est };
}
// ---------- Baz himself ----------
export function baz(c, t, open) {
  const by = Math.sin(t * 2.2) * 2; c.save(); c.translate(0, by);
  line(c, [[-10, 52], [-12, 92 - by]], '#c25b4a', 6); line(c, [[14, 52], [16, 92 - by]], '#c25b4a', 6);
  poly(c, [[-58, 22], [-20, 6], [-22, 44]], INK); el(c, 0, 26, 44, 33, '#fff', -.12); el(c, -10, 28, 30, 19, '#e3ecec', -.2);
  c.strokeStyle = INK; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(28, 10); c.quadraticCurveTo(48, -16, 32, -40); c.stroke();
  c.save(); c.translate(30, -48); c.rotate(open ? Math.sin(t * 9) * .06 : 0); circ(c, 0, 0, 20, INK);
  const g = open ? 5 + Math.abs(Math.sin(t * 13)) * 9 : 0; c.lineWidth = 8; c.beginPath(); c.moveTo(14, 1); c.quadraticCurveTo(58, 0, 72, 34); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(12, 7); c.quadraticCurveTo(48, 8 + g, 62, 34 + g * 1.4); c.stroke();
  circ(c, 6, -5, 6.5, '#fff'); circ(c, 8, -5, 3, INK); poly(c, [[-20, -12], [18, -17], [-8, -50], [-34, -30]], '#e13f28'); rr(c, -23, -20, 44, 11, 6, '#fff'); circ(c, -35, -28, 8, '#fff'); c.restore();
  poly(c, [[30, 12], [16, 4], [18, 22]], '#ffcf33'); poly(c, [[30, 12], [44, 4], [44, 22]], '#ffcf33'); circ(c, 30, 12, 4.5, '#e13f28'); c.restore();
}
{ const c = $('#baz').getContext('2d'); let last = 0; (function f(n) { requestAnimationFrame(f); if (n - last < 33 || $('#baz').offsetParent === null) return; last = n; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 300); c.translate(130, 160); c.scale(1.35, 1.35); baz(c, n / 1000, talking) })(0) }

// ---------- what he says ----------
const LINES = {
  hello: ["G'day. I'm Baz. I was going through your bins and thought I'd host a show.", "Welcome back to the only show hosted by a bird who eats out of a skip.", "Phones out, thongs off. Let's have some fun."],
  joined: ["Welcome, {n}. You smell like prawns. I like it.", "{n} is here. Somebody hide the good chips.", "Ah, {n}. I've been in your bin. Interesting stuff.", "{n} has joined. The average IQ in here just changed. I won't say which way.", "Look who it is. {n}! Wipe your feet."],
  boss: ["All rise. {n} is in the house, and {n} is the boss.", "{n} has the remote. Be nice to {n}."],
  wait: ["Take your time. I've only got a bird's lifespan.", "Still waiting. I could have eaten a whole kebab by now.", "Somebody is typing with one finger. We can all feel it."],
  allright: ["Everyone got it. Disgusting. I'll make them harder.", "Full marks all round. Were you looking at my notes?"], nobody: ["Not one of you. I'm a bird and I knew that.", "Nobody? Wow. I expected nothing and I'm still let down."], some: ["Well done if you got it. The rest of you, there's always next Christmas.", "Some of you are clever. You know who you are. So do the others.", "Not bad. Not good either."],
  fooled: ["Hook, line and sinker.", "You believed that? I've got a bridge to sell you.", "Beautiful lie. I'm proud and a bit worried."], unfooled: ["Nobody fell for it. The truth is just sitting there, sad."],
  sweep: ["Clean sweep! Somebody check on the other one.", "That wasn't a contest. That was a crime scene."], close: ["That was close. Shake hands. Now glare at each other."], tie: ["A tie. How very boring of you."],
  scores: ["Let's look at the damage.", "Scores. Try not to cry on the couch.", "Here's who is winning, and who is making excuses."], double: ["Points are doubled now. So are your chances of a family argument.", "Last one. Double points. Now it matters."],
  alone: ["Some of you think alike. Some of you need a hug."], match: ["Look at that. You share one brain, and it's working."], caught: ["Got them! Cooked!", "The prawn has been peeled!"], away: ["Not enough of you agree. The prawn swims on.", "Wrong, or not sure enough. I can't tell you which. I'm enjoying this."], escaped: ["You never caught them. What a slippery little prawn."],
  win: ["{n} wins! Everyone clap, even if it hurts.", "{n} takes it! Speech! Keep it under four seconds.", "Your winner is {n}. The rest of you are on dishes."], ties: ["It's a tie! Nobody is happy, so it's fair."], zero: ["Nobody scored. I have never been so proud."]
};
const bag = {};
export const quip = (k, n = '') => { let b = bag[k]; if (!b?.length) b = bag[k] = [...LINES[k]].sort(() => Math.random() - .5); return b.pop().replaceAll('{n}', n) };
