// Baz the bin chicken: the host. Voice, captions, music and sound effects.
import { LITE } from './net.js?v=34';
import { SONGS } from './songs.js?v=34';
import { circ, el, rr, poly, line } from './art.js?v=34';
const $ = s => document.querySelector(s), INK = '#07323b';
const get = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d } catch { return d } };
export const opt = Object.assign({ voice: true, music: true, short: false, vol: 1 }, get('bx-opt', {}));
export const saveOpt = () => { try { localStorage.setItem('bx-opt', JSON.stringify(opt)) } catch {} };

// ---------- sound ----------
let ac, bus;
const wake = () => {
  if (!ac) { ac = new AudioContext(); bus = ac.createDynamicsCompressor(); bus.connect(ac.destination);
    // a little room echo, so hits and cheers sound like a hall and not a phone
    const n = ac.sampleRate * .9 | 0, ir = ac.createBuffer(2, n, ac.sampleRate), cv = ac.createConvolver(), wet = ac.createGain(); for (let k = 0; k < 2; k++) { const a = ir.getChannelData(k); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 3 } cv.buffer = ir; wet.gain.value = .22; const dry = bus; bus = ac.createGain(); bus.connect(dry); bus.connect(cv).connect(wet).connect(dry) }
  ac.resume().then(() => document.body.classList.add('snd'));
};
addEventListener('pointerdown', wake); addEventListener('keydown', wake);
let talking = 0;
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
  splash: () => { noise(.3, .25, 900); beep(500, .2, 'sine', .12, 0, 90) }, throw: () => beep(300, .12, 'sine', .14, 0, 700), get: () => beep(1000, .07, 'triangle', .1, 0, 1500), slam: () => { beep(150, .4, 'sine', .55, 0, 36); beep(95, .16, 'triangle', .3, 0, 50); noise(.05, .4, 2600, 0, null, 'highpass'); noise(.22, .34, 380) },
  whoosh: () => noise(.35, .16, 1400), drum: (s = 1.4) => { for (let i = 0; i < s * 22; i++) noise(.06, .05 + i * .004, 220, i / 22) }, honk: () => { for (const w of [0, .28]) { beep(310, .24, 'sawtooth', .16, w, 240); beep(392, .24, 'square', .07, w, 300) } },
  // a crowd: rushing noise that swells and dies, with whoops over the top
  cheer: (v = 1) => { if (!live()) return; const t = ac.currentTime; for (const [f, g0] of [[700, .1], [1500, .13], [2600, .06]]) { const s = ac.createBufferSource(), q = ac.createBiquadFilter(), g = ac.createGain(); noise(.01, .001, 500); s.buffer = nb; s.loop = true; s.playbackRate.value = .8 + Math.random() * .4; q.type = 'bandpass'; q.frequency.value = f; q.Q.value = .8; g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(g0 * v, t + .35); g.gain.setValueAtTime(g0 * v, t + 1); g.gain.exponentialRampToValueAtTime(.001, t + 2.6); s.connect(q).connect(g).connect(bus); s.start(t); s.stop(t + 2.7) } for (let i = 0; i < 7; i++) { const f = 480 + Math.random() * 420; beep(f, .3 + Math.random() * .25, 'triangle', .035 * v, .1 + Math.random() * 1.1, f * (1.3 + Math.random() * .4)) } },
  ooh: () => { for (let i = 0; i < 7; i++) { const f = 170 + Math.random() * 130; beep(f, .75 + Math.random() * .3, 'triangle', .06, Math.random() * .09, f * .72) } noise(.6, .07, 650) },
  win: () => { sfx.cheer(); run([523, 659, 784, 1047, 784, 1047, 1319], .12, 'triangle', .2, .26); run([262, 330, 392, 523], .24, 'square', .05, .3) }, snore: () => beep(90, .7, 'sawtooth', .06, 0, 60), alarm: () => { beep(500, .1, 'square', .1); beep(750, .25, 'square', .1, .1) }, laugh: () => run([520, 470, 520, 440], .07, 'square', .05, .06), power: () => run([440, 660, 990], .05, 'square', .07)
};
// Real Christmas songs. One keeps playing across a whole game, quieter while people think or Baz talks.
const au = new Audio(); au.preload = 'auto'; const queue = {}; let list = 'party', now = null, fails = 0, lvl = .55, vol = 0;
let frozen = false; export const freeze = v => { frozen = v };
const LEVEL = { lobby: .6, action: .5, tense: .34, think: .34 };
function nextSong() {
  if (!queue[list]?.length) queue[list] = [...SONGS[list]].sort(() => Math.random() - .5).filter(s => s !== now); now = queue[list].pop() || SONGS[list][0];
  au.src = now[2]; if (opt.music) au.play().catch(() => {}); $('#np').textContent = `Playing: ${now[0]}, ${now[1]}`;
}
export const skipSong = () => { fails = 0; nextSong() };
au.onended = nextSong; au.onplaying = () => { fails = 0 }; au.onerror = () => { if (++fails < 6) setTimeout(nextSong, 1500) };
/** Which songs: party, calm or sneaky */
export const setlist = n => { if (n === list && now) return; list = n; nextSong() };
export const music = n => { lvl = LEVEL[n] || .2 };
setInterval(() => {
  if (!document.body.classList.contains('snd')) return; if (!now) nextSong();
  if (frozen) vol = 0; const want = !opt.music || frozen ? 0 : (talking ? Math.min(lvl, .13) : lvl) * (opt.vol ?? 1); vol += (want - vol) * .16; au.volume = Math.max(0, Math.min(1, vol));
  if (opt.music && au.paused && !au.error && au.readyState > 1) au.play().catch(() => {}); if (!opt.music && !au.paused && vol < .01) au.pause();
}, 60);

// ---------- voice ----------
let mouth = 0, utter = 0;
// Baz's own recorded voice lives in voice/, one file per sentence. Anything not recorded falls back to the best voice on this computer.
const VOX = new Set(); fetch(new URL('voice/list.json', import.meta.url)).then(r => r.json()).then(l => l.forEach(h => VOX.add(h))).catch(() => {});
const key = s => { const k = s.toLowerCase().replace(/[^a-z0-9$]/g, ''); let h = 2166136261; for (let i = 0; i < k.length; i++) h = Math.imul(h ^ k.charCodeAt(i), 16777619) >>> 0; return k && h.toString(16).padStart(8, '0') };
const split = t => (t.replace(/_+/g, 'blank').match(/[^.?!]+[.?!]*["')]*/g) || []).map(s => s.trim()).filter(s => /[a-z0-9]/i.test(s));
// Played through the sound effects channel, because TV browsers only allow one <audio> at a time and the music has it
const BUF = new Map(), load = k => { if (!BUF.has(k)) { if (BUF.size > (LITE ? 8 : 40)) BUF.delete(BUF.keys().next().value); const p = fetch(new URL(`voice/${k}.mp3`, import.meta.url)).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }).then(b => new Promise((ok, no) => { const q = ac.decodeAudioData(b, ok, no); q?.catch?.(no) })); p.catch(() => BUF.delete(k)); BUF.set(k, p) } return BUF.get(k) }; let src = null;
const cut = () => { try { src && (src.onended = null, src.stop()) } catch {} src = null };
const talker = () => 'speechSynthesis' in window && speechSynthesis.getVoices().length > 0;
const voice = () => { const v = speechSynthesis.getVoices().filter(x => /^en/i.test(x.lang)), rate = x => (/natural|premium|enhanced|neural/i.test(x.name) ? 50 : 0) + (/en[-_]AU/i.test(x.lang) ? 12 : /en[-_]GB/i.test(x.lang) ? 14 : 0) + (/william|ryan|thomas|daniel|george|lee|oliver|arthur|uk english male/i.test(x.name) ? 25 : 0) + (/google/i.test(x.name) ? 12 : 0) - (/compact|espeak|albert|bad news|bells|boing|bubbles|cellos|fred|jester|junior|organ|trinoids|whisper|wobble|zarvox|superstar|grandpa|rocko|eddy|flo|reed|sandy|shelley/i.test(x.name) ? 80 : 0); return v.sort((a, b) => rate(b) - rate(a))[0] };
if ('speechSynthesis' in window) speechSynthesis.getVoices();
export const hush = () => { utter++; talking = 0; $('#say').hidden = true;  try { speechSynthesis.cancel() } catch {} cut() };
/** Starts talking. Returns { done() , est } so the game can wait without getting stuck. */
export function speak(text, bubble = true) {
  hush(); const id = ++utter, est = opt.voice ? 900 + text.length * 62 : 800 + text.length * 40; let fin = false; talking = 1; 
  const b = $('#say'); b.hidden = !bubble; b.textContent = text; b.style.animation = 'none'; void b.offsetWidth; b.style.animation = '';
  const end = () => { if (id !== utter) return; fin = true; talking = 0; };
  let spoke = false; const act = navigator.userActivation?.hasBeenActive !== false, S = split(text), K = S.map(key), have = K.filter(k => VOX.has(k));
  if (opt.voice && live() && have.length && (have.length === K.length || !talker())) {
    let n = 0; const next = async () => { if (id !== utter) return; if (n >= have.length) return end(); const k = have[n++]; if (have[n]) load(have[n]).catch(() => {}); try { const b = await load(k), a = ac; if (id !== utter) return; cut(); src = a.createBufferSource(); src.buffer = b; const g = a.createGain(); g.gain.value = 1.15 * Math.max(.6, opt.vol ?? 1); src.connect(g); g.connect(a.destination); src.onended = next; src.start(); spoke = true } catch { next() } }; next();
  } else if (opt.voice && talker() && act) {
    const u = new SpeechSynthesisUtterance(text.replace(/_+/g, 'blank')), v = voice(); if (v) { u.voice = v; u.lang = v.lang } u.rate = 1.04; u.pitch = 1; u.volume = Math.min(1, opt.vol ?? 1); u.onstart = () => { spoke = true }; u.onend = u.onerror = end; speak.u = u; speechSynthesis.speak(u);
  }
  setTimeout(() => { if (!spoke) end() }, est); setTimeout(end, est * 2.2);
  return { done: () => fin || id !== utter, est };
}
// ---------- Baz himself ----------
export function baz(c, t, open, dance) {
  const by = dance ? -Math.abs(Math.sin(t * 6.4)) * 7 : Math.sin(t * 2.2) * 2, flap = open ? Math.sin(t * 16) * .35 - .25 : dance ? Math.sin(t * 6.4) * .3 : 0; c.save(); c.translate(0, by); if (dance) c.rotate(Math.sin(t * 3.2) * .06);
  line(c, [[-10, 52], [-12, 92 - by]], '#c25b4a', 6); line(c, [[14, 52], [16, 92 - by]], '#c25b4a', 6);
  poly(c, [[-58, 22], [-20, 6], [-22, 44]], INK); el(c, 0, 26, 44, 33, '#fff', -.12); c.save(); c.translate(6, 18); c.rotate(flap); el(c, -18, 8, 32, 18, '#d3dfe2', -.2); poly(c, [[-44, 6], [-62, 22], [-36, 24]], INK); c.restore();
  c.strokeStyle = INK; c.lineWidth = 15; c.lineCap = 'round'; c.beginPath(); c.moveTo(28, 10); c.quadraticCurveTo(48, -16, 32, -40); c.stroke();
  c.save(); c.translate(30, -48); c.rotate(open ? Math.sin(t * 9) * .06 : 0); circ(c, 0, 0, 20, INK);
  const g = open ? 5 + Math.abs(Math.sin(t * 13)) * 9 : 0; c.lineWidth = 8; c.beginPath(); c.moveTo(14, 1); c.quadraticCurveTo(58, 0, 72, 34); c.stroke(); c.lineWidth = 6; c.beginPath(); c.moveTo(12, 7); c.quadraticCurveTo(48, 8 + g, 62, 34 + g * 1.4); c.stroke();
  if (t % 3.7 < .13) line(c, [[1, -5], [12, -5]], '#fff', 3); else { circ(c, 6, -5, 6.5, '#fff'); circ(c, 8 + Math.sin(t * .7) * 1.6, -5, 3, INK) } poly(c, [[-20, -12], [18, -17], [-8, -50], [-34, -30]], '#e13f28'); rr(c, -23, -20, 44, 11, 6, '#fff'); circ(c, -35, -28, 8, '#fff'); c.restore();
  poly(c, [[30, 12], [16, 4], [18, 22]], '#ffcf33'); poly(c, [[30, 12], [44, 4], [44, 22]], '#ffcf33'); circ(c, 30, 12, 4.5, '#e13f28'); c.restore();
}
{ const c = $('#baz').getContext('2d'); let last = 0; (function f(n) { requestAnimationFrame(f); if (n - last < (LITE ? 90 : 33) || $('#baz').offsetParent === null) return; last = n; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 300, 300); c.translate(130, 160); c.scale(1.35, 1.35); baz(c, n / 1000, talking, opt.music && live() && !au.paused && lvl > .4) })(0) }

// ---------- what he says ----------
const LINES = {
  slow: ["{n}. Any day now.", "We are all waiting on {n}. Again.", "{n}, it's a phone, not a tax return.", "Has anyone checked if {n} is still breathing?", "Take your time, {n}. I'll just grow old.", "{n}, blink twice if you need help.", "{n}, the kettle boiled faster than this.", "Earth to {n}.", "{n} is thinking. You can smell it from here.", "I've laid eggs quicker than this, {n}.", "{n}. The answer is not on the ceiling.", "Somebody poke {n}.", "{n} has gone for a snack. Mentally."],
  first: ["{n} is out in front. Somebody trip them.", "{n} leads. Look at that smug little face.", "{n} is winning. Hide the trophy.", "{n} is winning, and won't shut up about it until Easter.", "{n} is on top. Enjoy the view, it's a long way down.", "{n} in front. I had money on the dog.", "It's {n} in the lead. I checked twice, because I didn't believe it.", "{n} is ahead. Everybody start being nice to them, then don't.", "Top of the ladder, {n}. Bottom of the ladder does the dishes."], last: ["{n} is last. Someone has to be. It's {n}.", "{n}, are you even playing the same game?", "{n} is saving all their points for next year.", "{n} is last. But they have a lovely personality.", "{n}, at the bottom. I live in a bin, and I feel sorry for you.", "{n} is playing the long game. Very long. Too long.", "Bad news for {n}. The good news is there's pavlova.", "{n} is down there keeping the floor warm.", "Somebody check {n} is holding the phone the right way up."],
  hello: ["G'day. I'm Baz. I was going through your bins and thought I'd host a show.", "Welcome back to the only show hosted by a bird who eats out of a skip.", "Phones out, thongs off. Let's have some fun.", "I'm Baz. Half bird, half bin juice, all talent.", "Merry Christmas. I've eaten your leftovers. Shall we play?", "Evening, legends. And whoever that is at the back.", "Right. Fight about who's best, but do it with phones."],
  joined: ["Welcome, {n}. You smell like prawns. I like it.", "{n} is here. Somebody hide the good chips.", "Ah, {n}. I've been in your bin. Interesting stuff.", "{n} has joined. The average IQ in here just changed. I won't say which way.", "Look who it is. {n}! Wipe your feet.", "{n}! I was hoping for someone else, but fine.", "{n} is in. The bar was low, and here they are under it.", "Oh good, {n}. Now we have somebody to blame.", "{n} has arrived. Nobody make any sudden movements.", "{n} is here, and has already touched the last mince pie.", "Everyone say hi to {n}. That's enough."],
  boss: ["All rise. {n} is in the house, and {n} is the boss.", "{n} has the remote. Be nice to {n}.", "{n} is in charge. God help us.", "{n} is the boss. I voted for the dog."],
  wait: ["Take your time. I've only got a bird's lifespan.", "Still waiting. I could have eaten a whole kebab by now.", "Somebody is typing with one finger. We can all feel it.", "I've seen glaciers with more hustle.", "Any answer will do. It's probably wrong anyway.", "Tick tock. That was the clock. And also my knee.", "While we wait, does anyone want this chip? I found it.", "I'm not saying hurry up. I'm just staring at you."],
  allright: ["Everyone got it. Disgusting. I'll make them harder.", "Full marks all round. Were you looking at my notes?", "All of you got that. Either you're smart, or that was easy. It was easy.", "Everybody right. I hate it when you do well.", "Perfect. Boring, but perfect."], nobody: ["Not one of you. I'm a bird and I knew that.", "Nobody? Wow. I expected nothing and I'm still let down.", "Zero out of all of you. That's a kind of teamwork.", "Wow. Wrong in every direction.", "I've met pigeons who knew that.", "Not a single one. Let's never speak of it again."], some: ["Well done if you got it. The rest of you, there's always next Christmas.", "Some of you are clever. You know who you are. So do the others.", "Not bad. Not good either.", "Some of you got it. Some of you got it very wrong.", "If you got it, look modest. If you didn't, look at your shoes.", "There we go. A few brain cells are still open over the holidays.", "Right for some. A learning moment for others."],
  fooled: ["Hook, line and sinker.", "You believed that? I've got a bridge to sell you.", "Beautiful lie. I'm proud and a bit worried.", "Oh, you fell right in. Did it hurt?", "Caught one! Somebody get the tartare sauce.", "Never trust family. That's what Christmas is about."], unfooled: ["Nobody fell for it. The truth is just sitting there, sad.", "Nobody bought it. Work on your poker face.", "Terrible lie. My eggs could have told a better one."],
  sweep: ["Clean sweep! Somebody check on the other one.", "That wasn't a contest. That was a crime scene.", "That was a flogging. Everyone look away.", "Somebody call that one off, on humanitarian grounds."], close: ["That was close. Shake hands. Now glare at each other.", "You couldn't fit a chip between them.", "So close. One of you will bring this up for ten years."], tie: ["A tie. How very boring of you.", "A tie. Everyone loses equally.", "Dead even. Somebody arm wrestle."],
  scores: ["Let's look at the damage.", "Scores. Try not to cry on the couch.", "Here's who is winning, and who is making excuses.", "Drum roll. Actually, I can't be bothered. Scores.", "Let's check the ladder. Hold somebody's hand.", "The numbers are in. They're not kind.", "Scores. Remember, I love you all the same. Which is not much.", "And now, the part where someone goes quiet."], double: ["Points are doubled now. So are your chances of a family argument.", "Last one. Double points. Now it matters.", "Double points. Friendships are now optional.", "Double or nothing. Well, double or not much.", "Everything before this was a warm up. Double points."],
  alone: ["Some of you think alike. Some of you need a hug."], match: ["Look at that. You share one brain, and it's working."], caught: ["Got them! Cooked!", "The prawn has been peeled!", "Busted! Put them on the barbie!"], away: ["Not enough of you agree. The prawn swims on.", "Wrong, or not sure enough. I can't tell you which. I'm enjoying this.", "Nope. Somebody in here is a very good liar, and it's Christmas."], escaped: ["You never caught them. What a slippery little prawn.", "Got away with it. Check your wallets."],
  win: ["{n} wins! Everyone clap, even if it hurts.", "{n} takes it! Speech! Keep it under four seconds.", "Your winner is {n}. The rest of you are on dishes.", "{n} wins it. Try to be normal about it, {n}.", "It's {n}! Somebody get a crown. Paper will do.", "{n} is the winner. I've seen worse. Not often.", "And that's {n}. Bragging rights are valid until midnight.", "{n} wins! The rest of you were also here.", "Victory to {n}. Defeat to everybody else. Dinner to me."], ties: ["It's a tie! Nobody is happy, so it's fair.", "Two winners. So, no winners. Well done.", "It's a draw. Settle it with pavlova."], zero: ["Nobody scored. I have never been so proud.", "Nil all. That took real effort.", "No points for anybody. Merry Christmas."],
  lead: ["Hello! {n} has just taken the lead.", "New leader! {n} came from nowhere, which is where they usually are.", "{n} goes top! Somebody's face just dropped.", "Oh, it's {n} now. The last leader can hand over the good chair."],
  tight: ["There is nothing in this. Anyone could win. Even you.", "It's so close I could cry. I won't. I'm a bird.", "Tight at the top. Start distracting each other."],
  runaway: ["{n} is miles ahead. Everyone gang up on {n}.", "{n} is running away with it. Hide their phone.", "This is getting embarrassing. Slow down, {n}."],
  idle: ["Is anyone going to pick a game, or do I start singing?", "A hundred and thirty four games, and you're having a chat.", "I can see you all, you know. This telly works both ways. Kidding.", "Somebody left the lid off the prawns. It was me. I had some.", "Did you know a group of ibises is called a wedge? Did you care?", "I'm a protected species. That's why Nan can't chase me with the broom.", "Fun fact. I can eat forty chips a minute. Test me.", "Any leftover ham? Asking for a bird.", "If you're bored, pick a game with my face on it. They all have my face on them.", "I was in the running for the Australian coat of arms. The emu knew somebody.", "You could always do the washing up. No? Then pick a game.", "It's gone quiet. Did somebody mention politics?", "I once stole a whole sausage roll from a bloke in Hyde Park. Best day of my life.", "Christmas is about giving. So give me a chip."],
  start: ["Here we go.", "Phones up, elbows in.", "No cheating. I'm looking at one of you.", "Right, this one gets loud.", "Good pick. For once.", "Oh, I love this one. I say that every time.", "Last person to be ready smells."]
};
let bag = get('bx-said', {}); if (Object.keys(bag).some(k => !LINES[k])) bag = {};
/** Baz never repeats a line until he has used every other one of that kind, even after a reload. TVs with no voice of their own get recorded lines first. */
export const quip = (k, n = '') => { let b = (bag[k] || []).filter(i => i < LINES[k].length); if (!b.length) b = LINES[k].map((_, i) => i).sort(() => Math.random() - .5); const T = i => LINES[k][i].replaceAll('{n}', n); let j = b.length - 1; if (opt.voice && VOX.size && !talker()) { const h = i => split(T(i)).every(s => VOX.has(key(s))), r = b.findLastIndex?.(h) ?? -1; if (r >= 0) j = r; else { const all = LINES[k].map((_, i) => i).filter(h); if (all.length) { b.push(all[Math.random() * all.length | 0]); j = b.length - 1 } } } const [i] = b.splice(j, 1); bag[k] = b; try { localStorage.setItem('bx-said', JSON.stringify(bag)) } catch {} return T(i) };
export const chatting = () => talking;
