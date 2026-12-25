import { TRIVIA, FIBS, MINDS, LIKELY, SKETCH, SNAGS, SNAG_FINAL, PRAWN, RATHER, HOT, NUMS, PROBLEMS, FENCE, STORY, CHAMPS, SLIDES, CATS } from './content.js?v=7';
import { ask, sleep, say, bg, show, card, tell, tag, mug, esc, shuffle, standings, rank, loop, sfx, music, quip, opt, party, hit, view, setLikes } from './tv.js?v=7';
import { hush, baz, beep } from './baz.js?v=7';
import { at, circ, el, rr, line, poly, present, prawn, mango, star, spider, esky, balloon, pav, face, nan, paint, okArt, thongs, thong, can, gull, gnome, bat, stumps, snag, star as starArt, shirt, TEES, croc, fighter } from './art.js?v=7';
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
  const N = opt.short ? Math.min(ps.length, 4) : ps.length, ord = shuffle(ps), pr = deal('snags', SNAGS, ps.length).map(q => q.replaceAll('{n}', shuffle(ps)[0].name)), given = pr.map(() => []); ps.forEach(p => { p.sweeps = 0 });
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
    const v = [0, 1].map(j => [...a].filter(x => +x[1] === j).map(x => x[0])); if (v[0].length === v[1].length && !two.every(t => t.no)) { const j = two[0].no ? 1 : two[1].no ? 0 : Math.random() * 2 | 0; draw(1, v); await say(`It's a tie, so I get a vote. I like: ${two[j].s}.`); v[j].push(BAZ) } const tot = v[0].length + v[1].length; draw(1, v); sfx.drum(1); await sleep(1300);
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

// ---------- head to head, with pictures ----------
const BAZ = { pid: 'baz', name: 'Baz', color: '#0b1626', ink: '#fff', hat: 0 };
/** two: [{by:[players], html, paint(canvas)}]. Everyone not in `out` votes. Returns [votesA, votesB]. */
async function versus(ps, title, two, { out = [], read, prompt = title } = {}) {
  const names = two.map(t => t.label), voters = ps.filter(p => !out.includes(p)), who = voters.length ? voters : ps;
  const draw = (st, v) => { show(`<h2 class="vs">${esc(title)}</h2><div class="duel pics ${st ? 'still' : ''}">${two.map((t, j) => { const w = v?.[j] || []; return `<div class="${st > 1 ? (w.length > v[1 - j].length ? 'w' : w.length < v[1 - j].length ? 'l' : '') : ''}"><canvas class="art" width="600" height="600"></canvas><span>${esc(t.label)}</span>${st > 1 ? `<em>${Math.round(100 * w.length / Math.max(1, v[0].length + v[1].length))}%</em>` : ''}${st ? `<span class="who">${w.map(tag).join('')}</span>` : ''}${st > 1 ? `<span class="who by">${t.by.map(tag).join('')}</span>` : ''}</div>` }).join('')}</div>`); document.querySelectorAll('.pics .art').forEach((c, j) => two[j].paint(c)) };
  draw(0); sfx.whoosh(); if (read) bg(read); ps.filter(p => !who.includes(p)).forEach(p => view(p, { v: 'wait', title: 'Look innocent', msg: 'They are voting on yours.' }));
  const a = await ask(who, () => ({ v: 'choice', prompt, opts: names.map((n, j) => ({ id: j, label: n, c: j ? '#ffcf33' : '#fffdf7' })) }), 24, { done: 'Voted', tune: 'tense', nag: false }); hush();
  const v = [0, 1].map(j => [...a].filter(x => +x[1] === j).map(x => x[0])); draw(1, v); sfx.drum(1); await sleep(1300);
  if (v[0].length === v[1].length) { const j = Math.random() * 2 | 0; await say(`It's a tie, so I get a vote. I pick ${two[j].label}.`); v[j].push(BAZ) } draw(2, v); return v;
}

// ---------- Op Shop Shirts ----------
async function shirts(ps) {
  const n = ps.length, D = opt.short ? 1 : 2, W = 2, arts = [], words = []; ps.forEach(p => { p.wins = 0 });
  await card('Welcome to the op shop', '', 'Draw some pictures. Write some slogans. Then make a shirt out of whatever everybody else left in the bin.');
  for (let i = 0; i < D; i++) { show(`<div class="mid"><h1>${i ? 'One more drawing' : 'Draw something for a shirt'}</h1><p>Anything at all. Somebody else is going to use it.</p></div>`); const idea = deal('sketch', SKETCH, n); const g = await ask(ps, p => ({ v: 'draw', label: 'Draw anything. Stuck? Try:', prompt: idea[ps.indexOf(p)] }), 75, { done: 'In the bin' }); for (const [p, a] of g) { const o = okArt(a); if (o.length) arts.push({ p, a: o }) } }
  for (let i = 0; i < W; i++) { show(`<div class="mid"><h1>${i ? 'Another slogan' : 'Now write a slogan'}</h1><p>Short, silly, and nothing to do with your drawings.</p></div>`); const g = await ask(ps, () => ({ v: 'text', prompt: 'Write a shirt slogan', max: 42, ph: ['I peaked at breakfast', 'Ask me about my prawns', 'World champion of naps', 'Not without a permit'][Math.random() * 4 | 0] }), 45, { done: 'Printed', check: (_, s) => String(s).trim() ? '' : 'Type something.' }); for (const [p, s] of g) words.push({ p, s: text(s, 42) }) }
  if (!arts.length || !words.length) { await say('No drawings and no slogans. This shop is closed.'); return }
  const used = new Set(), deck = (l, p, k) => { const o = shuffle(l.filter(x => x.p !== p)), r = [...o, ...shuffle(l)].sort((a, b) => used.has(a) - used.has(b)); const t = [...new Set(r)].slice(0, k); t.forEach(x => used.add(x)); return t };
  const hand = new Map(ps.map(p => [p, { a: deck(arts, p, 3), s: deck(words, p, 4) }]));
  show(`<div class="mid"><h1>Make your shirt</h1><p>Mix the worst drawing with the best words.</p></div>`);
  const m = await ask(ps, p => ({ v: 'shirt', a: hand.get(p).a.map(x => x.a), s: hand.get(p).s.map(x => x.s) }), 75, { done: 'On the rack', msg: 'Waiting for the other designers.' });
  const make = (hand, m) => shuffle(ps).map(p => { const h = hand.get(p), x = m.get(p) || {}, a = h.a[x.a] || h.a[0], s = h.s[x.s] || h.s[0]; return { p, a, s, t: TEES[x.t] ? x.t : 0 } }); let rack = make(hand, m);
  if (ps.length < 6 && !opt.short) { const h2 = new Map(ps.map(p => [p, { a: deck(arts, p, 3), s: deck(words, p, 4) }])); show(`<div class="mid"><h1>Make one more</h1><p>Fresh pictures, fresh slogans.</p></div>`); const m2 = await ask(ps, p => ({ v: 'shirt', a: h2.get(p).a.map(x => x.a), s: h2.get(p).s.map(x => x.s) }), 60, { done: 'On the rack', msg: 'Waiting for the other designers.' }); rack = [...rack, ...make(h2, m2)] }
  await card('The catwalk', 'Winner stays on', 'Time for the catwalk. Winner stays on. Loser goes back in the bin.');
  const T = x => ({ by: [x.p], label: x.s.s, paint: c => shirt(c, x.a.a, x.s.s, x.t) }); let champ = rack[0];
  for (let i = 1; i < rack.length; i++) {
    const c = rack[i], v = await versus(ps, i === rack.length - 1 ? 'Final. Which would you wear?' : 'Which would you wear?', [T(champ), T(c)], { out: ps.length > 6 ? [champ.p, c.p] : [], read: `${champ.s.s}. ... or ... ${c.s.s}` });
    const won = v[1].length > v[0].length || v[1].length === v[0].length && Math.random() < .5 ? c : champ; won.p.pts += 600; won.p.wins++; for (const q of [won.a.p, won.s.p]) if (q !== won.p) q.pts += 250; sfx.good();
    await say([`${won.p.name}'s shirt wins.`, 'I would wear that. I have no arms.', 'Fashion is dead and you killed it.', 'That is going straight on the front rack.'][i % 4]); champ = won;
  }
  champ.p.pts += 1500; sfx.win(); party(); show(`<div class="gallery"><canvas class="tee" width="900" height="900"></canvas><div><h2>Shirt of the year</h2><p style="font-size:2rem;margin-top:1.6rem;line-height:2">Designed by ${tag(champ.p)}<br>Drawn by ${tag(champ.a.p)}<br>Words by ${tag(champ.s.p)}</p></div></div>`); shirt(document.querySelector('.tee'), champ.a.a, champ.s.s, champ.t); await say('Shirt of the year. Two dollars. No refunds.'); await sleep(2500);
  return [[champ.p, 'Shirt of the year'], [champ.a.p, 'Best artist']];
}

// ---------- Yard Champs ----------
async function champs(ps) {
  const n = ps.length, tt = deal('champs', CHAMPS, n), ord = shuffle(ps), B = ord.map((p, i) => ({ t: tt[i], a: p, b: ord[(i + 1) % n] }));
  await card('Pick your fighter', '', 'You get a title. Draw its champion. Then someone who has no idea what the title is will draw a challenger.');
  show(`<div class="mid"><h1>Draw your champion</h1><p>Your title is on your phone. Keep it secret.</p></div>`); const d1 = await ask(ps, p => ({ v: 'draw', label: 'Draw the', prompt: B.find(x => x.a === p).t }), 90, { done: 'Ready to rumble' });
  show(`<div class="mid"><h1>Name your champion</h1></div>`); const n1 = await ask(ps, p => ({ v: 'text', pic: okArt(d1.get(p)), prompt: `Name your ${B.find(x => x.a === p).t}`, max: 26, ph: 'Big Kev' }), 40, { done: 'Named', check: (_, s) => String(s).trim() ? '' : 'It needs a name.' });
  B.forEach(x => { x.da = okArt(d1.get(x.a)); x.na = text(n1.get(x.a) || 'The Champ', 26) });
  show(`<div class="mid"><h1>Now draw a challenger</h1><p>You can see the champion. You cannot see the title.</p></div>`); const d2 = await ask(ps, p => { const x = B.find(y => y.b === p); return { v: 'draw', label: 'Draw someone to beat', prompt: x.na, pic: x.da } }, 90, { done: 'Ready to rumble' });
  show(`<div class="mid"><h1>Name your challenger</h1></div>`); const n2 = await ask(ps, p => ({ v: 'text', pic: okArt(d2.get(p)), prompt: `Name the one who will beat ${B.find(x => x.b === p).na}`, max: 26, ph: 'Bigger Kev' }), 40, { done: 'Named', check: (_, s) => String(s).trim() ? '' : 'It needs a name.' });
  B.forEach(x => { x.db = okArt(d2.get(x.b)); x.nb = text(n2.get(x.b) || 'The Other One', 26) }); ps.forEach(p => { p.wins = 0 });
  for (const [i, x] of shuffle(B).entries()) {
    await card(`Who is the`, esc(x.t) + '?', `Who is the ${x.t}?`); const v = await versus(ps, x.t, [{ by: [x.a], label: x.na, paint: c => paint(c, x.da) }, { by: [x.b], label: x.nb, paint: c => paint(c, x.db) }], { out: [x.a, x.b], read: `In this corner, ${x.na}. ... And over here, ${x.nb}.` });
    const tot = v[0].length + v[1].length; [x.a, x.b].forEach((p, j) => { p.pts += tot ? Math.round(1000 * v[j].length / tot) : 0; if (v[j].length > v[1 - j].length) p.wins++ }); const w = v[0].length === v[1].length ? null : v[0].length > v[1].length ? x.na : x.nb; w ? sfx.win() : sfx.good();
    await say(w ? [`${w} takes the belt!`, `${w} wins, and it wasn't pretty.`, `Your champion: ${w}. Heaven help us.`][i % 3] : 'A draw. They have to share the belt.'); if (i === Math.ceil(n / 2) - 1 && n > 3) await standings(ps);
  }
  const w = rank(ps, p => p.wins)[0]; return w.n ? [[w.p, 'Belt collector']] : [];
}

// ---------- Fence Sitters ----------
async function fence(ps) {
  const R = opt.short || ps.length > 6 ? 1 : 2; ps.forEach(p => { p.best = 0 }); await card('Split the family', '', 'You get half a deal. Write the catch. The perfect catch makes half the room say yes and half say no.');
  for (let r = 0; r < R; r++) {
    const qs = deal('fence', FENCE, ps.length); show(`<div class="mid"><h1>Write the catch</h1><p>Too easy and everyone says yes. Too nasty and everyone says no.</p></div>`);
    const got = await ask(ps, p => ({ v: 'text', prompt: qs[ps.indexOf(p)].replace('___', '...'), max: 70, ph: 'every bird on earth hates you' }), 75, { done: 'Deal written', check: (_, s) => String(s).trim() ? '' : 'Write the catch.' });
    for (const p of shuffle([...got.keys()])) {
      const full = qs[ps.indexOf(p)].replace('___', text(got.get(p), 70).replace(/[.!?]+$/, '')) + '.', vs = ps.filter(x => x !== p); show(`<p class="sub">Would you take the deal?</p><h2 class="q">${esc(full)}</h2>`); view(p, { v: 'wait', title: 'Hope they argue', msg: 'You want half yes, half no.' }); bg(full);
      const a = await ask(vs, () => ({ v: 'choice', prompt: full, opts: [{ id: 1, label: 'Yes, deal', c: '#3f9b46', k: '#fff' }, { id: 0, label: 'No way', c: '#e13f28', k: '#fff' }] }), 28, { done: 'Decided', tune: 'tense', nag: false }); hush();
      const y = [...a].filter(x => +x[1]).map(x => x[0]), no = [...a].filter(x => !+x[1]).map(x => x[0]), t = y.length + no.length, best = t % 2 ? 1 / t : 0, off = t ? Math.abs(y.length - no.length) / t : 1, pts = t < 2 ? 300 : off <= best ? 1000 : Math.round(1000 * (1 - off) / 50) * 50;
      sfx.drum(1.1); await sleep(1300); p.pts += pts; p.best = Math.max(p.best, pts); show(`<h2 class="vs">${esc(full)}</h2><div class="split"><div style="--w:${t ? 20 + 60 * y.length / t : 50}%"><b>Yes ${y.length}</b><span class="who">${y.map(tag).join('')}</span></div><div><b>No ${no.length}</b><span class="who">${no.map(tag).join('')}</span></div></div><p class="sub" style="margin-top:1.4rem">${tag(p)} ${pts >= 1000 ? 'split the room! +1000' : `+${pts}`}</p>`);
      pts >= 1000 ? (sfx.win(), party(60)) : sfx.good(); await say(pts >= 1000 ? 'Perfect split. Nobody is talking to each other.' : off >= 1 ? (y.length ? 'Everyone took it. You are far too kind.' : 'Nobody wants that. What is wrong with you?') : 'Not bad. A little wobble in the fence.');
    }
    if (r < R - 1) await standings(ps);
  }
  const b = rank(ps, p => p.best)[0]; return b.n >= 1000 ? [[b.p, 'Home wrecker']] : [];
}

// ---------- True Story ----------
async function story(ps) {
  const qs = deal('story', STORY, ps.length), of = p => qs[ps.indexOf(p)]; ps.forEach(p => { p.fooled = p.dupe = 0 });
  await card('Tell the truth, once', '', 'First, answer a question about yourself. Honestly. Then everyone else makes up lies about you.');
  show(`<div class="mid"><h1>The truth, please</h1><p>Answer honestly. Short answers are harder to guess.</p></div>`);
  const tr = await ask(ps, p => ({ v: 'text', prompt: of(p), max: 48, ph: 'Be honest' }), 75, { done: 'Sworn in', check: (_, s) => norm(s) ? '' : 'Type an answer.' }), subj = shuffle([...tr.keys()]).slice(0, opt.short ? 4 : 99);
  for (const [i, p] of subj.entries()) {
    const truth = text(tr.get(p), 48).replace(/\.$/, ''), rest = ps.filter(x => x !== p), about = `We asked ${p.name}: ${of(p)}`;
    show(`<div class="mid">${mug(p, 'big')}<h1>${esc(p.name)}</h1><p>${esc(of(p))}</p><p class="sub">Everyone else, make up ${esc(p.name)}'s answer</p></div>`); bg(about); view(p, { v: 'wait', title: 'Poker face', msg: 'They are making up lies about you.' });
    const got = await ask(rest, () => ({ v: 'text', prompt: about, max: 48, ph: `A lie about ${p.name}` }), 55, { done: 'Slander', check: (_, s) => !norm(s) ? 'Type an answer.' : near(norm(s), norm(truth)) ? 'Scarily close to the truth! Try another.' : '' });
    const T = { text: truth, by: [] }, opts = [T, ...merge(got, s => text(s, 48).replace(/\.$/, ''))]; if (opts.length < 2) continue;
    await bluff(ps, opts, T, g => `<h2 class="vs">${mug(p)} ${esc(p.name)}: ${esc(of(p))}</h2><div class="grid ${opts.length > 8 ? 'many' : ''}">${g}</div>`, `What did ${p.name} really say?`, { skip: p, artist: p }); if (i % 3 === 2 && i < subj.length - 1) await standings(ps);
  }
  return liars(ps);
}

// ---------- Slide Night ----------
async function slides(ps) {
  const n = ps.length, S = 3, pool = []; ps.forEach(p => { p.ha = 0 });
  await card('Dim the lights', '', "It's slide night. You will all make some holiday photos. Then you'll have to explain somebody else's holiday like you were there.");
  for (let i = 0; i < 2; i++) { const id = deal('slides', SLIDES, Math.min(n, SLIDES.length)); show(`<div class="mid"><h1>${i ? 'One more photo' : 'Draw a holiday photo'}</h1><p>Someone else will have to explain it.</p></div>`); const g = await ask(ps, p => ({ v: 'draw', label: 'Holiday photo:', prompt: id[ps.indexOf(p) % id.length] }), 70, { done: 'Developed' }); for (const [p, a] of g) { const o = okArt(a); if (o.length) pool.push({ p, a: o, u: 0 }) } }
  show(`<div class="mid"><h1>Name a terrible holiday</h1><p>Someone else has to pretend they went on it.</p></div>`); const tt = await ask(ps, () => ({ v: 'text', prompt: 'Name a holiday nobody should go on', max: 46, ph: 'Two weeks in a haunted servo' }), 50, { done: 'Booked', check: (_, s) => String(s).trim() ? '' : 'Name it.' }), tl = shuffle([...tt]);
  const speakers = shuffle(ps.filter(p => p.on)).slice(0, opt.short ? 3 : 8); if (!pool.length) return;
  for (const [i, p] of speakers.entries()) {
    const t = tl.find(x => x && x[0] !== p) || tl.find(Boolean) || [p, 'My trip to nowhere']; if (tl.includes(t)) tl[tl.indexOf(t)] = null; const title = text(t[1], 46);
    const mine = shuffle(pool).sort((a, b) => a.u - b.u || (a.p === p) - (b.p === p)).slice(0, S); mine.forEach(x => x.u++); let ha = 0; const lim = new Map();
    await card(esc(title), `Presented by ${esc(p.name)}`, `Please welcome ${p.name}, here to tell us about: ${title}. Stand up. Tell it like you were there.`);
    const hear = ps.filter(x => x !== p), react = (q, k) => { if (q === p || Date.now() - (lim.get(q) || 0) < 700) return; lim.set(q, Date.now()); const v = [40, 25, -10][+k]; if (v === undefined) return; p.pts = Math.max(0, p.pts + v); if (+k === 0) { p.ha++; p.laughs++ } ha += v; sfx[+k === 2 ? 'bad' : 'laugh'](); const e = document.createElement('b'); e.className = 'fly k' + (+k); e.textContent = ['Ha!', 'Ooh', 'Boo'][+k]; e.style.left = 58 + Math.random() * 34 + '%'; document.querySelector('.proj')?.append(e); setTimeout(() => e.remove(), 1500); const m = document.querySelector('.meter i'); if (m) m.style.transform = `scaleX(${Math.max(.02, Math.min(1, ha / (hear.length * 420)))})` };
    setLikes(react); hear.forEach(x => view(x, { v: 'react', who: p.name }));
    for (let k = 0; k < S && k < mine.length; k++) {
      sfx.slam(); show(`<div class="proj"><div class="slide"><canvas width="900" height="900"></canvas></div><div class="side"><p class="sub" style="text-align:left">Slide ${k + 1} of ${mine.length}</p><h2>${esc(title)}</h2><p>${tag(p)}</p><p style="font-size:1.6rem">Photo by ${tag(mine[k].p)}</p><div class="meter"><i style="transform:scaleX(${Math.max(.02, Math.min(1, ha / (hear.length * 420)))})"></i></div></div></div>`); paint(document.querySelector('.slide canvas'), mine[k].a);
      await ask([p], () => ({ v: 'ready', title: k === 0 ? 'Start talking!' : 'Keep going!', how: ['Explain this photo. Out loud. Confidently.', 'And then what happened?', 'Last one. Finish big.'][k], btn: k === mine.length - 1 ? 'Thank you, thank you' : 'Next slide' }), 35, { like: react, tune: 'think', nag: false, done: 'Lovely' }); hear.forEach(x => x.view?.v !== 'react' && view(x, { v: 'react', who: p.name }));
    }
    setLikes(null); sfx.win(); tell(hear, 'Clap!', 'Go on, be nice.'); await say(['I felt like I was there. I wish I had not been.', 'Riveting. I only fell asleep twice.', 'And that is why I never leave the bin.', 'Beautiful. Somebody turn the lights on.', 'You definitely made that up. Ten out of ten.'][i % 5]); if (i % 3 === 2 && i < speakers.length - 1) await standings(ps);
  }
  const b = rank(ps, p => p.ha)[0]; return b.n ? [[b.p, 'Best storyteller']] : [];
}

// ---------- Croc Creek ----------
async function creek(ps) {
  const Q = opt.short ? 4 : 7, qs = deal('trivia', TRIVIA, Q), tests = shuffle(['logs', 'stop', 'sums', 'seq', 'logs', 'stop', 'sums', 'seq']); ps.forEach(p => { p.dead = false; p.saved = 0 }); const crowdRow = (hl = []) => `<div class="ring small">${ps.map(p => `<div class="${hl.includes(p) ? 'hot' : ''}">${mug(p, '', p.dead ? 1 : '')}<b>${esc(p.name)}</b></div>`).join('')}</div>`;
  const chomp = async eaten => { for (const p of eaten) { p.dead = true; hit(p, '#e13f28', 700); sfx.alarm(); show(`<div class="mid slam"><canvas class="chomp" width="700" height="260"></canvas><h1>${esc(p.name)} got eaten!</h1><p>You can still win. Ghosts haunt the creek.</p></div>`); const c = document.querySelector('.chomp').getContext('2d'); c.translate(330, 130); c.scale(2.3, 2.3); croc(c, .9); sfx.slam(); await say([`Goodbye, ${p.name}. You were delicious.`, `Crunch. That was ${p.name}.`, `${p.name} has left the creek. In pieces.`, `Somebody tell ${p.name}'s mum.`][Math.random() * 4 | 0]) } };
  await card('Welcome to Croc Creek', '', 'Get a question wrong and you go in the creek. Some of you will not come back.');
  for (let i = 0; i < Q; i++) {
    const [q, right, wrong] = qs[i], opts = shuffle([right, ...wrong]), grid = f => `<div class="grid ${f ? 'still' : ''}">${opts.map((o, j) => `<div class="a ${f ? (o === right ? 'yes' : 'no') : ''}" style="--c:${LET[j][0]};--k:${LET[j][1]};animation-delay:${j * .08}s">${esc(o)}${f ? `<span class="who">${f(j)}</span>` : ''}</div>`).join('')}</div>`, top = `<p class="sub">Question ${i + 1} of ${Q}</p><h2 class="q">${esc(q)}</h2>`;
    show(top + grid()); bg(q); const a = await ask(ps, () => ({ v: 'choice', prompt: q, opts: opts.map((o, j) => ({ id: j, label: o, c: LET[j][0], k: LET[j][1] })) }), 20, { done: 'Locked in', nag: false, tune: 'tense' }); hush(); sfx.drum(.9); await sleep(1000);
    const ok = ps.filter(p => opts[a.get(p)] === right); ok.forEach(p => { p.pts += p.dead ? 300 : 500 }); show(top + grid(j => [...a].filter(x => +x[1] === j).map(x => tag(x[0])).join(''))); ok.length ? sfx.good() : sfx.bad(); const bad = ps.filter(p => !ok.includes(p) && !p.dead && p.on); tell(ps, p => ok.includes(p) ? 'Safe' : p.dead ? 'Still a ghost' : 'Uh oh', p => ok.includes(p) ? '' : `It was: ${right}`); await sleep(2800);
    if (!bad.length) { await say(['Everyone lives. The croc is furious.', 'No swimmers? Boring.', 'The croc goes hungry.'][i % 3]); continue }
    const kind = tests[i], nm = { logs: 'Pick a log', stop: 'Stop at five', sums: 'Quick sums', seq: 'Remember this' }[kind], how = { logs: 'Pick a log to stand on. Two of them are crocodiles.', stop: 'Count to exactly five seconds, then hit stop. Too far off and you are lunch.', sums: 'Solve as many sums as you can in fifteen seconds. The slowest gets eaten.', seq: 'Watch the colours, then tap them back in order. One mistake and you are lunch.' }[kind];
    show(`<div class="mid slam"><h1>${nm}</h1><p>${how}</p></div>${crowdRow(bad)}`); sfx.alarm(); tell(ps.filter(p => !bad.includes(p)), 'Watch this', 'Somebody is about to get eaten.'); tell(bad, nm, how); await say(how); let eaten = [];
    if (kind === 'logs') {
      const c = shuffle([0, 1, 2, 3, 4]).slice(0, 2), pic = f => show(`<h2 class="vs">Pick a log</h2><div class="logs">${[0, 1, 2, 3, 4].map(j => `<div><canvas width="300" height="170" data-j="${j}"></canvas><b>${j + 1}</b><span class="who">${f ? f(j) : ''}</span></div>`).join('')}</div>`), art = o => document.querySelectorAll('.logs canvas').forEach((e, j) => { const x = e.getContext('2d'); x.translate(140, 90); if (o && c.includes(j)) croc(x, 1); else { rr(x, -110, -16, 220, 44, 22, '#8f5526'); el(x, 104, 6, 13, 21, '#d9b878'); line(x, [[-80, -2], [-30, -2]], '#6d3f1a', 5); line(x, [[-10, 12], [50, 12]], '#6d3f1a', 5) } }); pic(); art();
      const v = await ask(bad, () => ({ v: 'choice', prompt: 'Which log?', opts: [0, 1, 2, 3, 4].map(j => ({ id: j, label: 'Log ' + (j + 1), c: '#8f5526', k: '#fff' })) }), 14, { done: 'Standing very still', tune: 'tense', nag: false }); const f = j => bad.filter(p => +v.get(p) === j).map(tag).join(''); pic(f); art(); sfx.drum(1.6); await sleep(1900); pic(f); art(true); sfx.slam(); eaten = bad.filter(p => !v.has(p) || c.includes(+v.get(p))); await sleep(1800);
    } else if (kind === 'stop') {
      const v = await ask(bad, () => ({ v: 'stop' }), 16, { done: 'Stopped', tune: 'tense', nag: false, check: (_, x) => Number.isFinite(x) ? '' : 'Try again.' }), r = bad.map(p => ({ p, t: v.has(p) ? Math.max(0, Math.min(99, v.get(p))) : 99 })).sort((x, y) => Math.abs(x.t - 5) - Math.abs(y.t - 5)); eaten = r.filter((x, k) => Math.abs(x.t - 5) > .75 || (k === r.length - 1 && r.length > 2)).map(x => x.p); show(`<h2 class="vs">Five seconds, exactly</h2><div class="board">${r.map(x => `<div style="--c:${x.p.color};--k:${x.p.ink}"><span></span><span>${esc(x.p.name)}</span><span>${x.t > 90 ? 'Never stopped' : x.t.toFixed(2) + ' seconds'}</span><em></em></div>`).join('')}</div>`); sfx.drum(1.2); await sleep(3600);
    } else if (kind === 'sums') {
      const v = await ask(bad, () => ({ v: 'sums', secs: 15 }), 21, { done: 'Pencils down', tune: 'tense', nag: false, check: (_, x) => Number.isFinite(x) ? '' : 'Try again.' }), r = bad.map(p => ({ p, n: Math.max(0, Math.min(40, v.get(p) || 0)) })).sort((x, y) => y.n - x.n), lo = r.at(-1).n; eaten = r.length > 1 ? r.filter(x => x.n === lo && lo < r[0].n).map(x => x.p) : r.filter(x => x.n < 5).map(x => x.p); show(`<h2 class="vs">Quick sums</h2><div class="board">${r.map(x => `<div style="--c:${x.p.color};--k:${x.p.ink}"><span></span><span>${esc(x.p.name)}</span><span>${x.n} right</span><em></em></div>`).join('')}</div>`); sfx.drum(1.2); await sleep(3600);
    } else {
      const seq = Array.from({ length: 5 + (i > 3) }, () => Math.random() * 4 | 0); show(`<h2 class="vs">Remember this</h2><div class="seq">${seq.map((s, j) => `<i style="--c:${LET[s][0]};animation-delay:${j * .55}s"></i>`).join('')}</div>`); await sleep(seq.length * 550 + 2300); show(`<div class="mid"><h1>Tap it back</h1></div>`);
      const v = await ask(bad, () => ({ v: 'seq', n: seq.length }), 18, { done: 'Hope that was right', tune: 'tense', nag: false }); eaten = bad.filter(p => String(v.get(p)) !== seq.join('')); show(`<h2 class="vs">It was this</h2><div class="seq still">${seq.map(s => `<i style="--c:${LET[s][0]}"></i>`).join('')}</div><p class="sub">${bad.filter(p => !eaten.includes(p)).map(tag).join(' ') || 'Nobody'} remembered</p>`); await sleep(3200);
    }
    const live = bad.filter(p => !eaten.includes(p)); live.forEach(p => { p.pts += 200; p.saved++ }); if (eaten.length) await chomp(eaten); else await say('You all survived. The croc wants a word with the manager.'); if (i % 3 === 2 && i < Q - 1) await standings(ps);
  }
  // the escape: judge three things each turn, one step for each right call
  await card('Swim for it!', 'First to the bank wins 3,000', 'The bridge is out. Swim for it! Tap everything that fits the category. One step for every right call. The croc is right behind you.');
  const L = 14, lead = rank(ps, p => p.pts); ps.forEach(p => { p.pos = p.dead ? 0 : 3; p.lpos = p.pos }); lead[0].p.pos++; let cr = -2, won = [], cats = deal('cats', CATS, 9);
  const lane = t => { const H = Math.min(4.6, 29 / ps.length); if (!document.querySelector('.swim')) show(`<h2 class="vs">${t}</h2><div class="swim" style="--h:${H}rem"><canvas class="cr" width="360" height="150" style="left:${lpc(cr0)}%"></canvas>${ps.map(p => `<div>${mug(p, '', p.dead ? 1 : '')}<b>${esc(p.name)}</b></div>`).join('')}<u></u></div>`); const e = document.querySelector('.cr').getContext('2d'); e.translate(180, 75); e.scale(1.25, 1.25); croc(e, .7); const go = () => { document.querySelectorAll('.swim>div .mug').forEach((m, i) => m.style.left = lpc(ps[i].pos) + '%'); document.querySelector('.cr').style.left = lpc(cr) + '%' }; document.querySelectorAll('.swim>div .mug').forEach((m, i) => m.style.left = lpc(ps[i].lpos) + '%'); setTimeout(go, 60); ps.forEach(p => { p.lpos = p.pos }); cr0 = cr }, lpc = x => 14 + 78 * Math.max(-1.6, Math.min(L, x)) / L; let cr0 = cr;
  lane('Survivors get a head start'); await sleep(3200);
  for (let r = 0; r < cats.length && !won.length; r++) {
    const [c, yes, no] = cats[r], k = 1 + (Math.random() * 2 | 0), it = shuffle([...shuffle(yes).slice(0, k).map(t => [t, 1]), ...shuffle(no).slice(0, 3 - k).map(t => [t, 0])]); show(`<p class="sub">Tap everything that fits</p><h2 class="q">${esc(c)}</h2><div class="grid" style="grid-template-columns:repeat(3,1fr)">${it.map(x => `<div class="a">${esc(x[0])}</div>`).join('')}</div>`); bg(c);
    const v = await ask(ps, () => ({ v: 'multi', prompt: c, opts: it.map(x => x[0]) }), 14, { done: 'Swimming', tune: 'tense', nag: false }); hush();
    show(`<h2 class="vs">${esc(c)}</h2><div class="grid still" style="grid-template-columns:repeat(3,1fr);margin:auto 0">${it.map(x => `<div class="a ${x[1] ? 'yes' : 'no'}">${esc(x[0])}</div>`).join('')}</div>`); sfx.good(); await sleep(2000);
    ps.forEach(p => { if (!v.has(p)) return; const s = Array.isArray(v.get(p)) ? v.get(p).map(Number) : []; it.forEach((x, j) => { if (s.includes(j) === !!x[1]) { p.pos++; p.pts += 50 } }) }); cr += 1.6 + r * .15; const got = ps.filter(p => !p.dead && p.pos <= cr); got.forEach(p => { p.dead = true });
    won = ps.filter(p => p.pos >= L); const top = Math.max(...won.map(p => p.pos), 0); won = won.filter(p => p.pos === top); lane(won.length ? 'Someone made it!' : got.length ? 'Snap!' : 'Keep swimming'); sfx.splash(); await sleep(2600); if (got.length) { sfx.slam(); await say(`${got.map(p => p.name).join(' and ')} got caught! Swim on as a ghost.`) }
  }
  if (!won.length) { const t = Math.max(...ps.map(p => p.pos)); won = ps.filter(p => p.pos === t) } won.forEach(p => { p.pts += 3000 }); sfx.win(); party(120); await say(`${won.map(p => p.name).join(' and ')} made it out of Croc Creek${won.every(p => p.dead) ? ', as a ghost' : ' alive'}!`);
  const s = rank(ps, p => p.saved)[0]; return [[won[0], 'Escaped the creek'], ...(s.n ? [[s.p, 'Hard to swallow']] : [])];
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

// ---------- Taekwondo ----------
const BELTS = ['#ffffff', '#ffcf33', '#3f9b46', '#1f6fc9', '#e13f28', '#111111'];
function hall(c, t) {
  c.fillStyle = '#12304f'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#0e2741'; for (let i = 0; i < 12; i++) c.fillRect(i * 160, 110, 80, 560);
  for (let i = 0; i < 26; i++) { const y = 590 + (i % 2) * 34 + Math.sin(t * 3 + i * 1.7) * 6; circ(c, 40 + i * 74, y, 30, '#0a1c30'); rr(c, 2 + i * 74, y + 26, 76, 120, 26, '#0a1c30') }
  c.fillStyle = '#c23a28'; c.beginPath(); c.moveTo(60, 1080); c.lineTo(200, 690); c.lineTo(1720, 690); c.lineTo(1860, 1080); c.fill(); c.fillStyle = '#1f6fc9'; c.beginPath(); c.moveTo(200, 1080); c.lineTo(310, 712); c.lineTo(1610, 712); c.lineTo(1720, 1080); c.fill(); c.strokeStyle = '#ffffff22'; c.lineWidth = 4; for (let i = 1; i < 8; i++) { c.beginPath(); c.moveTo(310 + i * 162, 712); c.lineTo(200 + i * 190, 1080); c.stroke() }
}
const guy = (c, p, x, y, s, dir, pose, t, belt) => { c.save(); el(c, x, y + 6, 46 * s, 11 * s, '#00000040'); c.translate(x, y); c.scale(s * dir, s); fighter(c, p, pose, t, belt); c.restore() };

async function brawl(ps) {
  const R = opt.short ? 2 : 3; ps.forEach(p => { p.ko = 0; p.air = 0 });
  await card('Kyeongnye!', 'That means bow', 'Welcome to the dojang. Bow to your partner. Now try to take their head off.');
  for (let r = 0; r < R; r++) {
    const x2 = r === R - 1 && R > 1 ? 2 : 1; await card(r === R - 1 && R > 1 ? 'Final round' : `Round ${r + 1}`, x2 > 1 ? 'Double points' : 'Kick 2, head kick 3, flying kick 4', r ? quip(x2 > 1 ? 'double' : 'scores') : 'Kick is two. Head kick is three. A flying kick is four. And stay on the mat.');
    ps.forEach(p => { p.in = {}; view(p, { v: 'fight' }) }); const n = ps.length, S = new Map(ps.map((p, i) => [p, { x: 960 + (i - (n - 1) / 2) * Math.min(330, 1150 / n), y: 0, vx: 0, vy: 0, d: i < n / 2 ? 1 : -1, act: null, at: 0, stun: 0, safe: 1.5, tired: 0, combo: 0 }])), pop = pops(), fx = []; let clk = 0, go = 0;
    const Z = n > 6 ? 1.3 : 1.85, z = Z / 1.2, G = 930, K = { kick: [.1, .24, .42, 96 * z, 92 * z, 2, 700], head: [.17, .33, .58, 84 * z, 160 * z, 3, 860], fly: [0, 9, 9, 98 * z, 76 * z, 4, 1080] };
    await loop(opt.short ? 40 : 50, (dt, t) => {
      clk = t; if (!go && t > .9) { go = 1; sfx.honk(); pop.add(960, 420, 'Sijak!', '#ffcf33') }
      for (const [p, s] of S) {
        s.stun = Math.max(0, s.stun - dt); s.safe = Math.max(0, s.safe - dt); s.at += dt; const on = p.on && go && !s.stun, ix = on && !s.fall ? (Math.abs(p.in.sx || 0) > .22 ? p.in.sx : 0) : 0, ground = s.y >= 0 && !s.fall;
        s.guard = on && p.in.g === 1 && ground && !s.act && s.tired < 1.3; s.tired = s.guard ? s.tired + dt : Math.max(0, s.tired - dt * .8); if (s.tired >= 1.3 && s.guard === false && p.in.g === 1) s.tired = 1.6;
        if (on && !s.act && !s.guard) { if (ix && ground) s.d = Math.sign(ix); if (p.in.j && ground) { s.vy = -1080; s.y = -1; sfx.throw() } if (p.in.k) { s.act = ground && !p.in.j ? 'kick' : 'fly'; s.at = 0; s.hit = new Set(); if (s.act === 'fly') s.vx = s.d * 700 } else if (p.in.hk && ground) { s.act = 'head'; s.at = 0; s.hit = new Set() } } p.in.j = p.in.k = p.in.hk = 0;
        const a = s.act && K[s.act]; if (s.act === 'fly' ? s.y >= 0 && s.at > .05 : a && s.at > a[2]) s.act = null;
        const want = s.guard || s.act && s.act !== 'fly' ? 0 : ix * 470; if (!s.stun && s.act !== 'fly') s.vx += (want - s.vx) * Math.min(1, dt * (s.y < 0 ? 4 : 13)); else if (s.stun && s.y >= 0) s.vx *= 1 - Math.min(1, dt * 4);
        s.x += s.vx * dt; if (s.y < 0 || s.fall) { s.vy += 2900 * dt; s.y += s.vy * dt; if (s.y > 0 && !s.fall) { s.y = 0; s.vy = 0 } }
        if (!s.fall && s.y >= 0 && (s.x < 190 || s.x > 1730)) { s.fall = 1; s.vy = -300; p.pts = Math.max(0, p.pts - 2); pop.add(Math.max(180, Math.min(1740, s.x)), 700, 'Off the mat! -2', '#fff'); hit(p, '#e13f28', 300); sfx.bad() } if (s.fall && s.y > 420) Object.assign(s, { fall: 0, x: 960 + Math.random() * 400 - 200, y: -760, vx: 0, vy: 0, safe: 1.6, act: null, stun: 0 });
      }
      for (const [p, s] of S) { if (!s.act || s.fall) continue; const a = K[s.act]; if (s.at < a[0] || s.at > a[1]) continue; const hx = s.x + s.d * a[3] * 1.15, hy = s.y - a[4] * 1.15;
        for (const [q, o] of S) { if (q === p || s.hit.has(q) || o.safe || o.fall) continue; if (Math.abs(hx - o.x) < 58 * z && hy > o.y - 235 * z && hy < o.y - 20 || Math.abs(s.x + s.d * a[3] * .6 - o.x) < 46 * z && Math.abs(s.y - o.y) < 110 * z) { s.hit.add(q);
          if (o.guard && o.d === -s.d) { o.vx = s.d * 260; s.vx = -s.d * 320; s.act = null; s.stun = .28; pop.add(o.x, G + o.y - 230, 'Blocked!', '#8bd8ea'); sfx.tick(); hit(p, '#8bd8ea', 60); continue }
          const v = a[5] * x2; p.pts += v; p.ko++; if (s.act === 'fly') p.air++; Object.assign(o, { act: null, stun: .42, safe: .85, vx: s.d * a[6], vy: -420, y: Math.min(o.y, -1), d: -s.d }); fx.push({ x: hx, y: G + hy, t: 0 }); pop.add(o.x, G + o.y - 240 * z, { kick: '+' + v, head: `Head kick +${v}`, fly: `Flying kick +${v}` }[s.act], '#ffcf33'); hit(q, '#e13f28', 220); hit(p, '#ffcf33', 45); sfx.slam() } } }
      for (const f of fx) f.t += dt; while (fx[0]?.t > .3) fx.shift();
    }, c => {
      hall(c, clk); circ(c, 960, 610, 150, '#3a76a8'); at(c, 960, 620, 1.3, 0, k => baz(k, clk, clk < 1.4 && clk > .8));
      for (const [p, s] of [...S].sort((a, b) => a[1].safe - b[1].safe)) { if (s.safe > .1 && Math.sin(clk * 26) > .2) c.globalAlpha = .5; const pose = s.stun ? 'hurt' : s.act === 'fly' ? 'fly' : s.act && s.at > K[s.act][0] * .5 && s.at < K[s.act][1] + .1 ? s.act : s.guard ? 'block' : s.y < 0 ? 'jump' : Math.abs(s.vx) > 60 ? 'walk' : 'idle'; guy(c, p, s.x, G + s.y, Z, s.d, pose, clk, '#111'); c.globalAlpha = 1; label(c, p.name, s.x, G + Math.min(s.y, 120) + 52, 30); if (s.tired > 1.25) label(c, 'Tired arms', s.x, G + s.y - 250 * z, 30, '#8bd8ea') }
      for (const f of fx) at(c, f.x, f.y, 1 + f.t * 4, f.t * 3, starArt); if (clk < .9) label(c, 'Junbi...', 960, 430, 110); chips(c, ps); pop.draw(c);
    });
    sfx.honk(); if (r < R - 1) await standings(ps, 'Geuman! That means stop. It means stop, everyone.');
  }
  const a = rank(ps, p => p.ko)[0], b = rank(ps, p => p.air)[0]; return [...(a.n ? [[a.p, `${a.n} clean hits`]] : []), ...(b.n ? [[b.p, `${b.n} flying kick${b.n > 1 ? 's' : ''}`]] : [])];
}

async function spar(ps) {
  const MV = [['Kick', '#e13f28', '#fff'], ['Block', '#1f6fc9', '#fff'], ['Fake', '#ffcf33', '#07323b']]; let q = shuffle(ps), round = 1; const losers = []; ps.forEach(p => { p.bets = 0 });
  await card('Sparring night', '', 'One on one. Kick beats a fake. Block beats a kick. And a fake beats a block, then lands a head kick. Everyone else, place your bets.');
  const rule = `<p class="sub">Kick beats fake: 2. Block beats kick: 1. Fake beats block: 3. First to 6.</p>`;
  const fight = async (a, b, fin) => {
    await card(`${esc(a.name)} v ${esc(b.name)}`, fin ? 'The final' : `Knockout round ${round}`, fin ? `This is the final. ${a.name} against ${b.name}. Somebody hold my chips.` : `${a.name} against ${b.name}.`); const rest = ps.filter(p => p !== a && p !== b), sc = [0, 0], F = [a, b]; let bet = new Map(), lt = 0;
    const scr = (pa, pb, txt = '') => { let cv = document.querySelector('.ringc'); if (!cv) { show(`<div class="mat"><div class="sc"><b style="--c:${a.color};--k:${a.ink}">${esc(a.name)}<i></i></b><h2></h2><b style="--c:${b.color};--k:${b.ink}"><i></i>${esc(b.name)}</b></div><canvas class="ringc" width="1500" height="600"></canvas>${rule}</div>`); cv = document.querySelector('.ringc') } document.querySelector('.sc h2').innerHTML = txt; document.querySelectorAll('.sc i').forEach((e, i) => e.textContent = sc[i]); const c = cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 1500, 600); c.fillStyle = '#1f6fc9'; c.beginPath(); c.moveTo(40, 590); c.lineTo(200, 440); c.lineTo(1300, 440); c.lineTo(1460, 590); c.fill(); lt += .4; const mid = /kick|punch|head|hurt/.test(pa + pb) ? 118 : 210; guy(c, a, 750 - mid, 530, 2.1, 1, pa, lt, '#1f6fc9'); guy(c, b, 750 + mid, 530, 2.1, -1, pb, lt, '#e13f28') };
    scr('bow', 'bow', rest.length ? 'Place your bets' : 'Bow'); if (rest.length) { tell(F, 'Stretch', 'They are betting on you.'); bet = await ask(rest, () => ({ v: 'choice', prompt: 'Who wins this fight?', opts: F.map((p, j) => ({ id: j, label: p.name, c: p.color, k: p.ink })) }), 15, { done: 'Bet placed', nag: false }) }
    for (let e = 0; e < 14 && Math.max(...sc) < 6; e++) {
      scr('idle', 'idle', e ? 'Again' : 'Sijak!'); if (!e) sfx.honk(); tell(rest, `${a.name} ${sc[0]}, ${b.name} ${sc[1]}`, 'Yell advice. It helps.');
      const v = await ask(F, () => ({ v: 'choice', prompt: 'Quick! What do you do?', opts: MV.map((m, j) => ({ id: j, label: m[0], c: m[1], k: m[2] })) }), 9, { done: 'Hands up', msg: 'Watch the TV.', tune: 'tense', nag: false }), m = F.map(p => v.has(p) ? +v.get(p) : -1); scr('ready', 'ready', '...'); sfx.drum(.6); await sleep(750);
      let w = -1, pt = 0, pz = ['idle', 'idle'], tx = 'Nothing lands'; const [x, y] = m; if (x === y && x === 0) { sc[0]++; sc[1]++; pz = ['kick', 'kick']; tx = 'Both land! One each'; sfx.slam() } else if (x === y) { pz = x === 1 ? ['block', 'block'] : ['jump', 'jump']; tx = x === 1 ? 'Both blocking. Thrilling.' : x === 2 ? 'Both faking. Embarrassing.' : 'Nobody moved' } else { w = x === -1 ? 1 : y === -1 ? 0 : (x === 0 && y === 2) || (x === 1 && y === 0) || (x === 2 && y === 1) ? 0 : 1; const k = m[w]; pt = [2, 1, 3][k]; if (m[1 - w] === -1) pt = 2; pz[w] = k === 0 ? 'kick' : k === 1 ? 'punch' : 'head'; pz[1 - w] = 'hurt'; tx = [`Kick lands! +${pt}`, `Blocked and countered! +${pt}`, `Faked out! Head kick +${pt}`][k]; sc[w] += pt; sfx.slam(); hit(F[1 - w], '#e13f28', 250); hit(F[w], '#ffcf33', 60) } scr(pz[0], pz[1], tx); await sleep(1900);
    }
    const w = sc[0] === sc[1] ? Math.random() * 2 | 0 : sc[0] > sc[1] ? 0 : 1, W = F[w], L = F[1 - w]; W.pts += fin ? 2000 : 1000; F.forEach((p, i) => { p.pts += sc[i] * 50 }); for (const [p, j] of bet) if (+j === w) { p.pts += 300; p.bets++ } scr(w ? 'hurt' : 'win', w ? 'win' : 'hurt', `${esc(W.name)} wins!`); sfx.win(); if (fin) party(); tell(rest, p => +bet.get(p) === w ? 'Good bet, +300' : 'Bad bet'); await say(sc[0] === sc[1] ? `Too close to call, so I am calling it. ${W.name}!` : quip('win', W.name).split('.')[0] + '.'); return [W, L];
  };
  while (q.length > 1) { const next = [], fin = q.length === 2; if (fin && losers.length > 1 && !opt.short) { } for (let i = 0; i < q.length; i += 2) { if (!q[i + 1]) { next.push(q[i]); continue } const [w, l] = await fight(q[i], q[i + 1], fin); next.push(w); losers.push(l) } q = next; round++; if (q.length > 1) await standings(ps) }
  const b = rank(ps, p => p.bets)[0]; return [[q[0], 'Tournament champion'], ...(b.n ? [[b.p, `${b.n} winning bet${b.n > 1 ? 's' : ''}`]] : [])];
}

async function boards(ps) {
  const R = opt.short ? 6 : 10, S = new Map(ps.map(p => [p, { r: null, t: -9, perf: 0, miss: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'tap', label: 'Kihap!', msg: 'Hit it when the marker is in the green. Yelling is encouraged.' }) });
  await card('Break some boards', '', 'Hit the button when the marker crosses the green. The more boards, the smaller the green. You must also yell.'); ps.forEach(p => { p.in = {} });
  const n = ps.length, pop = pops(), W = Math.min(420, 1720 / n), bits = []; let r = -1, t0 = 0, clk = 0, gx = .5, gw = .2, sp = 1, lock = 0; const pos = t => { const u = ((t - t0) * sp) % 2; return u < 1 ? u : 2 - u };
  const next = t => { r++; t0 = t + .9; gw = Math.max(.055, .24 - r * .021); gx = .2 + Math.random() * .6; sp = .62 + r * .085; lock = 0; S.forEach(s => { s.r = null }) };
  await loop(400, (dt, t) => {
    clk = t; if (r < 0) next(t); const live = t > t0, over = t > t0 + 4 / sp || [...S].every(([p, s]) => s.r || !p.on); if (live && over && !lock) { lock = t; for (const [p, s] of S) if (!s.r) { s.r = 'miss'; s.miss++ } } if (lock && t > lock + 1.7) { if (r + 1 >= R) return true; next(t) }
    let i = -1; for (const [p, s] of S) { i++; if (!p.in.b) continue; const x = pos(t - (p.in.lag || 0) - .02); p.in.b = 0; if (!live || s.r) continue; const d = Math.abs(x - gx) / (gw / 2), cx = 960 + (i - (n - 1) / 2) * W; s.t = t; if (d <= 1.12) { const perf = d < .35; s.r = 'ok'; const v = (100 + r * 30) * (perf ? 2 : 1); p.pts += v; if (perf) s.perf++; pop.add(cx, 560, perf ? `Perfect! +${v}` : '+' + v, '#ffcf33'); sfx.slam(); hit(p, '#ffcf33', 80); for (let k = 0; k < 14; k++) bits.push({ x: cx + Math.random() * 120 - 60, y: 880, vx: Math.random() * 700 - 350, vy: -300 - Math.random() * 500, a: Math.random() * 6, t: 0 }) } else { s.r = 'miss'; s.miss++; pop.add(cx, 560, 'Ouch!', '#fff'); sfx.bad(); hit(p, '#e13f28', 400) } }
    for (const b of bits) { b.t += dt; b.vy += 1700 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += dt * 9 } while (bits[0]?.t > 1.4) bits.shift();
  }, c => {
    hall(c, clk); const X = 260, L = 1400; rr(c, X - 14, 196, L + 28, 98, 30, '#0b1626'); rr(c, X, 210, L, 70, 18, '#c23a28'); rr(c, X + (gx - gw / 2) * L, 210, gw * L, 70, 10, '#3fae5a'); rr(c, X + (gx - gw * .175) * L, 210, gw * .35 * L, 70, 6, '#8ff0a4'); if (clk > t0) { const x = X + pos(clk) * L; rr(c, x - 9, 184, 18, 122, 9, '#fff') } label(c, clk < t0 ? 'Junbi...' : `${r + 1} board${r ? 's' : ''}`, 960, 385, 64);
    [...S].forEach(([p, s], i) => { const x = 960 + (i - (n - 1) / 2) * W, k = Math.min(1.35, W / 230), hitT = clk - s.t < .55; guy(c, p, x - 46 * k, 985, k, 1, s.r === 'miss' && lock ? 'hurt' : hitT ? 'chop' : s.r === 'ok' ? 'win' : 'ready', clk, BELTS[Math.min(5, Math.floor(r / 2))]); const m = Math.min(r + 1, 10), broke = s.r === 'ok'; for (const o of [-1, 1]) rr(c, x + 30 * k + o * 56 * k - 13, 930, 26, 70, 5, '#8b98a8'); for (let j = 0; j < m; j++) { const y = 922 - j * 11; if (!broke) rr(c, x + 30 * k - 72 * k, y, 144 * k, 9, 2, j % 2 ? '#c98d55' : '#e8c48f'); else { at(c, x + 30 * k - 40 * k, y + 22, 1, .35, q => rr(q, -34 * k, -4, 60 * k, 9, 2, '#e8c48f')); at(c, x + 30 * k + 40 * k, y + 22, 1, -.35, q => rr(q, -26 * k, -4, 60 * k, 9, 2, '#c98d55')) } } label(c, p.name, x, 1050, 32) });
    for (const b of bits) at(c, b.x, b.y, 1, b.a, q => rr(q, -12, -4, 24, 8, 1, '#e8c48f')); chips(c, ps); pop.draw(c);
  }, false);
  const a = [...S], b = a.reduce((m, e) => e[1].perf > m[1].perf ? e : m), o = a.reduce((m, e) => e[1].miss > m[1].miss ? e : m); return [...(b[1].perf ? [[b[0], `${b[1].perf} perfect hit${b[1].perf > 1 ? 's' : ''}`]] : []), ...(o[1].miss > 1 ? [[o[0], 'Sore hands']] : [])];
}

async function sabum(ps) {
  const M = [['Chagi', 'Kick', 'kick'], ['Jireugi', 'Punch', 'punch'], ['Makgi', 'Block', 'block'], ['Kyeongnye', 'Bow', 'bow']], N = opt.short ? 14 : 24, S = new Map(ps.map(p => [p, { mv: -1, t: -9, res: 0, st: 0, best: 0, bad: 0 }])); ps.forEach(p => { p.in = {}; view(p, { v: 'pads', opts: M.map((m, i) => ({ l: m[1], s: m[0], c: LET[i][0], k: LET[i][1] })) }) });
  await card('Sabum says', '', "I'm the sabum now. That means instructor. Do the move, but only when Sabum says. If I don't say Sabum says, do not move."); ps.forEach(p => { p.in = {} });
  const n = ps.length, pop = pops(); let k = -1, cur = null, t0 = 0, T = 3, clk = 0, done = false; const next = t => { k++; T = Math.max(1.25, 3 - k * .085); const trap = k > 1 && Math.random() < .32; let m; do m = Math.random() * 4 | 0; while (m === cur?.m && Math.random() < .7); cur = { m, trap, kor: k >= N / 3 && (k >= N * .7 || Math.random() < .5) }; t0 = t; done = false; S.forEach(s => { s.res = 0 }); speak1(`${trap ? '' : 'Sabum says '}${cur.kor ? M[m][0] : M[m][1]}`); beep(trap ? 330 : 520, .1, 'square', .08) }, speak1 = s => bg(s);
  await loop(400, (dt, t) => {
    clk = t; if (k < 0 && t > .8) next(t); if (k < 0) return; let i = -1;
    for (const [p, s] of S) { i++; const x = 960 + (i - (n - 1) / 2) * Math.min(340, 1700 / n); if (p.in.b) { p.in.b = 0; const m = p.in.mv, dtm = t - (p.in.lag || 0) - t0; s.mv = m; s.t = t; if (s.res || done || dtm < .12) continue; if (cur.trap) { s.res = -1; s.bad++; s.st = 0; p.pts = Math.max(0, p.pts - 100); pop.add(x, 560, "Didn't say it! -100", '#fff'); sfx.bad(); hit(p, '#e13f28', 350) } else if (m === cur.m) { s.res = 1; s.st++; s.best = Math.max(s.best, s.st); const v = Math.round((100 + Math.max(0, 1 - dtm / T) * 100) / 10) * 10 + Math.min(5, s.st) * 10; p.pts += v; pop.add(x, 560, '+' + v, '#ffcf33'); sfx.get(); hit(p, '#ffcf33', 40) } else { s.res = -1; s.st = 0; s.bad++; pop.add(x, 560, 'Wrong move', '#fff'); sfx.bad(); hit(p, '#e13f28', 200) } } }
    if (!done && t > t0 + T) { done = true; let j = -1; for (const [p, s] of S) { j++; const x = 960 + (j - (n - 1) / 2) * Math.min(340, 1700 / n); if (!s.res && cur.trap && p.on) { s.res = 1; p.pts += 50; pop.add(x, 560, 'Discipline +50', '#8bd8ea') } else if (!s.res) { s.st = 0; if (p.on) pop.add(x, 560, 'Too slow', '#fff') } } } if (done && t > t0 + T + .75) { if (k + 1 >= N) return true; next(t) }
  }, c => {
    hall(c, clk); circ(c, 975, 540, 215, '#3a76a8'); at(c, 960, 560, 1.95, 0, q => { baz(q, clk, clk - t0 < .9); rr(q, -30, 44, 62, 9, 3, '#111') });
    if (k >= 0 && !done) { rr(c, 380, 130, 1160, 190, 40, cur.trap ? '#fffdf7' : '#ffcf33'); c.fillStyle = '#07323b'; c.textAlign = 'center'; if (!cur.trap) { c.font = '800 44px Figtree'; c.fillText('Sabum says', 960, 190) } c.font = '104px Shrikhand'; c.fillText((cur.kor ? M[cur.m][0] : M[cur.m][1]) + '!', 960, cur.trap ? 262 : 290); rr(c, 380, 334, 1160 * Math.max(0, 1 - (clk - t0) / T), 14, 7, '#fff') } else if (done) label(c, cur.trap ? 'I never said Sabum says' : `${M[cur.m][0]} means ${M[cur.m][1].toLowerCase()}`, 960, 240, 62);
    [...S].forEach(([p, s], i) => { const x = 960 + (i - (n - 1) / 2) * Math.min(340, 1700 / n), a = clk - s.t < .5; guy(c, p, x, 985, Math.min(1.35, 9 / n + .3), i < n / 2 ? 1 : -1, s.res < 0 && !a ? 'hurt' : a ? M[s.mv]?.[2] || 'idle' : 'idle', clk, '#111'); label(c, p.name, x, 1050, 32); if (s.st > 2) label(c, `${s.st} in a row`, x, 690, 28, '#ffcf33') }); label(c, `${Math.max(1, k + 1)} of ${N}`, 1770, 86, 40); chips(c, ps); pop.draw(c);
  }, false);
  hush(); const a = [...S], b = a.reduce((m, e) => e[1].best > m[1].best ? e : m), o = a.reduce((m, e) => e[1].bad > m[1].bad ? e : m); return [...(b[1].best > 2 ? [[b[0], `${b[1].best} in a row`]] : []), ...(o[1].bad > 1 ? [[o[0], 'Twenty push-ups']] : [])];
}

export const KINDS = [['funny', 'Funny'], ['draw', 'Drawing'], ['bluff', 'Lying'], ['quiz', 'Quizzes'], ['act', 'Action'], ['tkd', 'Taekwondo']];
export const GAMES = [
  { id: 'brawl', kind: 'tkd', name: 'Dojang Brawl', min: 2, c: '#c23a28', k: '#fff', sky: 'blue', songs: 'party', run: brawl, tag: 'Live fight, everyone at once', how: 'Move with your left thumb. Kick 2, head kick 3, flying kick 4. Block kicks from the front, and stay on the mat.' },
  { id: 'spar', kind: 'tkd', name: 'Sparring Night', min: 2, c: '#1f6fc9', k: '#fff', sky: 'ember', songs: 'sneaky', run: spar, tag: 'Knockout mind games', how: 'Kick beats fake, block beats kick, fake beats block. First to 6 wins. Everyone else bets on the fight.' },
  { id: 'boards', kind: 'tkd', name: 'Board Breaker', min: 1, c: '#e8c48f', k: '#07323b', sky: 'dusk', songs: 'party', run: boards, tag: 'Time it, then yell', how: 'Hit the button while the marker is in the green. Every round adds a board and shrinks the green.' },
  { id: 'sabum', kind: 'tkd', name: 'Sabum Says', min: 1, c: '#0b1626', k: '#fff', sky: 'blue', songs: 'party', run: sabum, tag: 'Simon Says, in Korean', how: 'Do the move only if Sabum says. The moves switch to Korean, and it keeps getting faster.' },
  { id: 'fence', kind: 'funny', name: 'Fence Sitters', min: 3, c: '#3f9b46', k: '#fff', sky: 'green', songs: 'party', run: fence, tag: 'Split the room in half', how: 'You get an amazing deal. Write the catch. Score big if half the room says yes and half says no.' },
  { id: 'slides', kind: 'funny', name: 'Slide Night', min: 3, c: '#6b3fa0', k: '#fff', sky: 'plum', songs: 'calm', run: slides, tag: 'Explain photos you never took', how: 'Draw some holiday photos. Then stand up and present a holiday you never went on, using slides you have never seen.' },
  { id: 'shirts', kind: 'draw', name: 'Op Shop Shirts', min: 3, c: '#8fe0c8', k: '#07323b', sky: 'rose', songs: 'party', run: shirts, tag: 'Mash up shirts, then battle', how: 'Draw pictures and write slogans. Then build a shirt from what other people made, and fight for shirt of the year.' },
  { id: 'champs', kind: 'draw', name: 'Yard Champs', min: 3, c: '#1f6fc9', k: '#fff', sky: 'ember', songs: 'party', run: champs, tag: 'Draw a fighter, win the belt', how: 'Draw a champion for a silly title. Someone else draws a challenger without knowing the title. The room decides.' },
  { id: 'story', kind: 'bluff', name: 'True Story', min: 3, c: '#f28a1c', k: '#07323b', sky: 'dusk', songs: 'calm', run: story, tag: 'Lies about each other', how: 'Answer one question about yourself honestly. Everyone else makes up fake answers, then hunts for the real one.' },
  { id: 'croc', kind: 'quiz', name: 'Croc Creek', min: 2, c: '#2f7d36', k: '#fff', sky: 'green', songs: 'sneaky', run: creek, tag: 'Trivia that bites', how: 'Get it wrong and you face the creek. Lose there and you get eaten. Then everyone swims for their life.' },
  { id: 'snags', kind: 'funny', name: 'Burnt Snags', min: 3, c: '#a63312', k: '#fff', sky: 'ember', songs: 'party', run: snags, tag: 'Funniest answer wins', how: 'Two people answer the same silly line. Everyone else votes for the funnier one.' },
  { id: 'tele', kind: 'draw', name: 'Bush Telegraph', min: 3, c: '#3f9b46', k: '#fff', sky: 'green', songs: 'calm', run: tele, tag: 'Whispers, with drawing', how: 'Write a silly sentence. The next person draws it, the next describes the drawing, and it all falls apart.' },
  { id: 'shed', kind: 'funny', name: 'Shed Tank', min: 3, c: '#f28a1c', k: '#07323b', sky: 'ember', songs: 'party', run: shed, tag: 'Invent it and sell it', how: 'Invent something to fix a silly problem. Draw it, pitch it out loud, and win the most money.' },
  { id: 'trivia', kind: 'quiz', name: 'Aussie Kicks', min: 1, c: '#1f6fc9', k: '#fff', sky: 'blue', songs: 'calm', run: trivia, tag: 'Trivia with dirty tricks', how: 'Australian and taekwondo trivia, dirty tricks, and a race to black belt.' },
  { id: 'fib', kind: 'bluff', name: 'Fair Dinkum Fibs', min: 2, c: '#ffcf33', k: '#07323b', sky: 'plum', songs: 'calm', run: fib, tag: 'Lie about strange facts', how: 'Finish a strange but true fact with a lie. Then spot the real answer. Score when people fall for yours.' },
  { id: 'prawn', kind: 'bluff', name: 'Odd Prawn Out', min: 3, c: '#8bd8ea', k: '#07323b', sky: 'blue', songs: 'sneaky', run: prawnGame, tag: 'Catch the faker', how: 'Everyone gets a secret instruction except one faker. Do it, look around, and work out who had no idea.' },
  { id: 'sketch', kind: 'draw', name: 'Fridge Art', min: 3, c: '#e13f28', k: '#fff', sky: 'dusk', songs: 'calm', run: sketch, tag: 'Bad drawings, fake titles', how: 'Draw something silly on your phone. Everyone makes up a fake title for it, then guesses the real one.' },
  { id: 'likely', kind: 'bluff', name: 'Who, Me?', min: 3, c: '#f58ab4', k: '#07323b', sky: 'rose', songs: 'party', run: likely, tag: 'Votes and the hot seat', how: 'Vote on who is most likely to do it, then prove you know the person in the hot seat.' },
  { id: 'minds', kind: 'quiz', name: 'Great Minds', min: 2, c: '#ffffff', k: '#07323b', sky: 'green', songs: 'calm', run: minds, tag: 'Match without talking', how: 'Type the answer you think everyone else will type. You only score if you match someone.' },
  { id: 'hot', kind: 'quiz', name: 'Hot Snag', min: 3, c: '#e13f28', k: '#fff', sky: 'ember', songs: 'sneaky', run: hot, tag: 'Pass it before it blows', how: 'If you have the snag, type an answer to pass it on. No repeats. Everyone else can call rubbish on a bad answer.' },
  { id: 'close', kind: 'quiz', name: 'Close Enough', min: 2, c: '#ffcf33', k: '#07323b', sky: 'blue', songs: 'calm', run: closest, tag: 'Nearest number wins', how: 'Guess the number. You do not have to be right, just closer than everyone else.' },
  { id: 'cricket', kind: 'act', name: 'Backyard Cricket', min: 1, c: '#b9d532', k: '#07323b', sky: 'green', songs: 'party', run: cricket, tag: 'Baz bowls, you bat', how: 'Tap to swing as the ball reaches your bat. Better timing scores more runs. Leave the bouncers alone.' },
  { id: 'flick', kind: 'act', name: 'Thong Flick', min: 1, c: '#8bd8ea', k: '#07323b', sky: 'blue', songs: 'party', run: flick, tag: 'Fling thongs at seagulls', how: 'Pull back on your phone to aim, then let go. Birds and cans score. Gnomes cost you 2.' },
  { id: 'bombs', kind: 'act', name: 'Water Bombs', min: 2, c: '#2f7d36', k: '#fff', sky: 'green', songs: 'party', run: bombs, tag: 'Backyard battle', how: 'Left thumb runs, right thumb throws. Soak people for points and grab the power-ups.' },
  { id: 'esky', kind: 'act', name: 'Esky Catch', min: 1, c: '#f28a1c', k: '#07323b', sky: 'ember', songs: 'party', run: eskyGame, tag: 'Catch lunch', how: 'Slide your esky to catch lunch. Prawns are worth 2, stars are worth 5. Redbacks cost you 3.' },
  { id: 'pav', kind: 'act', name: 'Sneak the Pav', min: 1, c: '#6b3fa0', k: '#fff', sky: 'plum', songs: 'sneaky', run: pavGame, tag: "Don't wake Nan", how: 'Hold to sneak, let go when Nan stirs. If she sees you move, you slide back.' },
];
