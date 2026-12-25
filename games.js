import { TRIVIA, FIBS, MINDS, LIKELY, SKETCH, SNAGS, SNAG_FINAL, PRAWN, RATHER, HOT, NUMS, PROBLEMS } from './content.js?v=4';
import { ask, sleep, say, bg, show, card, tell, tag, mug, esc, shuffle, standings, rank, loop, sfx, music, quip, opt, party, hit, view, setLikes } from './tv.js?v=4';
import { hush, baz, beep } from './baz.js?v=4';
import { at, circ, el, rr, line, poly, present, prawn, mango, star, spider, esky, balloon, pav, face, nan, paint, okArt, thongs, thong, can, gull, gnome, bat, stumps, snag, star as starArt } from './art.js?v=4';
const gumboot = c => { circ(c, 0, 0, 46, '#fff'); at(c, 0, 2, .55, 0, k => esky(k, '#1f6fc9')); label(c, '+', 32, -18, 40, '#ffcf33') };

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


const BELT = [['White', '#ffffff'], ['Yellow', '#ffcf33'], ['Green', '#3f9b46'], ['Blue', '#1f6fc9'], ['Red', '#e13f28'], ['Black', '#111111']];
const SAB = { vegemite: ['Vegemite smear', 'They have to wipe the Vegemite off first'], flip: ['Down Under', 'Their phone goes upside down'], tiny: ['Ant writing', 'Their answers go tiny'], swim: ['Rip current', 'Their answers float around'], gull: ['Seagull raid', 'A seagull steals their letters'] };
const steal = s => [...s].map(c => /[a-z]/i.test(c) && Math.random() < .5 ? '_' : c).join('');
async function trivia(ps) {
  const S = opt.short, A = S ? 3 : 5, B = S ? 2 : 3, F = S ? 6 : 8, qs = deal('trivia', TRIVIA, A + B + F); let qi = 0;
  const one = async (head, pts, sab = new Map()) => {
    const [q, right, wrong] = qs[qi++], opts = shuffle([right, ...wrong]), when = new Map();
    const grid = f => `<div class="grid ${f ? 'still' : ''}">${opts.map((o, j) => `<div class="a ${f ? (o === right ? 'yes' : 'no') : ''}" style="--c:${LET[j][0]};--k:${LET[j][1]};animation-delay:${j * .08}s">${esc(o)}${f ? `<span class="who">${f(j)}</span>` : ''}</div>`).join('')}</div>`;
    const top = `<p class="sub">${head}</p><h2 class="q">${esc(q)}</h2>`; show(top + grid()); bg(q); const t0 = Date.now();
    const a = await ask(ps, p => { const fx = sab.get(p) || []; return { v: 'choice', prompt: q, fx, opts: opts.map((o, j) => ({ id: j, label: fx.includes('gull') ? steal(o) : o, c: LET[j][0], k: LET[j][1] })) } }, 22, { check: p => { when.set(p, Date.now() - t0) }, done: 'Locked in', nag: false });
    hush(); music(null); sfx.drum(.9); await sleep(1000);
    const ok = ps.filter(p => opts[a.get(p)] === right).sort((x, y) => when.get(x) - when.get(y)); pts?.(ok, when);
    show(top + grid(j => [...a].filter(x => +x[1] === j).map(x => tag(x[0])).join(''))); ok.length ? sfx.good() : sfx.bad(); ps.forEach(p => { p.right = (p.right || 0) + (ok.includes(p) ? 1 : 0) });
    tell(ps, p => ok.includes(p) ? 'Correct' : a.has(p) ? 'Not this time' : 'Too slow', p => ok.includes(p) ? (ok[0] === p ? 'And you were the fastest.' : 'Nice one.') : `It was: ${right}`);
    if (ok.length === 0 || (ok.length === ps.length && ps.length > 2)) await say(quip(ok.length ? 'allright' : 'nobody')); else if (Math.random() < .45) await say(quip('some')); else await sleep(2600);
    return ok;
  };
  ps.forEach(p => { p.right = 0; p.nasty = 0 }); const speed = (ok, when) => ok.forEach(p => { p.pts += 500 + Math.round(Math.max(0, 1 - when.get(p) / 22000) * 50) * 10 });
  await card('Round one', 'Quick kicks', "Round one. Right answers score. Fast right answers score more.");
  for (let i = 0; i < A; i++) await one(`Question ${i + 1} of ${A}`, speed);
  await standings(ps);
  if (ps.length > 1) {
    await card('Round two', 'Dirty tricks', 'Round two. Before each question you get a dirty trick. Pick who cops it.');
    for (let i = 0; i < B; i++) {
      const mine = new Map(ps.map(p => [p, shuffle(Object.keys(SAB))[0]])), sab = new Map();
      show(`<div class="mid"><h1>Who cops it?</h1><p>Everyone has a trick on their phone. Pick your victim.</p></div>`);
      const t = await ask(ps, p => ({ v: 'choice', prompt: `${SAB[mine.get(p)][0]}: ${SAB[mine.get(p)][1].toLowerCase()}. Who gets it?`, opts: ps.map((x, j) => ({ id: j, label: x.name, c: x.color, k: x.ink, off: x === p ? "That's you" : '' })) }), 18, { check: (p, j) => !ps[j] || ps[j] === p ? 'Pick someone else.' : '', done: 'Nasty', tune: 'tense', nag: false });
      for (const [p, j] of t) sab.set(ps[j], [...(sab.get(ps[j]) || []), mine.get(p)]);
      show(`<div class="mid"><div class="grid ${t.size > 6 ? 'many' : ''}" style="width:84rem">${[...t].map(([p, j], x) => `<div class="a" style="animation-delay:${x * .2}s">${tag(p)} ${SAB[mine.get(p)][0]} ${tag(ps[j])}</div>`).join('') || '<div class="a">Nobody did anything. How sweet.</div>'}</div></div>`); sfx.laugh(); await sleep(2600 + t.size * 250);
      await one(`Double points. ${i + 1} of ${B}`, (ok, w) => { speed(ok, w); speed(ok, w) }, sab);
    }
    await standings(ps);
  }
  await card('Grading day', 'First to black belt wins 3,000 points', 'Grading day! Every right answer earns you a belt. The fastest right answer earns two. First to black belt gets three thousand points.');
  const r = rank(ps, p => p.pts); ps.forEach(p => { p.belt = 0 }); if (ps.length > 1) r.forEach(x => { x.p.belt = x.place === 1 ? 1 : 0 });
  const lad = async t => { const H = Math.min(4.6, 31 / ps.length), old = document.querySelector('.ladder'); if (!old) show(`<h2 class="vs">${t}</h2><div class="belts">${BELT.map(b => `<span>${b[0]}</span>`).join('')}</div><div class="ladder" style="--h:${H}rem">${ps.map(p => `<div><span>${esc(p.name)}</span><div class="tr" style="--s:${p.lb ?? p.belt}">${BELT.map((b, i) => `<i style="--b:${b[1]}" class="${i <= p.belt ? 'on' : ''}"></i>`).join('')}${mug(p)}</div></div>`).join('')}</div>`); await sleep(350); document.querySelectorAll('.ladder .tr').forEach((e, i) => e.style.setProperty('--s', ps[i].belt)); sfx.power(); ps.forEach(p => p.lb = p.belt) };
  ps.forEach(p => p.lb = undefined); await lad('The leader starts on yellow belt'); await sleep(2600); let won = null;
  for (let i = 0; i < F && !won; i++) {
    const ok = await one(`Grading question ${i + 1}`); ok.forEach((p, x) => { p.belt = Math.min(5, p.belt + (x === 0 && ps.length > 1 ? 2 : 1)); p.pts += 200 });
    won = ok.find(p => p.belt === 5); await lad(won ? `${esc(won.name)} is a black belt!` : i === F - 1 ? 'Time is up' : 'Climb, climb, climb'); if (won) { sfx.win(); party(80); won.pts += 3000; await say(`${won.name} gets the black belt! Three thousand points!`) } else await sleep(2600);
  }
  const best = rank(ps, p => p.right)[0]; return [...(best.n ? [[best.p, `${best.n} right answers`]] : []), ...(won ? [[won, 'Black belt']] : [])];
}

// Shared by Fibs and Fridge Art: vote on made-up answers plus the true one, laugh at them, then reveal
async function bluff(ps, opts, truth, frame, prompt, { skip, artist, x = 1, read = true } = {}) {
  opts = shuffle(opts); const row = (o, e = '', c = '') => `<div class="a ${c}">${esc(o.text)}${e}</div>`; opts.forEach(o => { o.laughs = 0 });
  show(frame(opts.map(o => row(o)).join(''))); const voters = ps.filter(p => p !== skip), liked = new Set();
  const lv = p => ({ v: 'likes', opts: opts.map((o, i) => ({ id: i, label: o.text, off: o.by.includes(p) })).filter(o => !o.off) }); if (skip) view(skip, lv(skip));
  if (read && opt.voice) bg(`${prompt} ${opts.map(o => o.text).join('. ... ')}`);
  const v = await ask(voters, p => ({ v: 'choice', prompt, opts: opts.map((o, i) => ({ id: i, label: o.text, off: o.by.includes(p) ? 'You wrote this' : '' })) }), 35, {
    check: (p, i) => !opts[i] || opts[i].by.includes(p) ? 'Pick another one.' : '', after: lv, nag: false,
    like: (p, i) => { const o = opts[i], k = p.pid + i; if (!o || o.by.includes(p) || liked.has(k)) return; liked.add(k); o.laughs++; o.by.forEach(b => { b.laughs++ }); sfx.laugh() }
  }); hush();
  const pick = i => [...v].filter(a => +a[1] === i).map(a => a[0]), shown = new Map();
  const draw = () => show(frame(opts.map((o, i) => { const s = shown.get(i); return s ? row(o, `<span class="who">${pick(i).map(tag).join('')}</span>${s > 1 ? `<span class="note">${o === truth ? 'The truth' : o.by.length ? `Made up by ${o.by.map(p => esc(p.name)).join(' and ')}` : 'Made up by Baz'}${o.laughs ? `, ${o.laughs} laugh${o.laughs > 1 ? 's' : ''}` : ''}</span>` : ''}`, s > 1 ? (o === truth ? 'yes' : 'no') : '') : row(o) }).join('')).replace('class="grid', 'class="still grid'));
  const lies = shuffle(opts.map((_, i) => i).filter(i => opts[i] !== truth && pick(i).length)); tell(ps, 'Look up', 'Here comes the truth.');
  for (const i of lies) { shown.set(i, 1); draw(); sfx.drum(.7); await sleep(1300); shown.set(i, 2); draw(); sfx.bad(); opts[i].by.forEach(p => { p.pts += 500 * x * pick(i).length; p.fooled = (p.fooled || 0) + pick(i).length }); pick(i).forEach(p => { p.dupe = (p.dupe || 0) + 1 }); await sleep(2000) }
  const ti = opts.indexOf(truth); shown.set(ti, 1); draw(); sfx.drum(1); await sleep(1200); opts.forEach((o, i) => shown.set(i, 2)); draw(); pick(ti).length ? sfx.good() : sfx.bad();
  pick(ti).forEach(p => { p.pts += 1000 * x }); if (artist) artist.pts += 500 * pick(ti).length;
  tell(ps, p => pick(ti).includes(p) ? 'You found it' : 'Look up', p => `${p.pts} points so far.`);
  if (Math.random() < .5) await say(quip(lies.length ? 'fooled' : 'unfooled')); else await sleep(3000);
}
function merge(got, clean) { const o = []; for (const [p, s] of got) { const t = clean(s), m = o.find(x => norm(x.text) === norm(t)); m ? m.by.push(p) : o.push({ text: t, by: [p] }) } return o }
const liars = ps => { const a = rank(ps, p => p.fooled || 0)[0], b = rank(ps, p => p.dupe || 0)[0]; return [...(a.n ? [[a.p, `Best liar, fooled ${a.n}`]] : []), ...(b.n > 1 ? [[b.p, 'Believes anything']] : [])] };

async function fib(ps) {
  const N = opt.short ? 3 : 6, qs = deal('fib', FIBS, N); ps.forEach(p => { p.fooled = p.dupe = 0 });
  for (let i = 0; i < N; i++) {
    const last = i === N - 1, [q, truth, alts, house] = qs[i], ok = [truth, ...alts].map(norm), gap = q.replace('___', '______'); if (last) await card('Final fib', 'Double points', quip('double'));
    show(`<p class="sub">Fact ${i + 1} of ${N}</p><h2 class="q">${esc(gap)}</h2><p class="sub">Type a lie that sounds true</p>`); bg(q);
    const got = await ask(ps, () => ({ v: 'text', prompt: gap, max: 40, ph: 'Your best lie' }), 60, { done: 'Sneaky', check: (p, s) => !norm(s) ? 'Type an answer.' : ok.some(x => near(x, norm(s))) ? 'Too close to the truth! Try a different one.' : '' });
    const T = { text: truth, by: [] }, opts = [T, ...merge(got, s => text(s).replace(/\.$/, ''))];
    for (const h of shuffle(house)) if (opts.length < 4 && !opts.some(o => norm(o.text) === norm(h))) opts.push({ text: h, by: [] });
    await bluff(ps, opts, T, g => `<h2 class="q" style="font-size:2.9rem">${esc(gap)}</h2><div class="grid ${opts.length > 8 ? 'many' : ''}">${g}</div>`, 'Which one is true?', { x: last ? 2 : 1 });
    if (i % 2 && !last) await standings(ps);
  }
  return liars(ps);
}

async function sketch(ps) {
  ps.forEach(p => { p.fooled = p.dupe = 0 });
  const pr = deal('sketch', SKETCH, ps.length * 2), mine = new Map(ps.map((p, i) => [p, pr[i]]));
  show(`<div class="mid"><h1>Draw what's on your phone</h1><p>Everyone has something different. Don't let anyone see.</p></div>`);
  const art = await ask(ps, p => ({ v: 'draw', prompt: mine.get(p) }), 100, { done: 'Hung on the fridge', msg: 'Waiting for the other artists.' });
  const list = shuffle([...art]).map(([p, a]) => [p, okArt(a)]).filter(x => x[1].length);
  await card('The gallery is open', '', 'Welcome to the fridge. I use that word gallery loosely.');
  for (let i = 0; i < list.length; i++) {
    const [p, a] = list[i], truth = mine.get(p), others = ps.filter(x => x !== p);
    const pic = side => { show(`<div class="gallery"><canvas width="900" height="900"></canvas><div>${side}</div></div>`); paint(document.querySelector('.gallery canvas'), a) };
    pic(`<h2 style="font-size:4rem">${esc(p.name)} drew this.</h2><p style="font-size:2.1rem;margin-top:1.5rem;line-height:1.4">Everyone else, type a title that could fool people.</p>`);
    tell([p], 'Your drawing is up', 'Say nothing.'); bg(`${p.name} drew this. ${['I have questions.', 'Bold use of the pen.', 'Was it done on a boat?', 'I would hang that in my nest.', 'Moving. I mean I want to move away from it.', 'My cousin does this with his feet.'][i % 6]}`);
    const got = await ask(others, () => ({ v: 'text', prompt: `What did ${p.name} draw?`, max: 45, ph: 'a kangaroo in a hat' }), 45, { check: (_, s) => !norm(s) ? 'Type a title.' : near(norm(s), norm(truth)) ? "That's the real title! Try a different one to fool the others." : '' });
    const T = { text: truth, by: [] }, opts = [T, ...merge(got, s => text(s).toLowerCase())], spare = pr[ps.length + ps.indexOf(p)];
    if (opts.length < 4) opts.push({ text: spare, by: [] });
    await bluffPic(ps, opts, T, a, p); if (i % 3 === 2 && i < list.length - 1) await standings(ps);
  }
  return liars(ps);
}
async function bluffPic(ps, opts, T, a, p) {
  // same as bluff, but the picture has to be repainted whenever the stage changes
  const box = document.querySelector('#stage'), ob = new MutationObserver(() => { const c = box.querySelector('.gallery canvas'); if (c && !c.dataset.p) { c.dataset.p = 1; paint(c, a) } });
  ob.observe(box, { childList: true });
  try { await bluff(ps, opts, T, g => `<div class="gallery"><canvas width="900" height="900"></canvas><div class="grid ${opts.length > 6 ? 'many' : ''}">${g}</div></div>`, 'What is the real title?', { skip: p, artist: p }) } finally { ob.disconnect() }
}

async function minds(ps) {
  const N = opt.short ? 4 : 7, qs = deal('minds', MINDS, N); ps.forEach(p => { p.solo = 0 });
  for (let i = 0; i < N; i++) {
    const last = i === N - 1, x = last ? 2 : 1; if (last) await card('Last thought', 'Double points', quip('double'));
    show(`<p class="sub">Round ${i + 1} of ${N}. Match the others, no talking.</p><h2 class="q">${esc(qs[i])}</h2>`); bg(qs[i]); const got = await ask(ps, () => ({ v: 'text', prompt: qs[i], max: 30, ph: 'What will everyone say?' }), 40, { check: (_, s) => norm(s) ? '' : 'Type an answer.', done: 'Locked in' }); hush();
    const gr = []; for (const [p, s] of got) { const g = gr.find(x => near(x.k, norm(s))); g ? g.ps.push(p) : gr.push({ k: norm(s), t: text(s, 30), ps: [p] }) } gr.sort((a, b) => a.ps.length - b.ps.length);
    const draw = n => show(`<h2 class="vs">${esc(qs[i])}</h2><div class="grid still ${gr.length > 8 ? 'many' : ''}" style="margin:auto 0">${gr.map((g, j) => `<div class="a ${j < n && g.ps.length < 2 ? 'no' : j < n && g.ps.length > 1 ? 'yes' : ''}">${esc(g.t)}<span class="who">${j < n ? g.ps.map(tag).join('') : ''}</span>${j < n && g.ps.length > 1 ? `<span class="note">+${100 * x * g.ps.length} each</span>` : ''}</div>`).join('') || '<div class="a">Silence. Beautiful silence.</div>'}</div>`);
    draw(0); await sleep(900); for (let n = 1; n <= gr.length; n++) { draw(n); gr[n - 1].ps.length > 1 ? sfx.good() : sfx.tick(); await sleep(gr[n - 1].ps.length > 1 ? 900 : 380) }
    let any = 0; for (const g of gr) g.ps.length > 1 ? (any = 1, g.ps.forEach(p => { p.pts += 100 * x * g.ps.length })) : g.ps[0].solo++;
    tell(ps, p => (gr.find(g => g.ps.includes(p))?.ps.length || 0) > 1 ? 'Great minds' : 'On your own', p => `${p.pts} points so far.`); await say(quip(any ? 'match' : 'alone')); await sleep(900); if (i % 3 === 2 && !last) await standings(ps);
  }
  const s = rank(ps, p => p.solo)[0]; return s.n > 1 ? [[s.p, 'Thinks differently']] : [];
}

async function likely(ps) {
  const N = opt.short ? 4 : 8, qs = deal('likely', LIKELY, N / 2), ra = deal('rather', RATHER, N / 2), seats = shuffle(ps); ps.forEach(p => { p.votes = 0; p.known = 0 });
  await card('Family secrets', '', "First, vote on each other. Then one person takes the hot seat, and we find out who really knows them.");
  for (let i = 0; i < N; i++) {
    if (i % 2 === 0) {
      const q = qs[i / 2]; show(`<p class="sub">Vote on your phone</p><h2 class="q">Who is most likely to ${esc(q)}?</h2>`); bg(`Who is most likely to ${q}?`);
      const v = await ask(ps, () => ({ v: 'choice', prompt: `Most likely to ${q}`, opts: ps.map((p, j) => ({ id: j, label: p.name, c: p.color, k: p.ink })) }), 25, { nag: false, done: 'Voted' }); hush();
      const n = ps.map((p, j) => ({ p, n: [...v.values()].filter(x => +x === j).length })), top = Math.max(...n.map(x => x.n)); sfx.drum(1); await sleep(1100); n.forEach(x => { x.p.votes += x.n });
      if (top) for (const [p, j] of v) if (n[j]?.n === top) p.pts += 300; const w = n.filter(x => x.n === top && top);
      show(`<h2 class="vs">Most likely to ${esc(q)}</h2><div class="bars">${n.filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 7).map(x => `<div style="--c:${x.p.color};--k:${x.p.ink};--w:${x.n / top * 100}%"><span>${mug(x.p)} ${esc(x.p.name)}</span><span>${x.n}</span></div>`).join('')}</div><p class="sub">300 points if you voted with the crowd</p>`);
      sfx.good(); tell(ps, p => top && n[v.get(p)]?.n === top ? 'With the crowd' : 'Against the crowd', p => `${p.pts} points so far.`); await say(w.length === 1 ? `${w[0].p.name}. The family has spoken.` : 'The family is divided. As usual.', false); await sleep(1500);
    } else {
      const hot = seats[(i >> 1) % seats.length], [a, b] = ra[i >> 1], rest = ps.filter(p => p !== hot);
      show(`<div class="mid slam">${mug(hot, 'big')}<h1>${esc(hot.name)} is in the hot seat</h1></div>`); sfx.slam(); await sleep(1600);
      const top = `<h2 class="vs">Would ${esc(hot.name)} rather...</h2>`, pic = (st, v, t) => show(`${top}<div class="duel ${st ? 'still' : ''}">${[a, b].map((o, j) => `<div class="${st > 1 ? (j === t ? 'w' : 'l') : ''}"><span>${esc(o)}</span>${st ? `<span class="who" style="justify-content:center">${v[j].map(tag).join('')}</span>` : ''}</div>`).join('')}</div>`); pic(0); bg(`Would ${hot.name} rather ${a}, or ${b}? ${hot.name}, be honest.`);
      const v = await ask(ps, p => ({ v: 'choice', prompt: p === hot ? 'Be honest. Would you rather...' : `Would ${hot.name} rather...`, opts: [a, b].map((o, j) => ({ id: j, label: o, c: j ? '#ffcf33' : '#fff' })) }), 25, { nag: false, done: 'Locked in', tune: 'tense' }); hush();
      const t = v.has(hot) ? +v.get(hot) : -1, g = [0, 1].map(j => rest.filter(p => v.has(p) && +v.get(p) === j)); pic(1, g); sfx.drum(1.3); await sleep(1600);
      if (t < 0) { show(`<div class="mid"><h1>${esc(hot.name)} would not say</h1></div>`); await say('No answer. Very suspicious.'); continue }
      g[t].forEach(p => { p.pts += 500; p.known++ }); hot.pts += 200 * g[t].length; pic(2, g, t); sfx.good(); tell(ps, p => p === hot ? 'Now they know' : g[t].includes(p) ? 'You know them well' : 'Do you even live here?', p => `${p.pts} points so far.`);
      await say(g[t].length === rest.length ? `Everyone knows you, ${hot.name}. You're an open book.` : g[t].length ? `${hot.name} would rather ${[a, b][t]}. Now we know.` : `Nobody got it. Who are you, ${hot.name}?`);
    }
    if (i % 4 === 3 && i < N - 1) await standings(ps);
  }
  const f = rank(ps, p => p.votes)[0], k = rank(ps, p => p.known)[0]; return [...(f.n ? [[f.p, 'Most accused']] : []), ...(k.n ? [[k.p, 'Knows everyone']] : [])];
}

async function snags(ps) {
  const N = opt.short ? Math.min(ps.length, 4) : ps.length, ord = shuffle(ps), pr = deal('snags', SNAGS, ps.length), given = pr.map(() => []); ps.forEach(p => { p.sweeps = 0 });
  await card('Fire up the barbie', '', "I give you a line. You write something funny. Then two answers go head to head.");
  for (const round of [0, 1]) {
    show(`<div class="mid"><h1>Get cooking</h1><p>Answer ${round + 1} of 2 is on your phone. Funny beats correct.</p></div>`);
    const at = p => (ord.indexOf(p) + round) % ord.length, got = await ask(ps, p => ({ v: 'text', prompt: pr[at(p)], max: 60, ph: 'Make them laugh' }), 75, { done: 'On the grill', check: (_, s) => String(s).trim() ? '' : 'Type something.' });
    for (const p of ps) given[at(p)].push([p, text(got.get(p) || '', 60)]);
  }
  const list = shuffle(given.map((g, i) => i)).slice(0, N);
  for (let i = 0; i < list.length; i++) {
    const q = pr[list[i]], two = shuffle(given[list[i]]).map(([p, s]) => ({ p, s: s || '(too busy eating to answer)', no: !s })), voters = ps.filter(p => !two.some(t => t.p === p));
    show(`<h2 class="q">${esc(q)}</h2>`); await say(q, false); await sleep(400);
    const draw = (st, v) => show(`<h2 class="vs">${esc(q)}</h2><div class="duel ${st ? 'still' : ''}">${two.map((t, j) => { const w = v?.[j] || []; return `<div class="${st > 1 ? (w.length > (v[1 - j]?.length || 0) ? 'w' : w.length < v[1 - j].length ? 'l' : '') : ''}"><span>${esc(t.s)}</span>${st > 1 ? `<em>${Math.round(100 * w.length / Math.max(1, v[0].length + v[1].length))}%</em>` : ''}${st ? `<span class="who" style="justify-content:center">${w.map(tag).join('')}</span>` : ''}${st > 1 ? `<span class="by">${tag(t.p)}</span>` : ''}</div>` }).join('')}</div>`);
    draw(0); sfx.whoosh(); bg(`${two[0].s}. ... or ... ${two[1].s}`); tell(two.map(t => t.p), 'Look innocent', 'They are voting on your answer.');
    const a = await ask(voters, () => ({ v: 'choice', prompt: q, opts: two.map((t, j) => ({ id: j, label: t.s, c: j ? '#ffcf33' : '#fff' })) }), 22, { done: 'Voted', tune: 'tense', nag: false }); hush();
    const v = [0, 1].map(j => [...a].filter(x => +x[1] === j).map(x => x[0])), tot = v[0].length + v[1].length; draw(1, v); sfx.drum(1); await sleep(1300);
    two.forEach((t, j) => { if (!t.no) t.p.pts += tot ? Math.round(1000 * v[j].length / tot) : 0 }); draw(2, v); const sw = tot > 1 && v.findIndex(x => x.length === tot);
    if (sw !== false && sw >= 0) { sfx.win(); two[sw].p.pts += 500; two[sw].p.sweeps++; party(60); await say(quip('sweep')) } else { sfx.good(); await say(v[0].length === v[1].length ? quip('tie') : Math.abs(v[0].length - v[1].length) === 1 && tot > 2 ? quip('close') : 'Give it up for ' + two[v[0].length > v[1].length ? 0 : 1].p.name + '.') }
    if (i === Math.ceil(list.length / 2) - 1 && list.length > 3) await standings(ps);
  }
  await standings(ps); const [q] = deal('final', SNAG_FINAL, 1); await card('Last snag', 'Everyone gets the same line', quip('double'));
  show(`<h2 class="q">${esc(q)}</h2>`); bg(q);
  const got = await ask(ps, () => ({ v: 'text', prompt: q, max: 60, ph: 'Make it count' }), 75, { done: 'On the grill', check: (_, s) => String(s).trim() ? '' : 'Type something.' }), o = shuffle([...got].map(([p, s]) => ({ p, s: text(s, 60) }))); if (o.length < 2) return;
  const fr = (f, c = '') => show(`<h2 class="vs">${esc(q)}</h2><div class="grid ${c} ${o.length > 8 ? 'many' : ''}" style="margin:auto 0">${o.map((x, j) => `<div class="a ${f ? f(j) : ''}" style="animation-delay:${j * .15}s">${esc(x.s)}${f ? `<span class="who">${tag(x.p)}</span><span class="note">${n[j]} vote${n[j] === 1 ? '' : 's'}, +${n[j] * 500}</span>` : ''}</div>`).join('')}</div>`); let n;
  fr(); bg(o.map(x => x.s).join('. ... '));
  const a = await ask(ps, p => ({ v: 'choice', prompt: 'Which one is best?', opts: o.map((x, j) => ({ id: j, label: x.s, off: x.p === p ? 'Yours' : '' })) }), 40, { check: (p, j) => !o[j] || o[j].p === p ? 'Pick another one.' : '', done: 'Voted', tune: 'tense', nag: false }); hush();
  n = o.map((_, j) => [...a.values()].filter(x => +x === j).length); o.forEach((x, j) => { x.p.pts += n[j] * 500 }); sfx.drum(1.6); await sleep(1800); const top = Math.max(...n); fr(j => n[j] === top ? 'yes' : 'no', 'still'); sfx.good(); await sleep(6000);
  const s = rank(ps, p => p.sweeps)[0]; return s.n ? [[s.p, `${s.n} clean sweep${s.n > 1 ? 's' : ''}`]] : [];
}

async function prawnGame(ps) {
  const R = opt.short ? 2 : 4, kinds = shuffle(['hand', 'finger', 'point', 'face']); let prev = null; ps.forEach(p => { p.nose = 0 });
  const hint = { hand: 'Some people are about to put a hand up. Decide fast: up or down.', finger: 'Everyone is about to hold up some fingers. Pick a number that looks normal.', point: 'Everyone is about to point at someone. Pick a person.', face: 'Everyone is about to pull a face. Copy what you see.' };
  const act = { hand: 'Hands up, or not!', finger: 'Show your fingers!', point: 'Point!', face: 'Pull the face!' };
  await card('One odd prawn', '', 'Everyone gets a secret instruction, except one person. That person has to fake it. Watch their hands, not their phones.');
  for (let i = 0; i < R; i++) {
    const kind = kinds[i], odd = shuffle(ps.filter(p => p !== prev))[0], ins = deal('prawn-' + kind, PRAWN[kind], 3); prev = odd; let caught = false;
    await card(`Round ${i + 1}`, { hand: 'Hands up', finger: 'Fingers', point: 'Point the finger', face: 'Pull a face' }[kind]);
    for (let k = 0; k < 3 && !caught; k++) {
      show(`<div class="mid"><h1>Read your phone</h1><p>Keep it secret. Do not react.</p></div>`);
      await ask(ps, p => ({ v: 'secret', odd: p === odd, title: p === odd ? "You're the odd prawn" : ins[k], msg: p === odd ? hint[kind] : 'Do it when Baz honks. Not before.' }), 20, { done: 'Get ready', msg: 'Wait for the honk.', tune: 'tense', nag: false });
      await say(`Ready? When I honk, ${kind === 'hand' ? 'hands up or stay still' : kind === 'finger' ? 'hold up your fingers' : kind === 'point' ? 'point' : 'pull that face'}. And hold it.`);
      for (const n of [3, 2, 1]) { show(`<div class="huge">${n}</div>`); sfx.slam(); await sleep(800) } sfx.honk(); show(`<div class="mid slam"><h1 style="font-size:10rem">${act[kind]}</h1><p>Hold it. Look around.</p></div>`); tell(ps, act[kind], 'Hold it.'); await sleep(5500);
      show(`<p class="sub">Everyone else was told:</p><h2 class="q">${esc(ins[k])}</h2><p class="sub">Someone is faking. Argue about it, then vote.</p>`); bg(`The instruction was: ${ins[k]}. So who looked wrong?`);
      const v = await ask(ps, p => ({ v: 'choice', prompt: 'Who is the odd prawn?', opts: ps.map((x, j) => ({ id: j, label: x.name, c: x.color, k: x.ink, off: x === p ? "That's you" : '' })) }), 60, { check: (p, j) => !ps[j] || ps[j] === p ? 'Pick someone else.' : '', done: 'Accused', tune: 'tense', nag: false }); hush();
      const good = [...v].filter(([p, j]) => p !== odd && ps[j] === odd).map(x => x[0]), n = ps.map((_, j) => [...v.values()].filter(x => +x === j).length), top = Math.max(1, ...n);
      show(`<h2 class="vs">The accusations</h2><div class="bars">${ps.map((p, j) => ({ p, n: n[j] })).filter(x => x.n).sort((a, b) => b.n - a.n).slice(0, 8).map(x => `<div style="--c:${x.p.color};--k:${x.p.ink};--w:${x.n / top * 100}%"><span>${mug(x.p)} ${esc(x.p.name)}</span><span>${x.n}</span></div>`).join('')}</div>`); sfx.drum(1.6); await sleep(2300);
      good.forEach(p => { p.pts += 250; p.nose++ }); caught = good.length > (ps.length - 1) / 2;
      if (caught) { good.forEach(p => { p.pts += 250 * (3 - k) }); show(`<div class="mid slam">${mug(odd, 'big', 1)}<h1>${esc(odd.name)} was the odd prawn!</h1><p>Everyone who voted right scores.</p></div>`); sfx.win(); party(70); tell(ps, p => p === odd ? 'Busted' : good.includes(p) ? 'Good eye' : 'You were fooled'); await say(quip('caught')) }
      else { odd.pts += 400; if (k < 2) { sfx.bad(); show(`<div class="mid slam"><h1>Not caught</h1><p>The odd prawn is still out there. ${2 - k} ${k ? 'try' : 'tries'} left.</p></div>`); tell(ps, 'Not caught', 'Nobody knows who was right.'); await say(quip('away')) } }
    }
    if (!caught) { odd.pts += 600; show(`<div class="mid slam">${mug(odd, 'big')}<h1>It was ${esc(odd.name)}!</h1><p>Got away with it three times.</p></div>`); sfx.slam(); await say(quip('escaped')) }
    if (i < R - 1) await standings(ps);
  }
  const b = rank(ps, p => p.nose)[0]; return b.n ? [[b.p, 'Best detective']] : [];
}

// ---------- Bush Telegraph: write, draw, describe, draw... ----------
async function tele(ps) {
  const n = ps.length, S = Math.min(n, opt.short ? 4 : 6), ord = shuffle(ps), ideas = deal('sketch', SKETCH, n), ch = ord.map(() => []);
  await card('Pass it on', '', 'Write something strange. The next person draws it. The next person describes the drawing. By the end it will be a disaster.');
  for (let k = 0; k < S; k++) {
    const drw = k % 2, at = p => (ord.indexOf(p) + n - k) % n, prev = p => ch[at(p)][k - 1];
    show(`<div class="mid"><h1>${k === 0 ? 'Write something strange' : drw ? 'Draw what you were sent' : 'What on earth is that?'}</h1><p>${k === 0 ? 'A short silly sentence works best.' : drw ? 'No words or letters allowed in your drawing.' : 'Describe the drawing on your phone.'} Step ${k + 1} of ${S}</p></div>`);
    const got = await ask(ps, p => drw ? { v: 'draw', prompt: prev(p).a } : { v: 'text', prompt: k ? 'What is this?' : 'Write something for someone to draw', pic: k ? prev(p).a : null, max: 50, ph: k ? 'Describe it' : ideas[ps.indexOf(p)] }, drw ? 90 : 50, { done: 'Passed on', msg: 'Waiting for the others.', check: (_, s) => drw || String(s).trim() ? '' : 'Type something.' });
    for (const p of ps) { const a = got.get(p); ch[at(p)].push({ p, k: drw, a: drw ? okArt(a) : text(a || (k ? 'No idea at all' : ideas[ps.indexOf(p)]), 50) }) }
  }
  ps.forEach(p => { p.hits = 0 });
  for (let i = 0; i < n; i++) {
    const c = ch[i], liked = new Set(); let up = 1;
    const draw = () => { show(`<h2 class="vs">Message ${i + 1} of ${n}</h2><div class="strip" style="--n:${S > 4 ? 3 : Math.min(S, 4)};--s:${S > 4 ? 15 : S > 3 ? 21 : 24}rem">${c.slice(0, up).map((x, j) => `<div class="${j === up - 1 ? 'new' : ''}">${x.k ? '<canvas class="art" width="600" height="600"></canvas>' : `<p>${esc(x.a)}</p>`}${tag(x.p)}</div>`).join('')}</div>`); const cs = document.querySelectorAll('.strip .art'); c.slice(0, up).filter(x => x.k).forEach((x, j) => paint(cs[j], x.a)) };
    const lv = () => ps.forEach(p => view(p, { v: 'likes', opts: c.slice(0, up).map((x, j) => ({ id: j, label: x.k ? `${x.p.name}'s drawing` : x.a, on: liked.has(p.pid + j) })).filter(o => c[o.id].p !== p) }));
    setLikes((p, j) => { const x = c[j]; if (!x || j >= up || x.p === p || liked.has(p.pid + +j)) return; liked.add(p.pid + +j); x.p.pts += 200; x.p.laughs++; sfx.laugh() });
    for (up = 1; up <= S; up++) { const x = c[up - 1]; draw(); sfx.whoosh(); lv(); if (x.k) { bg(`${x.p.name} drew this.`); await sleep(3600) } else await say(up === 1 ? `It started with: ${x.a}` : `${x.p.name} saw: ${x.a}`, false) } up = S;
    const last = [...c].reverse().find(x => !x.k), same = last !== c[0] && near(norm(last.a), norm(c[0].a)); if (same) { c.forEach(x => { x.p.pts += 500 }); sfx.win(); party(80); await say('It survived! Five hundred points for everyone who touched it.') } else await say(['And that is how rumours start.', 'Nailed it. Nailed something, anyway.', 'Somewhere in there was a message.', 'Beautiful. Wrong, but beautiful.', 'I have seen clearer writing on a toilet wall.'][i % 5]);
    await sleep(3500); setLikes(null);
  }
  await standings(ps); return [];
}

// ---------- Shed Tank: invent it, draw it, pitch it out loud ----------
async function shed(ps) {
  const pr = deal('problems', PROBLEMS, ps.length), it = shuffle(ps).map((p, i) => ({ p, q: pr[i], cash: 0 })), of = p => it.find(x => x.p === p);
  await card('Got an idea?', '', 'Everyone has a problem to solve. Invent something, draw it, then stand up and sell it.');
  show(`<div class="mid"><h1>Name your invention</h1><p>Your problem is on your phone.</p></div>`);
  const nm = await ask(ps, p => ({ v: 'text', prompt: `Problem: ${of(p).q}. What have you invented?`, max: 36, ph: 'The Chip Shield 3000' }), 60, { done: 'Patent pending', check: (_, s) => String(s).trim() ? '' : 'It needs a name.' });
  show(`<div class="mid"><h1>Now draw it</h1><p>Make it look worth the money.</p></div>`);
  const ar = await ask(ps, p => ({ v: 'draw', prompt: text(nm.get(p) || 'The Thing', 36) }), 90, { done: 'Built it', msg: 'Think about your pitch.' });
  it.forEach(x => { x.n = text(nm.get(x.p) || 'The Thing', 36); x.a = okArt(ar.get(x.p)) });
  for (const x of it) {
    await card(`${esc(x.p.name)}, you're up`, `Problem: ${esc(x.q)}`, ['Stand up straight. Lie if you have to.', 'Make me want to buy it. I have eleven dollars.', 'The floor is yours. Wipe your feet.', 'Sell it like your lunch depends on it.'][it.indexOf(x) % 4]);
    show(`<div class="gallery"><canvas width="900" height="900"></canvas><div><p style="font-size:2rem">${esc(x.q)}? Not any more.</p><h2 style="font-size:5.4rem;margin:1.4rem 0">${esc(x.n)}</h2><p style="font-size:2rem">${tag(x.p)} Tell us how it works, and what it costs.</p></div></div>`); paint(document.querySelector('.gallery>canvas'), x.a); sfx.slam();
    tell(ps.filter(p => p !== x.p), 'Listen up', 'You get to invest soon.'); await ask([x.p], () => ({ v: 'ready', title: 'Pitch it!', how: `Out loud. Sell us the ${x.n}.`, btn: "That's my pitch" }), 45, { done: 'Sold?', tune: 'think', nag: false });
  }
  for (const [amt, big] of [[3000, 'Where does your $3,000 go?'], [1000, 'One more: invest $1,000']]) {
    show(`<h2 class="vs">${big}</h2><div class="grid ${it.length > 6 ? 'many' : ''}" style="margin:auto 0">${it.map((x, j) => `<div class="a" style="animation-delay:${j * .1}s"><canvas class="art" width="200" height="200"></canvas>${esc(x.n)}<span class="who">${tag(x.p)}</span></div>`).join('')}</div>`); document.querySelectorAll('.art').forEach((c, j) => paint(c, it[j].a)); bg(big);
    const a = await ask(ps, p => ({ v: 'choice', prompt: big, opts: it.map((x, j) => ({ id: j, label: x.n, off: x.p === p ? 'Yours' : '' })) }), 35, { check: (p, j) => !it[j] || it[j].p === p ? 'Pick another one.' : '', done: 'Invested', tune: 'tense', nag: false }); hush(); for (const j of a.values()) it[j].cash += amt;
  }
  it.sort((a, b) => a.cash - b.cash); const fr = u => { show(`<h2 class="vs">The money is in</h2><div class="bars" style="gap:.5rem">${it.map((x, j) => ({ x, j })).reverse().map(({ x, j }) => `<div style="--c:${x.p.color};--k:${x.p.ink};--w:${j < u ? Math.max(4, 100 * x.cash / Math.max(1, it.at(-1).cash)) : 4}%;grid-template-columns:28rem 1fr"><span>${mug(x.p)} ${esc(x.n)}</span><span style="${it.length > 8 ? 'height:2.6rem' : ''}">${j < u ? '$' + x.cash.toLocaleString() : '?'}</span></div>`).join('')}</div>`) };
  for (let u = 0; u <= it.length; u++) { fr(u); if (u === it.length - 1) sfx.drum(1.4); else sfx.get(); await sleep(u >= it.length - 1 ? 1600 : 700) } it.forEach(x => { x.p.pts += x.cash }); sfx.win(); await say(`${it.at(-1).n}. I would buy that. I have no hands, but I would buy it.`); await sleep(1500);
  return [[it.at(-1).p, 'Best inventor']];
}

// ---------- Hot Snag: say one and pass it before it blows ----------
async function hot(ps) {
  const R = opt.short ? 3 : 6, cats = deal('hot', HOT, R).map(s => s[0].toUpperCase() + s.slice(1)); ps.forEach(p => { p.burn = 0; p.said = 0 }); let who = Math.random() * ps.length | 0;
  await card('Too hot to hold', '', "Whoever has the snag types an answer to pass it on. No repeats. If it blows up on you, that's your problem.");
  for (let i = 0; i < R; i++) {
    const last = i === R - 1, x = last ? 2 : 1, ord = shuffle(ps), used = []; await card(esc(cats[i]), last ? 'Last snag. Double points' : 'Name one before it blows', `${cats[i]}. Go!`);
    let fuse = 22 + Math.random() * 28, h = ord.findIndex(p => p.on), prev = null, veto = new Set(), boom = null;
    while (!boom) {
      const p = ord[h % ord.length]; if (!p.on) { h++; if (!ps.some(q => q.on)) break; continue } const need = Math.max(2, Math.ceil((ps.length - 1) / 2)), ctl = {}; let bad = false;
      show(`<h2 class="vs">${esc(cats[i])}</h2><div class="ring">${ord.map(q => `<div class="${q === p ? 'hot' : ''}">${mug(q)}<b>${esc(q.name)}</b>${q === p ? '<canvas class="snag" width="260" height="130"></canvas>' : ''}</div>`).join('')}</div><p class="sub">${used.length ? `Last answer: ${esc(used.at(-1))}` : 'Go!'}</p>`); { const c = document.querySelector('.snag')?.getContext('2d'); if (c) { c.translate(130, 65); c.rotate(.35); snag(c, 0) } }
      const vv = ps.filter(q => q !== p && q !== prev); vv.forEach(q => view(q, { v: 'veto', on: !!prev, txt: used.at(-1) || '' })); if (prev && prev !== p) view(prev, { v: 'wait', title: 'Phew', msg: 'You passed it.' }); veto = new Set();
      let bl = 0; const beat = setInterval(() => { if (Date.now() - bl > 90 + Math.max(0, ctl.left?.() ?? 5) * 26) { bl = Date.now(); beep(170, .05, 'square', .07) } }, 45); let got;
      try { got = await ask([p], () => ({ v: 'text', prompt: `You've got the snag! ${cats[i]}`, max: 30, ph: 'Quick!', btn: 'Pass it on' }), fuse, { ctl, hide: true, tune: 'tense', nag: false, check: (_, s) => !norm(s) ? 'Type something!' : used.some(u => near(norm(u), norm(s))) ? 'Already said!' : '', like: q => { if (!prev || q === p || q === prev) return; veto.add(q); sfx.tick(); if (veto.size >= need) { bad = true; ctl.end() } } }) } finally { clearInterval(beat) }
      fuse = ctl.left();
      if (bad) { used.pop(); sfx.bad(); prev.pts = Math.max(0, prev.pts - 50 * x); prev.said--; h = ord.indexOf(prev); const b = prev; prev = null; show(`<div class="mid slam"><h1>Rubbish!</h1><p>The snag goes back to ${esc(b.name)}.</p></div>`); await sleep(1100); fuse = Math.max(6, fuse); continue }
      if (got.has(p)) { used.push(text(got.get(p), 30)); p.pts += 50 * x; p.said++; prev = p; h++; sfx.get(); if (fuse < 1) fuse = 1 } else boom = p;
    }
    if (!boom) continue; sfx.splash(); sfx.slam(); boom.burn++; hit(boom, '#e13f28', 600); ps.forEach(p => { if (p !== boom) p.pts += 300 * x }); tell(ps, p => p === boom ? 'Kaboom' : 'Safe', p => p === boom ? 'You wore it.' : `+${300 * x} points`);
    show(`<div class="mid slam">${mug(boom, 'big', 1)}<h1>${esc(boom.name)} got burnt!</h1><p>${used.length} answers before it blew</p></div>`); await say(['Medium rare. Nice.', 'That one is going to leave a mark.', 'Someone get the sauce.', 'Crispy. Just how I like it.', 'I told you it was hot.', 'And that is why we use tongs.'][i % 6]); if (i % 2 && !last) await standings(ps);
  }
  const b = rank(ps, p => p.burn)[0], s = rank(ps, p => p.said)[0]; return [...(b.n ? [[b.p, `Burnt ${b.n} time${b.n > 1 ? 's' : ''}`]] : []), ...(s.n > 2 ? [[s.p, `${s.n} good answers`]] : [])];
}

// ---------- Close Enough: nearest number wins ----------
async function closest(ps) {
  const N = opt.short ? 4 : 7, qs = deal('nums', NUMS, N), nf = v => v.toLocaleString('en-AU', { useGrouping: v >= 10000 || v % 1 !== 0 }); ps.forEach(p => { p.near = 0 });
  for (let i = 0; i < N; i++) {
    const last = i === N - 1, x = last ? 2 : 1, [q, truth, unit] = qs[i]; if (last) await card('Last guess', 'Double points', quip('double'));
    show(`<p class="sub">Question ${i + 1} of ${N}. Closest wins.</p><h2 class="q">${esc(q)}</h2>`); bg(q); const val = s => { const v = parseFloat(String(s).replace(/[, ]/g, '')); return Number.isFinite(v) && Math.abs(v) < 1e12 ? v : null };
    const got = await ask(ps, () => ({ v: 'text', num: 1, prompt: q, max: 12, ph: unit || 'Your guess' }), 35, { done: 'Locked in', check: (_, s) => val(s) === null ? 'Numbers only.' : '', nag: false }); hush();
    const g = [...got].map(([p, s]) => ({ p, v: val(s) })).sort((a, b) => a.v - b.v); if (!g.length) { show(`<div class="mid"><h1>${nf(truth)} ${unit}</h1></div>`); await say('Nobody even guessed.'); continue }
    // position by order, so one wild guess doesn't squash everyone else
    const marks = [...new Set([...g.map(a => a.v), truth])].sort((a, b) => a - b), pos = v => marks.length === 1 ? 50 : 6 + 88 * marks.indexOf(v) / (marks.length - 1);
    const draw = st => show(`<h2 class="vs">${esc(q)}</h2><div class="nline"><i></i>${marks.filter(v => st || v !== truth || g.some(a => a.v === v)).map(v => `<div style="left:${pos(v)}%" class="${st && v === truth ? 'tru' : ''}">${g.filter(a => a.v === v).map(a => tag(a.p)).join('')}<b>${nf(v)}</b>${st && v === truth ? `<span>${unit || 'The answer'}</span>` : ''}</div>`).join('')}</div>${st > 1 ? `<div class="who" style="justify-content:center;font-size:2rem">${win.map(w => `${tag(w.p)} +${w.pts}`).join('&nbsp;&nbsp;')}</div>` : ''}`); let win = [];
    draw(0); await sleep(1600); sfx.drum(1.5); await sleep(1700); draw(1); sfx.slam(); await sleep(1200);
    const r = rank(g.map(a => a.p), p => -Math.abs(g.find(a => a.p === p).v - truth)); for (const w of r) { const ex = w.n === 0, pts = (([0, 1000, 600, 300][w.place] || 0) + (ex ? 1000 : 0)) * x; w.p.pts += pts; if (w.place === 1) w.p.near++; if (pts) win.push({ p: w.p, pts }) } draw(2); sfx.good();
    tell(ps, p => { const w = r.find(a => a.p === p); return !w ? 'No guess' : w.n === 0 ? 'Spot on!' : w.place === 1 ? 'Closest!' : 'Close enough?' }, p => `It was ${nf(truth)} ${unit}`); await say(r[0].n === 0 ? `Exactly right, ${r[0].p.name}! That is suspicious.` : `${r[0].p.name} was closest.`); await sleep(1800); if (i % 3 === 2 && !last) await standings(ps);
  }
  const b = rank(ps, p => p.near)[0]; return b.n ? [[b.p, `Closest ${b.n} time${b.n > 1 ? 's' : ''}`]] : [];
}

// ---------- action games, drawn at 1920 x 1080 ----------
const label = (c, s, x, y, z = 34, f = '#fff', b = '#07323b') => { c.font = `800 ${z}px Figtree`; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = z / 5; c.strokeStyle = b; c.strokeText(s, x, y); c.fillStyle = f; c.fillText(s, x, y) };
const chips = (c, ps) => ps.forEach((p, i) => { const w = Math.min(190, 1560 / ps.length), x = 60 + i * w; rr(c, x, 28, w - 10, 62, 12, p.color); c.fillStyle = p.ink; c.textAlign = 'left'; c.font = '800 26px Figtree'; c.save(); c.beginPath(); c.rect(x, 28, w - 66, 62); c.clip(); c.fillText(p.name, x + 12, 68); c.restore(); c.textAlign = 'right'; c.font = '34px Shrikhand'; c.fillText(p.pts, x + w - 20, 71) });
const pops = () => { const l = []; return { add: (x, y, s, f) => l.push({ x, y, s, f, t: 0 }), draw(c, dt = .016) { for (const o of l) { o.t += dt; c.globalAlpha = Math.max(0, 1 - o.t); label(c, o.s, o.x, o.y - o.t * 90, 46, o.f); c.globalAlpha = 1 } while (l[0]?.t > 1) l.shift() } } };

async function eskyGame(ps) {
  const S = new Map(ps.map((p, i) => [p, { x: (i + 1) / (ps.length + 1), stun: 0, big: 0, got: 0, bit: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'slide' }) }); let dbl = false; await card('Lunch is falling', '', 'Lunch is falling out of the sky. I am as surprised as you are.');
  const K = [[present, 1, .42], [mango, 1, .3], [prawn, 2, .16], [star, 5, .04], [gumboot, 0, .035]], items = [], pop = pops(), half = ps.length > 7 ? 66 : 84, Y = 960; let next = .8, clk = 0;
  await loop(70, (dt, t) => {
    clk = t; if (t > 50 && !dbl) { dbl = true; sfx.alarm(); bg('Double points! Go go go!') }
    if ((next -= dt) < 0) {
      next = Math.max(.16, (.75 - t * .008) / Math.max(1, ps.length / 3)); const bad = Math.random() < .2 + t * .002; let r = Math.random() * .955, k = K[0]; for (const q of K) if ((r -= q[2]) < 0) { k = q; break }
      items.push({ x: 120 + Math.random() * 1680, y: -60, v: 330 + t * 5 + Math.random() * 160, d: bad ? spider : k[0], n: bad ? -3 : k[1], r: Math.random() * 6, w: bad ? 0 : Math.random() * 3 - 1.5 });
    }
    for (const [p, s] of S) { s.stun = Math.max(0, s.stun - dt); s.big = Math.max(0, s.big - dt); if (!s.stun && p.in.x != null) s.x += (p.in.x - s.x) * Math.min(1, dt * 16) }
    for (let i = items.length; i--;) {
      const o = items[i], y0 = o.y; o.y += o.v * dt; o.r += o.w * dt;
      if (y0 < Y - 40 && o.y >= Y - 40) { let b = null, bd = half + 16; for (const [p, s] of S) { const d = Math.abs(110 + s.x * 1700 - o.x); if (!s.stun && d < bd * 1 + (s.big ? 60 : 0) && d < half + 16 + (s.big ? 60 : 0)) { bd = d; b = [p, s] } }
        if (b) { const v = o.n > 0 && dbl ? o.n * 2 : o.n; b[0].pts = Math.max(0, b[0].pts + v); if (o.d === gumboot) { b[1].big = 8; sfx.power(); pop.add(o.x, Y - 90, 'Mega esky!', '#fff'); items.splice(i, 1); continue } o.n > 0 ? b[1].got++ : b[1].bit++; pop.add(o.x, Y - 90, o.n > 0 ? '+' + v : 'Spider!', o.n > 0 ? '#ffcf33' : '#fff'); if (o.n < 0) { b[1].stun = 1; hit(b[0], '#e13f28', 250); sfx.bad() } else sfx.get(); items.splice(i, 1); continue } }
      if (o.y > 1140) items.splice(i, 1);
    }
  }, c => {
    c.fillStyle = dbl ? '#f28a1c' : '#8bd8ea'; c.fillRect(0, 0, 1920, 1080); at(c, 1500, 330, 1, clk * .1, k => { for (let i = 0; i < 12; i++) { k.rotate(Math.PI / 6); poly(k, [[-16, -140], [16, -140], [0, -190]], '#ffcf33') } circ(k, 0, 0, 120, '#ffcf33') }); for (const [x, y, v] of [[200, 260, 14], [900, 180, 22], [1500, 480, 10]]) { const q = (x + clk * v * 3) % 2200 - 140; c.fillStyle = '#ffffffcc'; for (const [a, b, r] of [[-60, 10, 44], [0, -10, 62], [62, 12, 42]]) circ(c, q + a, y + b, r, '#ffffffcc') } if (dbl) label(c, 'Double points', 960, 200, 84, '#fff');
    c.fillStyle = '#b9743a'; for (let i = 0; i < 24; i++) c.fillRect(i * 81, 640, 74, 300); c.fillStyle = '#8f5526'; c.fillRect(0, 700, 1920, 16); c.fillRect(0, 850, 1920, 16);
    c.fillStyle = '#3f9b46'; c.fillRect(0, 920, 1920, 160);
    for (const o of items) at(c, o.x, o.y, o.d === star ? 1.1 : .95, o.r, o.d);
    [...S].forEach(([p, s]) => { const x = 110 + s.x * 1700; at(c, x, Y, half / 66 * (s.big ? 1.6 : 1), s.stun ? Math.sin(clk * 40) * .08 : 0, k => esky(k, p.color)); label(c, p.name, x, 1052, 32) });
    chips(c, ps); pop.draw(c);
  });
  const e = [...S].map(([p, s]) => ({ p, ...s })), a = e.sort((x, y) => y.bit - x.bit)[0]; return a.bit > 1 ? [[a.p, `Bitten ${a.bit} times`]] : [];
}

async function bombs(ps) {
  const S = new Map(ps.map((p, i) => { const a = i / ps.length * Math.PI * 2; return [p, { x: 960 + Math.cos(a) * 640, y: 580 + Math.sin(a) * 330, a: a + Math.PI, wet: 0, safe: 1, ammo: 3, re: 0, vx: 0, vy: 0, pw: 0, pt: 0, soaked: 0 }] })); let dbl = false, drop = 6; const box = [];
  await card('Water fight', '', 'No running near the pool. I am kidding. Run.');
  ps.forEach(p => { p.in = {}; view(p, { v: 'stick' }) });
  const B = [{ x: 960, y: 580, r: 46 }, { x: 470, y: 400, r: 78 }, { x: 1450, y: 400, r: 78 }, { x: 470, y: 800, r: 78 }, { x: 1450, y: 800, r: 78 }], sh = [], spl = [], pop = pops(); let clk = 0;
  const L = 60, R = 1860, T = 150, D = 1030;
  await loop(90, (dt, t) => {
    clk = t; if (t > 68 && !dbl) { dbl = true; sfx.alarm(); bg('Double points! Soak everyone!') }
    if ((drop -= dt) < 0) { drop = 7; if (box.length < 3) box.push({ x: 200 + Math.random() * 1520, y: 220 + Math.random() * 740, k: ['hose', 'boots', 'giant'][Math.random() * 3 | 0] }) }
    for (const [p, s] of S) {
      s.wet = Math.max(0, s.wet - dt); if ((s.pt -= dt) < 0) s.pw = 0; for (let i = box.length; i--;) if (Math.hypot(box[i].x - s.x, box[i].y - s.y) < 78) { s.pw = box[i].k; s.pt = 8; sfx.power(); pop.add(s.x, s.y - 80, { hose: 'Hose!', boots: 'Speedy thongs!', giant: 'Giant bombs!' }[s.pw], '#ffcf33'); hit(p, '#ffcf33', 80); box.splice(i, 1) } s.safe = Math.max(0, s.safe - dt); if (s.ammo < 3 && (s.re += dt) > (s.pw === 'hose' ? .16 : .9)) { s.re = 0; s.ammo++ }
      const ix = s.wet || !p.on ? 0 : p.in.sx || 0, iy = s.wet || !p.on ? 0 : p.in.sy || 0; if (Math.hypot(ix, iy) > .2) s.a = Math.atan2(iy, ix);
      const e = Math.min(1, dt * 12); const sp = s.pw === 'boots' ? 700 : 430; s.vx += (ix * sp - s.vx) * e; s.vy += (iy * sp - s.vy) * e; s.x += s.vx * dt; s.y += s.vy * dt;
      for (const b of B) { const dx = s.x - b.x, dy = s.y - b.y, d = Math.hypot(dx, dy) || 1, m = b.r + 38; if (d < m) { s.x = b.x + dx / d * m; s.y = b.y + dy / d * m } }
      s.x = Math.max(L, Math.min(R, s.x)); s.y = Math.max(T, Math.min(D, s.y));
      if (p.in.b) { p.in.b = 0; if (s.ammo && !s.wet) { s.ammo--; let a = s.a, best = .38;      // gentle aim help
          for (const [q, o] of S) if (q !== p && !o.wet) { const g = Math.atan2(o.y - s.y, o.x - s.x), d = Math.abs(Math.atan2(Math.sin(g - s.a), Math.cos(g - s.a))); if (d < best && Math.hypot(o.x - s.x, o.y - s.y) < 800) { best = d; a = g } }
          sh.push({ p, x: s.x + Math.cos(a) * 45, y: s.y + Math.sin(a) * 45, vx: Math.cos(a) * 950, vy: Math.sin(a) * 950, l: .95, r: s.pw === 'giant' ? 2.3 : 1 }); sfx.throw() } }
    }
    for (let i = sh.length; i--;) {
      const o = sh[i]; o.x += o.vx * dt; o.y += o.vy * dt; o.l -= dt; let end = o.l < 0 || o.x < 20 || o.x > 1900 || o.y < 110 || o.y > 1070 || B.some(b => Math.hypot(o.x - b.x, o.y - b.y) < b.r);
      if (!end) for (const [q, s] of S) if (q !== o.p && Math.hypot(o.x - s.x, o.y - s.y) < 34 + 24 * o.r) { end = true; if (!s.safe) { o.p.pts += dbl ? 2 : 1; s.soaked++; s.wet = 1.1; s.safe = 2.4; pop.add(s.x, s.y - 80, 'Splat!', '#fff'); hit(q, '#1f8fd6', 300); hit(o.p, '#ffcf33', 60) } break }
      if (end) { spl.push({ x: o.x, y: o.y, t: 0, r: o.r }); sfx.splash(); sh.splice(i, 1) }
    }
    for (const s of spl) s.t += dt; while (spl[0]?.t > 6) spl.shift();
  }, c => {
    c.fillStyle = '#4aa851'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#43994a'; for (let i = 0; i < 10; i++) c.fillRect(i * 192, 110, 96, 970);
    c.fillStyle = '#b9743a'; c.fillRect(0, 0, 1920, 110);
    for (const b of box) at(c, b.x, b.y + Math.sin(clk * 4) * 6, 1, 0, k => { circ(k, 0, 0, 46, '#ffcf33'); circ(k, 0, 0, 39, '#07323b'); if (b.k === 'giant') at(k, 0, -2, .75, 0, balloon); if (b.k === 'boots') at(k, 0, 0, .7, 0, thongs); if (b.k === 'hose') { k.strokeStyle = '#7dbb42'; k.lineWidth = 7; for (const r of [9, 18, 27]) { k.beginPath(); k.arc(0, 0, r, 0, 7); k.stroke() } } });
    for (const s of spl) { c.globalAlpha = Math.max(0, .5 - s.t / 12); for (let i = 0; i < 7; i++) { const a = i * .9 + s.x, d = Math.min(1, s.t * 6) * 44 * s.r; circ(c, s.x + Math.cos(a) * d, s.y + Math.sin(a) * d, 15, '#2b7fae') } circ(c, s.x, s.y, 30 * s.r, '#2b7fae'); c.globalAlpha = 1 }
    for (const b of B.slice(1)) { circ(c, b.x, b.y, b.r + 6, '#fff'); circ(c, b.x, b.y, b.r - 6, '#2bb3cf'); at(c, b.x, b.y, .8, clk * .3 + b.x, k => { c.strokeStyle = '#fff'; c.lineWidth = 24; c.beginPath(); c.arc(0, 0, 32, 0, 7); c.stroke(); c.strokeStyle = '#e13f28'; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(0, 0, 32, i * 1.571, i * 1.571 + .78); c.stroke() } }) }
    for (const o of sh) at(c, o.x, o.y, .62 * o.r, Math.atan2(o.vy, o.vx) + 1.57, k => balloon(k, o.p.color === '#2f7d36' ? '#8fe0c8' : o.p.color));
    for (const [p, s] of [...S].sort((a, b) => a[1].y - b[1].y)) {
      el(c, s.x, s.y + 42, 40, 13, '#00000030'); if (s.safe && !s.wet && Math.sin(clk * 25) > 0) c.globalAlpha = .55;
      at(c, s.x + Math.cos(s.a) * 58, s.y + Math.sin(s.a) * 58, 1, s.a, k => poly(k, [[0, -13], [20, 0], [0, 13]], '#fff'));
      at(c, s.x, s.y, 1, s.wet ? Math.sin(clk * 30) * .25 : 0, k => face(k, p, { out: s.wet > 0 })); c.globalAlpha = 1;
      label(c, p.name, s.x, s.y + 88, 28); for (let i = 0; i < 3; i++) circ(c, s.x - 20 + i * 20, s.y + 106, 7, i < s.ammo ? '#8bd8ea' : '#07323b88');
    }
    at(c, 960, 580, 1, clk * .5, k => { for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2; line(k, [[0, 0], [Math.cos(a) * 190, Math.sin(a) * 190]], '#dfe9ea', 7) } for (const r of [80, 130, 182]) { const q = []; for (let i = 0; i < 5; i++) q.push([Math.cos(i * Math.PI / 2) * r, Math.sin(i * Math.PI / 2) * r]); line(k, q, '#ffffffcc', 3) } }); circ(c, 960, 580, 22, '#dfe9ea');
    if (dbl && Math.sin(clk * 6) > -.6) label(c, 'Double points', 960, 190, 70, '#ffcf33'); chips(c, ps); pop.draw(c);
  });
  const w = [...S].sort((a, b) => b[1].soaked - a[1].soaked)[0]; return w[1].soaked ? [[w[0], `Soaked ${w[1].soaked} times`]] : [];
}

async function pavGame(ps) {
  const N = opt.short ? 1 : 3, bust = new Map(ps.map(p => [p, 0]));
  for (let i = 0; i < N; i++) { await card(N > 1 ? `Pavlova ${i + 1} of ${N}` : 'One pavlova', ['', 'Nan has had a coffee', 'Nan is onto you. Double points'][i], ['Nan is asleep. The pavlova is not going to eat itself.', 'Nan has had a coffee. Good luck.', 'Last pavlova. Double points. Nan is onto you.'][i]); await sneak(ps, i, bust); if (i < N - 1) await standings(ps) }
  const b = [...bust].sort((a, b) => b[1] - a[1])[0]; return b[1] > 1 ? [[b[0], `Busted ${b[1]} times`]] : [];
}
async function sneak(ps, lv, bust) {
  const S = new Map(ps.map(p => [p, { d: 0, back: 0, done: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'hold' }) });
  let st = 0, left = 3, clk = 0, place = 0, sn = 0; const pop = pops(), X0 = 130, X1 = 1330, H = 900 / Math.max(4, ps.length), yy = i => 160 + H * (i + .5) + (ps.length < 4 ? (4 - ps.length) * H / 2 : 0);
  const prize = [1000, 700, 500];
  await loop(80, (dt, t) => {
    clk = t;
    if ((left -= dt) < 0) { st = st === 1 && Math.random() < .12 + lv * .12 ? 0 : (st + 1) % 3; left = st === 0 ? 1.3 + Math.random() * (3.2 - lv * .6) : st === 1 ? .6 - lv * .08 + Math.random() * .6 : 1.3 + Math.random() * 1.4; if (st === 2) sfx.alarm(); if (st === 2) S.forEach(s => { s.grace = .3 }) }
    if (st === 0 && (sn -= dt) < 0) { sn = 1.7; sfx.snore() }
    let i = -1; for (const [p, s] of S) {
      i++; if (s.done) continue; const go = p.on && p.in.h === 1;
      if (s.back > 0) { s.back -= dt; s.d = Math.max(0, s.d - dt * .9); continue }
      if (st === 2) { s.grace -= dt; if (go && s.grace < 0 && s.d > 0) { s.back = 1.2; bust.set(p, bust.get(p) + 1); hit(p, '#e13f28', 400); sfx.bad(); pop.add(X0 + s.d * (X1 - X0), yy(i) - 30, 'Busted!', '#fff') } continue }
      if (go) s.d += dt * .078;
      if (s.d >= 1) { s.d = 1; s.done = ++place; p.pts += (prize[place - 1] || 300) * (lv === 2 ? 2 : 1); sfx.win(); pop.add(X1, yy(i) - 40, ['1st', '2nd', '3rd'][place - 1] || 'Safe', '#ffcf33'); view(p, { v: 'wait', title: 'You got the pav!', msg: 'Act natural.' }) }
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
  for (const [p, s] of S) if (!s.done) p.pts += Math.round(s.d * 25) * 10;
}

// ---------- Backyard Cricket: everyone faces the same ball ----------
async function cricket(ps) {
  const O = opt.short ? 8 : 14, S = new Map(ps.map(p => [p, { sw: -9, ball: -1, res: null, out: 0, six: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'tap', label: 'Swing!', msg: 'Tap as the ball reaches your bat. Leave the bouncers.' }) });
  await card('Baz to bowl', '', 'Tap to swing when the ball reaches the bat. If it bounces up over your head, leave it alone.'); ps.forEach(p => { p.in = {} });
  const BX = 1480, AX = 300, H = 900 / Math.max(4, ps.length), y = i => 165 + H * (i + .5) + (ps.length < 4 ? (4 - ps.length) * H / 2 : 0), pop = pops(); let n = -1, t0 = 0, B = null, clk = 0, gap = 2.2;
  const next = t => { n++; const k = n < 2 ? 'ok' : shuffle(['ok', 'ok', 'fast', 'slow', 'late', 'bounce', 'fast'])[0], T = { ok: 1.45, fast: .92, slow: 2.3, late: 1.7, bounce: 1.35 }[k]; B = { k, T: T - Math.min(.2, n * .012), at: t + .9 }; S.forEach(s => { s.res = null; s.fly = 0 }); if (n === O - 3) { sfx.alarm(); bg('Last three balls. Double runs!') } };
  const prog = t => { const u = (t - B.at) / B.T; return B.k === 'late' ? (u < 0 ? 0 : u < .6 ? u * .7 : .42 + (u - .6) * 1.45) : Math.max(0, u) };
  await loop(600, (dt, t) => {
    clk = t; if (!B || t > B.at + B.T + gap) { if (n + 1 >= O) return true; next(t); beep(240, .1, 'square', .05) } const x = n >= O - 3 ? 2 : 1, land = B.at + B.T;
    let i = -1; for (const [p, s] of S) {
      i++; if (s.fly) s.fly += dt; const out = m => { s.res = { r: 0, m }; s.out++; p.pts = Math.max(0, p.pts - 2); hit(p, '#e13f28', 300); pop.add(BX, y(i) - 24, m, '#fff'); sfx.bad() };
      if (p.in.b) { const e = t - (p.in.lag || 0) - .03 - land; p.in.b = 0; if (!s.res && t > B.at + .15) { s.sw = t; const a = Math.abs(e);
        if (B.k === 'bounce') out('Caught!'); else if (a < .32) { const r = a < .065 ? 6 : a < .125 ? 4 : a < .2 ? 2 : 1; s.res = { r }; s.fly = .01; s.dir = e; p.pts += r * x; if (r === 6) s.six++; pop.add(BX - 60, y(i) - 24, r === 6 ? 'Six!' : r === 4 ? 'Four!' : '+' + r, r > 3 ? '#ffcf33' : '#fff'); r > 3 ? sfx.good() : sfx.get(); hit(p, '#ffcf33', 50) } else out('Missed!') } }
      if (!s.res && t > land + .36) { if (B.k === 'bounce') { s.res = { r: 1 }; p.pts += x; pop.add(BX, y(i) - 24, 'Good leave', '#8bd8ea'); sfx.get() } else out('Bowled!') }
    }
  }, c => {
    c.fillStyle = '#4aa851'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#b9743a'; c.fillRect(0, 0, 1920, 112); if (!B) return; const u = prog(clk);
    [...S].forEach(([p, s], i) => {
      const Y = y(i), k = Math.min(1, H / 150); rr(c, 160, Y - H * .36, 1530, H * .72, 10, '#d9b878'); c.fillStyle = '#ffffffaa'; c.fillRect(BX - 40, Y - H * .36, 5, H * .72); at(c, 1610, Y, k * .8, s.res && /Bowled|Missed/.test(s.res.m) ? .5 : 0, stumps);
      const sw = Math.max(0, 1 - (clk - s.sw) * 4); at(c, BX + 58, Y, k * .9, 0, q => face(q, p, { out: s.res?.m })); at(c, BX + 6, Y + 8, k * .85, -.5 + sw * 1.9, q => bat(q));
      if (clk > B.at && u < 1.25 && !s.fly && !(s.res?.m && u > 1)) { const hgt = B.k === 'bounce' ? (u > .55 ? (u - .55) * H * 1.25 : Math.abs(Math.sin(u * 5.7)) * H * .12) : Math.abs(Math.cos(u * Math.PI * 1.1)) * H * .24; el(c, AX + (BX - AX) * u, Y + 26 * k, 13, 5, '#00000040'); circ(c, AX + (BX - AX) * u, Y + 14 * k - hgt, 15 * Math.max(.7, k), '#a92a18') }
      if (s.fly && s.fly < 1.3) { const f = s.fly, r = s.res.r; circ(c, BX - f * (300 + r * 190), Y - Math.sin(Math.min(1, f / 1.2) * Math.PI) * r * 34, 15 * k + f * 5, '#a92a18') }
      label(c, p.name, 1802, Y + 10, Math.min(32, 380 / Math.max(6, p.name.length)));
    });
    const wind = Math.max(0, 1 - Math.max(0, B.at - clk) / .9); at(c, 200 + wind * 60, 600, 2.1, 0, q => baz(q, clk * (wind < 1 ? 3 : 1), clk > B.at && clk < B.at + .3)); chips(c, ps); if (n >= O - 3) label(c, 'Double runs', 1740, 84, 44, '#ffcf33'); else label(c, `Ball ${n + 1} of ${O}`, 1740, 82, 40); pop.draw(c);
  }, false);
  const a = [...S], s = a.reduce((m, e) => e[1].six > m[1].six ? e : m), o = a.reduce((m, e) => e[1].out > m[1].out ? e : m); return [...(s[1].six ? [[s[0], `${s[1].six} six${s[1].six > 1 ? 'es' : ''}`]] : []), ...(o[1].out > 1 ? [[o[0], `Out ${o[1].out} times`]] : [])];
}

// ---------- Thong Flick: pull back, aim, let go ----------
async function flick(ps) {
  ps.forEach(p => { p.in = {}; view(p, { v: 'flick' }) }); await card('Thongs off', '', 'Pull back on your phone to aim, then let go. Hit the birds. Do not hit the gnomes, they have families.'); ps.forEach(p => { p.in = {} });
  const S = new Map(ps.map((p, i) => [p, { x: 160 + (i + .5) * 1600 / ps.length, re: 0, hits: 0, gn: 0 }])), sh = [], tg = [], pop = pops(); let clk = 0, sp = 0, dbl = false;
  const K = { can: [can, 1, 42, 660, 90], gull: [gull, 3, 46, 250, 300], gnome: [gnome, -2, 46, 640, 110], star: [starArt, 5, 48, 400, 420], thief: [c => gull(c, clk * 1.6), 2, 46, 450, 210] };
  const v0 = (p, m = 1) => [(p.in.ax || 0) * -1100 * m, -Math.abs(Math.max(0, p.in.ay || 0)) * 1750 * m];
  await loop(80, (dt, t) => {
    clk = t; if (t > 60 && !dbl) { dbl = true; sfx.alarm(); bg('Double points! Throw everything!') }
    if ((sp -= dt) < 0 && tg.length < 16) { sp = Math.max(.35, 1 - ps.length * .06); const r = Math.random(), k = r < .4 ? 'can' : r < .6 ? 'thief' : r < .78 ? 'gull' : r < .94 ? 'gnome' : 'star', d = Math.random() < .5 ? 1 : -1; tg.push({ k, d, x: d > 0 ? -70 : 1990, y: K[k][3] + (/can|gnome/.test(k) ? 0 : Math.random() * 130 - 65), v: K[k][4] * (.8 + Math.random() * .5) * (dbl ? 1.25 : 1) }) }
    for (const [p, s] of S) { s.re = Math.max(0, s.re - dt); if (p.in.b) { p.in.b = 0; if (!s.re && (p.in.ay || 0) > .12) { const [vx, vy] = v0(p); sh.push({ p, x: s.x, y: 930, vx, vy, r: 0 }); s.re = .45; sfx.throw() } p.in.ax = p.in.ay = 0 } }
    for (const o of tg) o.x += o.v * o.d * dt; for (let i = tg.length; i--;) if (tg[i].x < -90 || tg[i].x > 2010) tg.splice(i, 1);
    for (let i = sh.length; i--;) { const o = sh[i]; o.vy += 1300 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.r += dt * 13; let gone = o.y > 1120 || o.x < -80 || o.x > 2000;
      for (let j = tg.length; j-- && !gone;) { const g = tg[j], k = K[g.k]; if (Math.hypot(g.x - o.x, g.y - o.y) < k[2] + 26) { const v = k[1] * (dbl ? 2 : 1); o.p.pts = Math.max(0, o.p.pts + v); const s = S.get(o.p); v > 0 ? s.hits++ : s.gn++; pop.add(g.x, g.y - 30, v > 0 ? '+' + v : 'Poor gnome', v > 0 ? '#ffcf33' : '#fff'); v > 0 ? sfx.get() : sfx.bad(); hit(o.p, v > 0 ? '#ffcf33' : '#e13f28', v > 0 ? 50 : 250); tg.splice(j, 1); gone = true } }
      if (gone) sh.splice(i, 1) }
  }, c => {
    c.fillStyle = dbl ? '#f28a1c' : '#8bd8ea'; c.fillRect(0, 0, 1920, 1080); circ(c, 300, 250, 100, '#ffcf33'); c.fillStyle = '#b9743a'; for (let i = 0; i < 24; i++) c.fillRect(i * 81, 700, 74, 180); c.fillStyle = '#8f5526'; c.fillRect(0, 694, 1920, 16); c.fillStyle = '#3f9b46'; c.fillRect(0, 860, 1920, 220);
    for (const o of tg) { c.save(); c.translate(o.x, o.y); if (/gull|thief/.test(o.k) && o.d < 0) c.scale(-1, 1); c.scale(1.15, 1.15); o.k === 'gull' ? gull(c, clk * 1.3) : K[o.k][0](c); c.restore() }
    for (const o of sh) at(c, o.x, o.y, .8, o.r, k => thong(k, o.p.color));
    for (const [p, s] of S) { if ((p.in.ay || 0) > .05) { let [vx, vy] = v0(p), x = s.x, y = 930; for (let i = 0; i < 9; i++) { x += vx * .055; y += vy * .055; vy += 1300 * .055; circ(c, x, y, 9 - i * .6, '#ffffffdd') } } at(c, s.x, 965, .95, 0, k => face(k, p)); if (!s.re) at(c, s.x + 50, 955, .5, .4, k => thong(k, p.color)); label(c, p.name, s.x, 1052, 30) }
    if (dbl) label(c, 'Double points', 960, 190, 80); chips(c, ps); pop.draw(c);
  });
  const a = [...S], s = a.reduce((m, e) => e[1].hits > m[1].hits ? e : m), g = a.reduce((m, e) => e[1].gn > m[1].gn ? e : m); return [...(s[1].hits ? [[s[0], `${s[1].hits} hits`]] : []), ...(g[1].gn > 1 ? [[g[0], 'Enemy of gnomes']] : [])];
}

export const GAMES = [
  { id: 'snags', name: 'Burnt Snags', min: 3, c: '#a63312', k: '#fff', sky: 'ember', songs: 'party', run: snags, tag: 'Funniest answer wins', how: 'Two people answer the same silly line. Everyone else votes for the funnier one.' },
  { id: 'tele', name: 'Bush Telegraph', min: 3, c: '#3f9b46', k: '#fff', sky: 'green', songs: 'calm', run: tele, tag: 'Whispers, with drawing', how: 'Write a silly sentence. The next person draws it, the next describes the drawing, and it all falls apart.' },
  { id: 'shed', name: 'Shed Tank', min: 3, c: '#f28a1c', k: '#07323b', sky: 'ember', songs: 'party', run: shed, tag: 'Invent it and sell it', how: 'Invent something to fix a silly problem. Draw it, pitch it out loud, and win the most money.' },
  { id: 'trivia', name: 'Aussie Kicks', min: 1, c: '#1f6fc9', k: '#fff', sky: 'blue', songs: 'calm', run: trivia, tag: 'Trivia with dirty tricks', how: 'Australian and taekwondo trivia, dirty tricks, and a race to black belt.' },
  { id: 'fib', name: 'Fair Dinkum Fibs', min: 2, c: '#ffcf33', k: '#07323b', sky: 'plum', songs: 'calm', run: fib, tag: 'Lie about strange facts', how: 'Finish a strange but true fact with a lie. Then spot the real answer. Score when people fall for yours.' },
  { id: 'prawn', name: 'Odd Prawn Out', min: 3, c: '#8bd8ea', k: '#07323b', sky: 'blue', songs: 'sneaky', run: prawnGame, tag: 'Catch the faker', how: 'Everyone gets a secret instruction except one faker. Do it, look around, and work out who had no idea.' },
  { id: 'sketch', name: 'Fridge Art', min: 3, c: '#e13f28', k: '#fff', sky: 'dusk', songs: 'calm', run: sketch, tag: 'Bad drawings, fake titles', how: 'Draw something silly on your phone. Everyone makes up a fake title for it, then guesses the real one.' },
  { id: 'likely', name: 'Who, Me?', min: 3, c: '#f58ab4', k: '#07323b', sky: 'rose', songs: 'party', run: likely, tag: 'Votes and the hot seat', how: 'Vote on who is most likely to do it, then prove you know the person in the hot seat.' },
  { id: 'minds', name: 'Great Minds', min: 2, c: '#ffffff', k: '#07323b', sky: 'green', songs: 'calm', run: minds, tag: 'Match without talking', how: 'Type the answer you think everyone else will type. You only score if you match someone.' },
  { id: 'hot', name: 'Hot Snag', min: 3, c: '#e13f28', k: '#fff', sky: 'ember', songs: 'sneaky', run: hot, tag: 'Pass it before it blows', how: 'If you have the snag, type an answer to pass it on. No repeats. Everyone else can call rubbish on a bad answer.' },
  { id: 'close', name: 'Close Enough', min: 2, c: '#ffcf33', k: '#07323b', sky: 'blue', songs: 'calm', run: closest, tag: 'Nearest number wins', how: 'Guess the number. You do not have to be right, just closer than everyone else.' },
  { id: 'cricket', name: 'Backyard Cricket', min: 1, c: '#b9d532', k: '#07323b', sky: 'green', songs: 'party', run: cricket, tag: 'Baz bowls, you bat', how: 'Tap to swing as the ball reaches your bat. Better timing scores more runs. Leave the bouncers alone.' },
  { id: 'flick', name: 'Thong Flick', min: 1, c: '#8bd8ea', k: '#07323b', sky: 'blue', songs: 'party', run: flick, tag: 'Fling thongs at seagulls', how: 'Pull back on your phone to aim, then let go. Birds and cans score. Gnomes cost you 2.' },
  { id: 'bombs', name: 'Water Bombs', min: 2, c: '#2f7d36', k: '#fff', sky: 'green', songs: 'party', run: bombs, tag: 'Backyard battle', how: 'Left thumb runs, right thumb throws. Soak people for points and grab the power-ups.' },
  { id: 'esky', name: 'Esky Catch', min: 1, c: '#f28a1c', k: '#07323b', sky: 'ember', songs: 'party', run: eskyGame, tag: 'Catch lunch', how: 'Slide your esky to catch lunch. Prawns are worth 2, stars are worth 5. Redbacks cost you 3.' },
  { id: 'pav', name: 'Sneak the Pav', min: 1, c: '#6b3fa0', k: '#fff', sky: 'plum', songs: 'sneaky', run: pavGame, tag: "Don't wake Nan", how: 'Hold to sneak, let go when Nan stirs. If she sees you move, you slide back.' },
];
