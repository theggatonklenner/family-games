// Five quizzes that are not just four buttons: a map, a trapdoor, slow clues, a pile of prawns, and putting things in order.
import { ask, sleep, say, bg, show, card, tell, tag, esc, shuffle, standings, rank, loop, sfx, opt, party, hit, view, juice, mug, music } from './tv.js?v=32';
import { hush } from './baz.js?v=32';
import { at, circ, el, rr, line, poly, face } from './art.js?v=32';
import { LET, deal, near, text, label, pops, guy } from './games.js?v=32';
import { outlast } from './games2.js?v=32';
import { TRIVIA } from './content.js?v=32';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), secs = n => opt.short ? Math.round(n * .8) : n;

// ==================== WHERE IN AUSTRALIA ====================
// Longitude and latitude, all the way round.
export const OZ = [142.5,-10.7,143.1,-12,143.6,-14,144.6,-14.3,145.3,-15,145.4,-16.4,146,-17.5,146.3,-18.9,147.1,-19.4,148.3,-20.1,149,-21.2,149.7,-22.4,150.8,-23.3,151.3,-23.9,152.4,-24.8,153,-25.3,153.1,-26.5,153.45,-27.5,153.6,-28.6,153.2,-30,152.9,-31.4,152.3,-32.5,151.4,-33.4,151.25,-34,150.8,-34.8,150.2,-36.2,150,-37.4,148.3,-37.8,147,-38.3,146.4,-39.1,145.5,-38.5,144.9,-38.3,144.95,-37.85,144.5,-38.2,143.5,-38.8,142.2,-38.4,141,-38.1,140,-37.3,139.7,-36.2,138.9,-35.5,138.1,-35.6,138.5,-34.9,138.1,-34.2,137.8,-35.1,137,-35.2,137.5,-34.1,137.9,-32.8,137.2,-33.7,136,-34.8,135.5,-34.4,135.2,-33.6,134.2,-32.9,133.7,-32.1,132.3,-32,131.1,-31.5,129,-31.7,127.3,-32.3,126,-32.3,124.3,-33,123.6,-33.9,121.9,-33.9,120,-33.9,118.3,-34.9,116.6,-35,115.1,-34.3,115.6,-33.3,115.7,-32,115,-30.3,114.6,-28.8,113.9,-27.3,113.4,-26.1,113.6,-24.9,113.5,-23.5,113.8,-22,114.2,-22.4,115.2,-21.6,116.7,-20.7,118.6,-20.3,119.9,-20,121.3,-19.4,122.2,-18.1,122.3,-17.2,123,-16.4,123.6,-17.3,123.9,-16.3,124.8,-15.3,125.9,-14.4,127,-13.9,128.2,-14.8,129.4,-14.9,129.7,-13.9,130.7,-12.6,131.3,-12.2,132.6,-11.3,132.7,-12,134,-12,135.5,-12.1,136.8,-12.2,136.5,-13.2,135.9,-14.2,135.6,-15,136.8,-15.9,138.1,-16.7,139.2,-17.4,140.8,-17.5,141.4,-16.1,141.6,-14.6,141.7,-12.8,142.1,-11.2];
export const TAS = [144.7,-40.8,146,-41.1,147.3,-41,148.3,-40.9,148.3,-42,147.9,-43,146.9,-43.6,146,-43.5,145.3,-42.4];
const LINES = [[129,-14.9,129,-31.7], [129,-26,141,-26], [138,-16.6,138,-26], [141,-26,141,-38], [141,-29,149,-29,151,-28.7,153.5,-28.2], [141,-34,143.3,-34.8,144.7,-36.1,147,-36.1,148.2,-36.8,150,-37.5]];
const PLACES = [['Uluru',-25.34,131.04],['the Sydney Opera House',-33.86,151.21],['Perth',-31.95,115.86],['Darwin',-12.46,130.84],['Hobart',-42.88,147.33],['Adelaide',-34.93,138.6],['the MCG',-37.82,144.98],['Brisbane',-27.47,153.03],['Cairns',-16.92,145.77],['Alice Springs',-23.7,133.88],['Broome',-17.96,122.24],['Byron Bay',-28.64,153.61],['Canberra',-35.28,149.13],['Coober Pedy',-29.01,134.75],['Broken Hill',-31.95,141.47],['Kalgoorlie',-30.75,121.47],['the Big Banana',-30.28,153.13],['the Twelve Apostles',-38.66,143.1],['the Big Prawn',-28.86,153.53],['the Big Merino',-34.77,149.69],['the zoo in Dubbo',-32.27,148.59],['Mount Kosciuszko',-36.46,148.26],['Kakadu',-12.67,132.84],['the quokkas on Rottnest Island',-32,115.52],['Kangaroo Island',-35.8,137.2],['the Whitsundays',-20.35,148.95],['Townsville',-19.26,146.82],['Birdsville',-25.9,139.35],['Esperance',-33.86,121.89],['the dolphins at Monkey Mia',-25.79,113.72],['Lightning Ridge',-29.43,147.98],['the Big Golden Guitar',-31.09,150.93],['the dish at Parkes',-33,148.26],['Mount Isa',-20.73,139.49],['Port Arthur',-43.15,147.85],['the Gold Coast',-28,153.43],['Mount Panorama, Bathurst',-33.45,149.55],['the penguins on Phillip Island',-38.49,145.24],['Ballarat',-37.56,143.86],['Longreach',-23.44,144.25],['Cradle Mountain',-41.68,145.94],['Margaret River',-33.95,115.07],['Wave Rock',-32.44,118.9],['Ningaloo Reef',-21.93,113.95],['Port Lincoln',-34.73,135.86],
  ["Newcastle", -32.93, 151.78],
  ["Wollongong", -34.42, 150.89],
  ["Geelong", -38.15, 144.36],
  ["Launceston", -41.44, 147.14],
  ["Bendigo", -36.76, 144.28],
  ["Mildura", -34.19, 142.16],
  ["Mount Gambier", -37.83, 140.78],
  ["Port Augusta", -32.49, 137.77],
  ["Whyalla", -33.03, 137.58],
  ["Albany", -35.02, 117.88],
  ["Geraldton", -28.77, 114.61],
  ["Bunbury", -33.33, 115.64],
  ["Port Hedland", -20.31, 118.6],
  ["Karratha", -20.74, 116.85],
  ["Kununurra", -15.77, 128.74],
  ["Katherine", -14.47, 132.26],
  ["Tennant Creek", -19.65, 134.19],
  ["Rockhampton", -23.38, 150.51],
  ["Mackay", -21.14, 149.19],
  ["Bundaberg", -24.87, 152.35],
  ["Toowoomba", -27.56, 151.95],
  ["Noosa", -26.39, 153.09],
  ["Hervey Bay", -25.29, 152.84],
  ["Fraser Island, K'gari", -25.2, 153.1],
  ["Weipa", -12.63, 141.88],
  ["the Daintree Rainforest", -16.17, 145.42],
  ["Wagga Wagga", -35.11, 147.37],
  ["Albury", -36.08, 146.92],
  ["Thredbo", -36.5, 148.3],
  ["the Blue Mountains", -33.72, 150.31],
  ["Port Macquarie", -31.43, 152.91],
  ["Bourke", -30.09, 145.94],
  ["Jervis Bay", -35.05, 150.73],
  ["Wilsons Promontory", -39.03, 146.33],
  ["Shark Bay", -25.95, 113.7],
  ["Lake Eyre", -28.4, 137.3],
  ["Kalbarri", -27.71, 114.16],
  ["Ceduna", -32.13, 133.67],
  ["Charleville", -26.4, 146.24],
  ["the Big Lobster in Kingston", -36.83, 139.85]
];
const KX = Math.cos(27 * Math.PI / 180), km = (a, b, c, d) => { const r = Math.PI / 180, q = Math.sin((c - a) * r / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin((d - b) * r / 2) ** 2; return 12742 * Math.asin(Math.sqrt(q)) };
async function where(ps) {
  const N = opt.short ? 5 : 8, Q = deal('places', PLACES, N), Z = 25, ox = 260, oy = 74, XY = (la, lo) => [ox + (lo - 112) * KX * Z * 1.0, oy + (-9.5 - la) * Z]; ps.forEach(p => { p.bull = 0; p.km = 0 });
  await card('Where in Australia?', '', 'I name a place. You drop a pin on the map. Closer is better. Anyone who puts Perth in Queensland is walking home.');
  const map = (title, pins = [], ans) => { show('<canvas id="bd" class="full" width="1920" height="1080"></canvas>'); const c = document.querySelector('#bd').getContext('2d'); c.fillStyle = '#12607f'; c.fillRect(0, 0, 1920, 1080); c.fillStyle = '#1b7f9e'; for (let i = 0; i < 40; i++) rr(c, (i * 337) % 1920, (i * 191) % 1080, 60, 5, 2, '#ffffff18'); const P = a => { c.beginPath(); for (let i = 0; i < a.length; i += 2) c[i ? 'lineTo' : 'moveTo'](...XY(a[i + 1], a[i])) }; c.lineJoin = 'round'; for (const a of [OZ, TAS]) { P(a); c.closePath(); c.lineWidth = 22; c.strokeStyle = '#ffe2a0'; c.stroke(); c.fillStyle = '#d98a4a'; c.fill() } c.setLineDash([12, 12]); c.lineWidth = 4; c.strokeStyle = '#ffffff70'; for (const a of LINES) { P(a); c.stroke() } c.setLineDash([]);
    if (ans) { const [x, y] = XY(ans[1], ans[2]); for (const [p, a, d] of pins) { c.setLineDash([10, 10]); line(c, [XY(a[0], a[1]), [x, y]], p.color, 5); c.setLineDash([]) } for (const [r, f] of [[34, '#fff'], [25, '#e13f28'], [13, '#fff']]) circ(c, x, y, r, f) } for (const [p, a] of pins) { const [x, y] = XY(a[0], a[1]); poly(c, [[x - 13, y - 28], [x + 13, y - 28], [x, y]], p.color); at(c, x, y - 48, .6, 0, k => face(k, p)) }
    rr(c, 1236, 90, 470, ans ? 110 + pins.length * 78 : 330, 30, '#0b1626e8'); c.textAlign = 'left'; c.fillStyle = '#fff'; const words = title.split(' '); let l = '', yy = 170; c.font = `${ans ? 40 : 52}px Shrikhand`; for (const w of words) { if (c.measureText(l + w).width > 400) { c.fillText(l, 1270, yy); yy += 72; l = '' } l += w + ' ' } c.fillText(l, 1270, yy); if (ans) pins.forEach(([p, , d, k], i) => { const y = yy + 70 + i * 78; at(c, 1284, y, .5, 0, q => face(q, p)); c.textAlign = 'left'; c.fillStyle = '#fff'; c.font = '700 27px Figtree'; c.fillText(p.name, 1318, y + 6, 160); c.font = '500 23px Figtree'; c.fillStyle = '#ffffffb0'; c.fillText(`${Math.round(d)} km`, 1486, y + 6); c.textAlign = 'right'; c.fillStyle = '#ffcf33'; c.font = '700 34px Figtree'; c.fillText(`+${k}`, 1686, y + 8) }) };
  for (const [i, q] of Q.entries()) {
    const x2 = i === N - 1 ? 2 : 1; if (x2 > 1) await card('Last place', 'Double points'); const Q1 = `Where ${/quokkas|dolphins|penguins|Whitsundays|Apostles/.test(q[0]) ? 'are' : 'is'} ${q[0]}?`; map(Q1); bg(Q1); const a = await ask(ps, () => ({ v: 'map', prompt: Q1, oz: OZ, tas: TAS, lines: LINES }), secs(25), { done: 'Pinned', nag: false, check: (_, s) => Array.isArray(s) && s.length === 2 && s.every(Number.isFinite) ? '' : 'Tap the map first.' }); hush();
    const pins = [...a].filter(([, s]) => Array.isArray(s) && s.length === 2 && s.every(Number.isFinite)).map(([p, s]) => { const la = clamp(s[0], -45, -8), lo = clamp(s[1], 110, 156), d = km(la, lo, q[1], q[2]), k = (d < 80 ? 1000 : Math.round(Math.max(0, 900 * (1 - d / 1800)) / 10) * 10) * x2; if (d < 80) p.bull++; p.km += d; return [p, [la, lo], d, k] }).sort((x, y) => x[2] - y[2]);
    map(Q1, pins); sfx.drum(1.2); await sleep(1500); for (const [p, , d, k] of pins) { p.pts += k; tell([p], d < 80 ? 'Spot on' : `${Math.round(d)} km off`, `+${k}`) } map(q[0][0].toUpperCase() + q[0].slice(1), pins, q); if (pins[0]?.[2] < 80) { sfx.win(); party(60) } else sfx.good();
    await say(!pins.length ? 'Nobody? It is right there.' : pins[0][2] < 80 ? `${pins[0][0].name} is spot on.` : pins.length > 1 && pins.at(-1)[2] > 1500 ? `${pins.at(-1)[0].name} is ${Math.round(pins.at(-1)[2] / 100) * 100} kilometres away. That is a different holiday.` : `${pins[0][0].name} is closest.`); await sleep(1300); if (i % 3 === 2 && i < N - 1) await standings(ps);
  }
  const b = rank(ps, p => p.bull)[0]; return b.n ? [[b.p, `${b.n} spot on`]] : [];
}

// ==================== TRUE OR DROP ====================
const TF = [['A group of kangaroos is called a mob',1],['Wombats do cube shaped poo',1],['Australia is wider than the Moon',1],['Koalas are bears',0],['Vegemite was invented in New Zealand',0],['Canberra is the biggest city in Australia',0],['An octopus has three hearts',1],['Sharks have bones',0],['Lightning never strikes the same place twice',0],['Hawaiian pizza was invented in Hawaii',0],['The Harbour Bridge opened before the Opera House',1],['Male platypuses are venomous',1],['Koalas have fingerprints',1],['Christmas Island belongs to Australia',1],['There is a town in Queensland called 1770',1],['Australia once sent soldiers to fight emus',1],['Goldfish only remember things for three seconds',0],['Bats are blind',0],['Venus is the hottest planet in our solar system',1],['An over in cricket has six balls',1],['Penguins live in the wild in Australia',1],['A crocodile can poke its tongue out',0],['In taekwondo, chagi means punch',0],['Taekwondo comes from Japan',0],['Hana means one in Korean',1],['A taekwondo chest guard is called a hogu',1],['The Kukkiwon is in Seoul',1],['A head kick scores more than a punch in Olympic taekwondo',1],['Rudolph was made up for a department store',1],['Reindeer are real animals',1],['In the song, there are ten lords a-leaping',1],['Pavlova is named after a ballerina',1],['Tim Tams are named after a racehorse',1],['Perth is closer to Bali than to Sydney',1],['Darwin is the capital of Queensland',0],['Australia has more sheep than people',1],['Lake Eyre is always full of water',0],['Ned Kelly was a famous cricketer',0],['Cathy Freeman lit the cauldron at the Sydney Olympics',1],['Spiders are insects',0],['A day on Venus is longer than a year on Venus',1],['Antarctica is a desert',1],['Dolphins are fish',0],['Glass is made from sand',1],['Auckland is the capital of New Zealand',0],['A kookaburra is a kind of kingfisher',1],['Echidnas lay eggs',1],['The Wallabies play rugby league',0],['Phar Lap was a racing car',0],['A tomato is a fruit',1],['The first belt in taekwondo is yellow',0],['Poomsae means sparring',0],['Tasmania is further north than Sydney',0],['The Great Barrier Reef is off Western Australia',0],['Quokkas can be found on Rottnest Island',1],['Boxing Day is about boxing',0],['Bluey is a blue heeler',1],['The Melbourne Cup is run on a Saturday',0],['Hot cross buns are a Christmas food',0],['There are more than fifty cards in a full deck',1],
  ["The Statue of Liberty was a gift from France", 1],
  ["A group of crows is called a murder", 1],
  ["A baby echidna is called a puggle", 1],
  ["Emus can fly short distances", 0],
  ["The Sun is a star", 1],
  ["There are nine planets in our solar system", 0],
  ["A snail can have thousands of tiny teeth", 1],
  ["Bees can only sting once, whatever kind they are", 0],
  ["Honey can last for years without going off", 1],
  ["Humans have more bones as babies than as adults", 1],
  ["A penguin is a bird", 1],
  ["A whale is a fish", 0],
  ["Peanuts are a kind of bean family plant", 1],
  ["The colour orange was named after the fruit", 1],
  ["Tasmanian devils live only in zoos", 0],
  ["Melbourne was once the seat of Australia's parliament", 1],
  ["Australia has a pink lake", 1],
  ["The biggest state in Australia is Queensland", 0],
  ["Brisbane will host the Olympics in 2032", 1],
  ["Kangaroos are on the one dollar coin", 1],
  ["A quokka is a kind of bird", 0],
  ["Uluru is in Western Australia", 0],
  ["Sydney is the capital of New South Wales", 1],
  ["The Big Pineapple is in Queensland", 1],
  ["New Zealand is closer to Sydney than Perth is", 1],
  ["Bondi Beach is in Melbourne", 0],
  ["Milo was invented in Australia", 1],
  ["The Hills Hoist is a kind of dance", 0],
  ["Wi-Fi owes a lot to Australian scientists", 1],
  ["A platypus has a beak like a parrot", 0],
  ["The Grinch is green", 1],
  ["There are twelve days of Christmas in the song", 1],
  ["Christmas is in winter in Australia", 0],
  ["Boxing Day comes after Christmas Day", 1],
  ["Poom belts are for juniors", 1],
  ["Yeol means ten in Korean", 1],
  ["In sparring, you can grab and hold your opponent", 0],
  ["Dobok is the name for the taekwondo uniform", 1],
  ["Kihap is a kind of kick", 0],
  ["You bow when you enter the dojang", 1],
  ["A yellow belt outranks a blue belt", 0],
  ["Hot air rises", 1],
  ["Gold is magnetic", 0],
  ["Pluto is bigger than Earth", 0],
  ["The Pacific is the biggest ocean", 1],
  ["Spaghetti grows on trees", 0],
  ["Chocolate comes from a bean", 1],
  ["A cucumber is mostly water", 1],
  ["French fries were invented in Japan", 0],
  ["Cats have nine lives", 0],
  ["Dogs can smell better than people can", 1],
  ["An ant can lift more than its own weight", 1],
  ["Butterflies taste with their feet", 1],
  ["The Great Barrier Reef is made by living things", 1],
  ["Snakes have eyelids", 0],
  ["Owls can turn their heads right around in a full circle", 0],
  ["Flamingos are pink because of what they eat", 1],
  ["A leap year has 366 days", 1],
  ["A dozen is ten", 0],
  ["Zero is an even number", 1]
];
async function drop(ps) {
  ps.forEach(p => { p.in = {}; view(p, { v: 'plat', btns: [['Shove', '#ffcf33', { b: 1 }]], msg: 'Stand on True or False. Shoving is allowed.' }) }); await card('True or Drop', '', 'True on the left. False on the right. Wrong side, and the floor goes. You are allowed to push.'); const all = deal('tf', TF, Math.min(TF.length, 36)); let qi = 0;
  return outlast(ps, opt.short ? 2 : 3, n => `${n} time${n > 1 ? 's' : ''} last standing`, async (gone, win) => {
    const S = new Map(ps.map((p, i) => [p, { x: 960 + (i - (ps.length - 1) / 2) * 120, y: 800, vx: 0, vy: 0, d: i % 2 ? 1 : -1, on: p.on, out: 0, cd: 0, sh: 0 }])), al = () => [...S].filter(([, s]) => s.on && !s.out), pop = pops(); let clk = 0, end = 0, n = 0, q = null, until = 0, ph = 'gap', nx = 1, tl = 0, fl = 0, wide = [];
    const ask1 = t => { q = all[qi++ % all.length]; n++; ph = 'go'; until = t + Math.max(5.5, 10 - n * .5); bg(q[0]); sfx.whoosh(); tl = 99 };
    await loop(200, (dt, t) => {
      clk = t; if (end) { for (const [, s] of S) if (s.out) { s.vy += 2600 * dt; s.y += s.vy * dt } return t > end + 1.8 }
      if (ph === 'gap' && t > nx) ask1(t); if (ph === 'go') { const l = Math.ceil(until - t); if (l < tl) { tl = l; if (l <= 3) sfx.tick() } if (t > until) { ph = 'drop'; fl = t + 1; hush(); const L = al(), bad = L.filter(([, s]) => (s.x < 960 ? 1 : 0) !== q[1]), ok = L.filter(e => !bad.includes(e)); wide = [q[1] ? 1 : 0]; sfx.slam(); juice.shake(16); if (bad.length === L.length) pop.add(960, 460, 'All wrong! Everybody stays.', '#ffcf33'), wide = []; else { for (const [p, s] of bad) { s.out = 1; s.vy = -200; gone(p, al().map(e => e[0])) } for (const [p] of ok) p.pts += 40; if (bad.length) sfx.ooh() } } }
      for (const [p, s] of S) { if (!s.on) continue; if (s.out) { s.vy += 2600 * dt; s.y += s.vy * dt; continue } s.cd = Math.max(0, s.cd - dt); s.sh = Math.max(0, s.sh - dt); const ix = ph === 'drop' ? 0 : clamp((p.in.sx || 0) * 1.25, -1, 1); if (Math.abs(ix) > .2) s.d = Math.sign(ix); s.vx += ((Math.abs(ix) > .2 ? ix * 520 : 0) - s.vx) * Math.min(1, dt * (s.hit > t ? 2 : 11)); s.x = clamp(s.x + s.vx * dt, 170, 1750); if (p.in.b) { p.in.b = 0; if (!s.cd && ph !== 'drop') { s.cd = 1.4; s.sh = .25; sfx.throw(); for (const [z, o] of al()) if (z !== p && (o.x - s.x) * s.d > -20 && (o.x - s.x) * s.d < 170) { o.vx = s.d * 1050; o.hit = t + .45; sfx.slam(); hit(z, '#ffffff', 60) } } } }
      { const L = al(); for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i][1], b = L[j][1], d = b.x - a.x, m = ps.length > 6 ? 62 : 92; if (Math.abs(d) < m) { const o = (m - Math.abs(d)) * Math.min(1, dt * 9) * (Math.sign(d) || (i % 2 ? 1 : -1)); a.x = clamp(a.x - o / 2, 170, 1750); b.x = clamp(b.x + o / 2, 170, 1750) } } }
      if (ph === 'drop' && t > fl + 1.2) { ph = 'gap'; nx = t + .3; wide = []; const A = al(); if (A.length < 2 && (ps.length > 1 || !A.length)) { end = t; win(A[0]?.[0]) } else if (n >= 14) { end = t; A.forEach(([p]) => { p.pts += 150 }); pop.add(960, 460, 'Too clever. Call it a draw.', '#ffcf33'); win() } }
    }, c => {
      const g = c.createLinearGradient(0, 0, 0, 1080); g.addColorStop(0, '#1b1440'); g.addColorStop(1, '#3d2a6b'); c.fillStyle = g; c.fillRect(0, 0, 1920, 1080); for (const [i, x, w, f, nme] of [[1, 120, 830, '#3f9b46', 'True'], [0, 970, 830, '#e13f28', 'False']]) { const o = wide.length && wide[0] !== i, k = o ? Math.min(1, (clk - fl + 1) * 4) : 0; if (o) c.fillStyle = '#07182b', c.fillRect(x, 800, w, 280); at(c, x + (i ? 0 : w), 800, 1, (i ? 1 : -1) * k * 1.35, q => { rr(q, i ? 0 : -w, 0, w, 54, 10, '#07182b'); rr(q, i ? 0 : -w, 0, w, 40, 10, f) }); c.globalAlpha = o ? .3 : 1; label(c, nme, x + w / 2, 960, 120, '#fff'); c.globalAlpha = 1 }
      if (q) { rr(c, 210, 110, 1500, 250, 34, '#0b1626e0'); c.font = '700 66px Figtree'; c.textAlign = 'center'; c.fillStyle = '#fff'; const L = ['']; for (const w of q[0].split(' ')) c.measureText(L.at(-1) + w).width > 1360 ? L.push(w + ' ') : L[L.length - 1] += w + ' '; L.forEach((l, i) => c.fillText(l.trim(), 960, 258 + (i - (L.length - 1) / 2) * 82)); if (ph === 'go') { rr(c, 260, 386, 1400, 16, 8, '#ffffff22'); rr(c, 260, 386, 1400 * clamp((until - clk) / 10, 0, 1), 16, 8, until - clk < 3 ? '#ff5a3c' : '#ffcf33') } else if (ph === 'drop') label(c, q[1] ? 'True!' : 'False!', 960, 470, 90, q[1] ? '#7ddc7a' : '#ff8a6a') }
      for (const [p, s] of S) if (s.on && s.y < 1300) { guy(c, p, s.x, s.y, .95, s.d, s.out ? 'hurt' : s.sh ? 'punch' : Math.abs(s.vx) > 60 ? 'walk' : 'idle', clk); label(c, p.name, s.x, s.y - 205, 28) } pop.draw(c); if (!q) label(c, 'Ready...', 960, 420, 110);
    }, false);
  });
}

// ==================== WHO AM I? ====================
const WHO = [
  [['Magpie'],'I sing beautifully in the morning','I remember faces for years','I am black and white','Spring makes me cranky','People wear helmets with cable ties because of me'],
  [['Vegemite'],'I have been around since 1923','I am made from yeast','I am very salty','Tourists use far too much of me','I live on toast'],
  [['Santa','Santa Claus','Father Christmas','Saint Nick'],'I have a very long list','I employ a lot of small people','I only work one night a year','I wear red','I come down the chimney'],
  [['Uluru','Ayers Rock'],'Most of me is underground','The Anangu people are my traditional owners','You cannot climb me any more','I change colour at sunset','I am a giant red rock'],
  [['Platypus'],'Scientists first thought I was fake','I am on the twenty cent coin','I am a mammal, but I lay eggs','I have webbed feet','I have a bill like a duck'],
  [['Pavlova','Pav'],'Australia and New Zealand fight over me','I am named after a ballerina','I am mostly egg white and sugar','I am crunchy outside and soft inside','I am covered in cream and fruit'],
  [['Sydney Opera House','Opera House'],'A Danish man designed me','I cost far more than planned','I opened in 1973','I have big white sails','I am next to the Harbour Bridge'],
  [['Thongs','Flip flops','Thong'],'I am terrible for running','I come in pairs','I make a slapping noise','I cost about five dollars','You wear me to the beach'],
  [['Crocodile','Croc','Saltwater crocodile'],'My family was around with the dinosaurs','I cannot poke my tongue out','I can go months without eating','I live up north','See you later, not alligator'],
  [['Boomerang'],'I am thousands of years old','I am usually made of wood','I am curved','I fly','I come back'],
  [['Ned Kelly','Kelly'],'I was born in Victoria','I had a gang','I was caught at Glenrowan','I was a bushranger','I wore a metal helmet'],
  [['Koala'],'I sleep up to twenty hours a day','I have fingerprints','I am very picky about food','I live in gum trees','People wrongly call me a bear'],
  [['Bluey'],'I never stop playing games','I live in Brisbane','My dad is called Bandit','I have a sister called Bingo','I am a blue heeler on TV'],
  [['Barbecue','BBQ','Barbie'],'I have been around since fire','I might run on gas','I come out in summer','Dads stand around me with tongs','I cook snags'],
  [['Rudolph','Rudolf','Rudolph the red nosed reindeer'],'I was invented in 1939','I was left out of games','I have a famous song','I pull something heavy once a year','My nose is red'],
  [['Christmas tree','Tree'],'The tradition of me started in Germany','I might be plastic','Cats love to climb me','I have a star on top','Presents go under me'],
  [['Toilet','Dunny','Loo'],'Everybody uses me','I am in every house','I have a seat, but I am not a chair','I get flushed','In Australia I am called a dunny'],
  [['Moon','The moon'],'I have no weather','I pull the oceans around','Twelve people have walked on me','I change shape every month','I come out at night'],
  [['Trampoline'],'I have springs','I am often in a backyard','I usually have a net','Kids fall off me','You bounce on me'],
  [['Sydney Harbour Bridge','Harbour Bridge'],'I am held together by six million rivets','I opened in 1932','People climb me for fun','My nickname is the Coathanger','I get covered in fireworks at New Year'],
  [['Mosquito','Mozzie','Mosquitoes'],'Only the females of my kind bite','I love still water','I am very small','You hear me when you are trying to sleep','I drink your blood'],
  [['Lamington'],'I am named after a man who ran Queensland','I am a square','I am sponge inside','I am dipped in chocolate','I am covered in coconut'],
  [['Emu'],'My chicks have stripes','My dad sat on the egg','I am on the coat of arms','I cannot fly','I once won a war against the army'],
  [['Shark'],'I have no bones','I have been around longer than trees','I lose thousands of teeth','I have a famous film with scary music','Swimmers do not like my fin'],
  [['Black belt','Belt'],'I take years to get','I have stripes called dans','I start out stiff','I go around your waist','In taekwondo, everyone wants me'],
  [['Sunscreen','Sunblock'],'I come in a tube','I do not like being forgotten','I get rubbed in','Slip, slop, slap','I stop you getting burnt'],
  [['Seagull','Gull'],'I can drink salt water','I hang around the beach','I am very loud','I am white and grey','I want your hot chips'],
  [['Kangaroo','Roo'],'I cannot walk backwards easily','I box','My baby starts out the size of a jelly bean','I have a pouch','I hop'],
  [['Cricket','Cricket ball','Test cricket'],'I can take five days','There is a break for tea','There are eleven on each side','Australia and England play me for the Ashes','I have bats, balls and wickets'],
  [['Baz','Ibis','Bin chicken','White ibis'],'I have a very long beak','I used to live in wetlands','I love a park','I eat from the rubbish','I am hosting this game'],
  [["Wombat"], "I can weigh as much as a big dog", "I dig very good holes", "My pouch faces backwards", "I look like a small furry barrel", "My poo is shaped like a cube"],
  [["Echidna"], "I have no teeth", "My baby is called a puggle", "I eat ants", "I lay eggs", "I am covered in spikes"],
  [["Snowman"], "I do not last long", "I have no legs", "I hate summer", "Kids make me", "I might have a carrot for a nose"],
  [["Umbrella", "Brolly"], "I spend most of my life closed", "I get left on trains", "I turn inside out in the wind", "You need me in Melbourne", "I keep the rain off"],
  [["Fridge", "Refrigerator"], "I hum all day", "There is a light inside me", "I am covered in magnets", "People open me when they are bored", "I keep your food cold"],
  [["Banana"], "I come in a bunch", "I bruise easily", "Monkeys like me in cartoons", "You peel me", "There is a giant one of me in Coffs Harbour"],
  [["Dishwasher"], "Everyone thinks they load me the best way", "I need a tablet", "I beep when I am done", "I get things clean", "You put dirty plates in me"],
  [["Clothes line", "Hills Hoist"], "I have been swung on by many kids", "I live in the backyard", "I spin", "I hold pegs", "I dry your washing"],
  [["Pizza"], "I am from Italy", "People fight over whether pineapple belongs on me", "I am round but come in a square box", "I get delivered", "I am cut into slices"],
  [["Penguin"], "I cannot fly", "I look dressed for a wedding", "Some of my family live on Phillip Island", "I waddle", "I love the snow and fish"],
  [["Surfboard"], "I need wax", "I have fins", "I have a leg rope", "Sharks sometimes bite me", "You ride me on waves"],
  [["Giraffe"], "I only sleep a little each day", "My tongue is very long and dark", "I have spots", "I eat from tall trees", "I have a very long neck"],
  [["Octopus"], "I have three hearts", "I am very clever", "I can change colour", "I squirt ink", "I have eight arms"],
  [["Elf", "Elves"], "I am very small", "I have pointy ears", "I live somewhere cold", "I work all year for one night", "I make toys for Santa"],
  [["Christmas cracker", "Cracker", "Bonbon"], "It takes two people to use me", "I am full of rubbish", "I have a bad joke inside", "You wear part of me on your head", "I go bang"],
  [["Sunglasses", "Sunnies"], "I get lost all the time", "I sit on your face", "I make you look cool", "I am dark", "I protect your eyes from the sun"],
  [["Teacher"], "I have eyes in the back of my head", "I drink a lot of coffee", "I get long holidays", "I write on boards", "I give you homework"],
  [["Football", "Footy", "AFL ball"], "I am not round", "I am made of leather or rubber", "Four posts wait for me", "I get kicked all winter", "I am used in the AFL"],
  [["Kite"], "I have a tail", "I need wind", "I live on the end of a string", "I get stuck in trees", "You fly me at the beach"],
  [["Mirror"], "I have no face of my own", "I am usually on a wall", "I swap left and right", "Breaking me is bad luck", "You see yourself in me"],
  [["Dentist"], "People are scared of me", "I wear a mask", "I ask questions when you cannot answer", "My chair leans back", "I look at your teeth"],
  [["Snail"], "I am very slow", "I leave a trail", "I like the rain", "Some French people eat me", "I carry my house on my back"],
  [["Volcano"], "I can sleep for hundreds of years", "I am a kind of mountain", "I smoke", "I make new land", "Lava comes out of me"],
  [["Cockatoo", "Sulphur crested cockatoo"], "I can live as long as a person", "I am very loud", "I open wheelie bins in Sydney", "I am white", "I have a yellow crest on my head"]
];
async function who(ps) {
  const N = opt.short ? 4 : 7, Q = deal('who', WHO, N), P = [1000, 800, 600, 400, 200]; ps.forEach(p => { p.early = 0 }); await card('Who Am I?', 'Five clues. The first one is hard.', 'I give you clues, one at a time. Guess early for more points. Get it wrong and you wait for the next clue.');
  for (const [i, [A, ...cl]] of Q.entries()) {
    const got = new Map(), wrong = new Map(), x2 = i === N - 1 ? 2 : 1; if (x2 > 1) await card('Last one', 'Double points');
    const draw = (k, end) => show(`<div class="who5"><ol>${cl.map((t, j) => `<li class="${j > k ? 'off' : j === k && !end ? 'new' : ''}">${j > k ? '' : esc(t)}</li>`).join('')}</ol><div><p class="fz">${end ? 'I am' : 'Worth'}</p><h1>${end ? esc(A[0]) : P[k] * x2}</h1>${ps.map(p => `<div class="gs ${got.has(p) ? 'ok' : ''}">${mug(p)}<span>${got.has(p) ? `Got it, +${got.get(p)}` : wrong.has(p) ? esc(wrong.get(p)) : 'Thinking'}</span></div>`).join('')}</div></div>`);
    let k = 0; for (; k < 5; k++) { const L = ps.filter(p => !got.has(p) && p.on); if (!L.length) break; draw(k); bg(cl[k]); const a = await ask(L, () => ({ v: 'text', prompt: cl[k], max: 34, ph: 'Who am I?', btn: 'Guess', skip: k < 4 ? 'Wait for another clue' : '' }), secs(k ? 14 : 17), { done: 'Locked in', msg: 'Hang on.', nag: false, tune: 'tense' }); hush(); let good = 0; for (const [p, s] of a) { const v = text(s, 34).trim(); if (!v) continue; if (A.some(z => near(v, z))) { got.set(p, P[k] * x2); p.pts += P[k] * x2; if (!k) p.early++; good++; tell([p], 'You got it', 'Say nothing.') } else { wrong.set(p, v); hit(p, '#e13f28', 90) } } good ? sfx.good() : sfx.tick(); draw(k); await sleep(good ? 1300 : 900) }
    draw(Math.min(4, k), 1); if (got.size) { sfx.win(); party(30) } else sfx.bad(); await say(got.size ? `It was ${A[0]}. ${[...got.keys()][0].name} got it first.` : `It was ${A[0]}. Nobody. I practically told you.`); await sleep(1100); if (i % 3 === 2 && i < N - 1) await standings(ps);
  }
  const b = rank(ps, p => p.early)[0]; return b.n ? [[b.p, 'Got one on the first clue']] : [];
}

// ==================== THE PRAWN DROP ====================
async function prawns(ps) {
  const N = opt.short ? 5 : 8, Q = deal('trivia', TRIVIA, N); ps.forEach(p => { p.pr = 20; p.pts = 0; p.low = 0 }); await card('The Prawn Drop', '20 prawns each', 'You have twenty prawns. Spread them over the answers. Wrong answers fall in the pool, prawns and all. One answer always has to stay empty.');
  for (const [i, [q, right, wrong]] of Q.entries()) {
    if (i) ps.forEach(p => { p.pr += p.pr ? 4 : 6 }); const last = i === N - 1, o = shuffle([right, ...shuffle(wrong).slice(0, i < N - 2 ? 3 : 2)]), put = new Map(), gone = new Set(); if (last) await card('Last question', 'Prawns you save are doubled');
    const draw = f => show(`<p class="sub">Question ${i + 1} of ${N}. ${ps.map(p => `${tag(p)} ${p.pr}`).join(' ')}</p><h2 class="q">${esc(q)}</h2><div class="grid ${f ? 'still' : ''}">${o.map((x, j) => `<div class="a ${gone.has(j) ? 'fell' : f === 2 && x === right ? 'yes' : ''}" style="--c:${LET[j][0]};--k:${LET[j][1]}">${esc(x)}${f ? `<span class="who">${ps.filter(p => put.get(p)?.[j]).map(p => `${tag(p)} ${put.get(p)[j]}`).join(' ')}</span>` : ''}</div>`).join('')}</div>`); draw(0); bg(q);
    const okay = (p, s) => Array.isArray(s) && s.length === o.length && s.every(x => Number.isInteger(x) && x >= 0) && s.reduce((a, b) => a + b, 0) <= p.pr && s.some(x => !x), a = await ask(ps, p => ({ v: 'drop', prompt: q, n: p.pr, opts: o.map((l, j) => ({ l, c: LET[j][0], k: LET[j][1] })) }), secs(35), { done: 'Prawns down', msg: 'Fingers crossed.', nag: false, check: (p, s) => okay(p, s) ? '' : 'Leave at least one answer empty.' }); hush();
    for (const p of ps) put.set(p, okay(p, a.get(p)) ? a.get(p) : o.map(() => 0)); draw(1); await sleep(1300); const ri = o.indexOf(right); for (const j of shuffle(o.map((_, j) => j).filter(j => j !== ri)).sort((x, y) => ps.reduce((n, p) => n + put.get(p)[x] - put.get(p)[y], 0))) { sfx.drum(.7); await sleep(1000); gone.add(j); draw(1); sfx.splash(); const n = ps.reduce((s, p) => s + put.get(p)[j], 0); if (n > 9) { sfx.ooh(); juice.shake(14) } for (const p of ps) if (put.get(p)[j]) hit(p, '#e13f28', 120); await sleep(500) }
    draw(2); sfx.good(); for (const p of ps) { const was = p.pr; p.pr = put.get(p)[ri]; if (last) p.pr *= 2; p.pts = p.pr * 50; if (!p.pr) p.low++; tell([p], p.pr ? `${p.pr} prawns left` : 'No prawns', p.pr ? (put.get(p)[ri] === was ? 'Did not lose a single one.' : 'Could be worse.') : last ? 'Not one.' : 'You get a few back for the next one.') } const z = ps.filter(p => !p.pr); await say(z.length === ps.length ? 'Not a single prawn. The seagulls are thrilled.' : z.length ? `${z[0].name} has lost every prawn.` : `It is ${right}.`); await sleep(1200); if (i % 3 === 2 && !last) await standings(ps);
  }
  const b = rank(ps, p => p.pr)[0]; return b.n ? [[b.p, `${b.n} prawns`]] : [];
}

// ==================== PUT IT IN ORDER ====================
const ORD = [
  ['Oldest first',['The Sydney Harbour Bridge opens','The Sydney Opera House opens','The Sydney Olympics','The first iPhone'],[1932,1973,2000,2007]],
  ['Oldest first',['Vegemite goes on sale','Tim Tams go on sale','Crocodile Dundee comes out','Bluey starts on TV'],[1923,1964,1986,2018]],
  ['Oldest Christmas film first',['Home Alone','The Grinch, with Jim Carrey','Elf','Arthur Christmas'],[1990,2000,2003,2011]],
  ['Oldest film first',['Babe','Shrek','Finding Nemo','Frozen'],[1995,2001,2003,2013]],
  ['Oldest first',['Neighbours starts','Home and Away starts','The Wiggles start','Kath and Kim starts'],[1985,1988,1991,2002]],
  ['Oldest first',['The Kukkiwon opens','Taekwondo is a demonstration at Seoul','Taekwondo is a full medal sport','The Paris Olympics'],[1972,1988,2000,2024]],
  ['Oldest first',['The telephone','The Wright brothers fly','Penicillin is discovered','People walk on the Moon'],[1876,1903,1928,1969]],
  ['Oldest first',['YouTube starts','The first iPhone','Instagram starts','Pokemon Go comes out'],[2005,2007,2010,2016]],
  ['Oldest first',['The Titanic sinks','Phar Lap wins the Melbourne Cup','The Second World War ends','TV starts in Australia'],[1912,1930,1945,1956]],
  ['Oldest first',['The modern Lego brick','The Rubik\'s Cube','The Game Boy','The Nintendo Switch'],[1958,1974,1989,2017]],
  ['Oldest film first',['Star Wars','E.T.','Jurassic Park','The first Harry Potter film'],[1977,1982,1993,2001]],
  ['Oldest first',['The first Harry Potter book','Facebook starts','Minecraft is fully released','Fortnite comes out'],[1997,2004,2011,2017]],
  ['Oldest first',['Australia becomes a federation','Parliament moves to Canberra','Dollars replace pounds','The new Parliament House opens'],[1901,1927,1966,1988]],
  ['Oldest first',['Cathy Freeman wins gold in Sydney','Steven Bradbury wins gold','Ash Barty wins the Australian Open','The Matildas make a World Cup semi final'],[2000,2002,2022,2023]],
  ['Smallest to biggest',['Blowfly','Quokka','Red kangaroo','Saltwater crocodile'],['tiny','cat sized','taller than you','a car']],
  ['Closest to the Sun first',['Mercury','Earth','Mars','Jupiter'],['1st','3rd','4th','5th']],
  ['Furthest north first',['Darwin','Brisbane','Sydney','Hobart'],['Top End','Queensland','New South Wales','Tasmania']],
  ['Furthest west first',['Perth','Adelaide','Melbourne','Brisbane'],['WA','SA','Vic','Qld']],
  ['Korean numbers, one to four',['Hana','Dul','Set','Net'],[1,2,3,4]],
  ['First belt to last',['White','Yellow','Blue','Black'],['beginner','early on','getting good','boss']],
  ['Fastest to slowest',['Cheetah','Red kangaroo','Usain Bolt','Garden snail'],['110 km/h','70 km/h','44 km/h','not even 1 km/h']],
  ['The song, day one to day four',['Partridge','Turtle doves','French hens','Calling birds'],[1,2,3,4]],
  ['Oldest invention first',['The wheel','The printing press','The light bulb','Wifi'],['ancient','1400s','1800s','1900s']],
  ['Shortest to longest',['A cricket pitch','An Olympic pool','A lap of a running track','The Harbour Bridge'],['20 m','50 m','400 m','1149 m']],
  ['Fewest legs first',['Snake','Magpie','Dingo','Ant'],[0,2,4,6]],
  ['Fewest players on the field first',['Basketball','Netball','Cricket','Aussie Rules'],[5,7,11,18]],
  ["Oldest first", ["The pyramids at Giza", "The Great Fire of London", "The Titanic sinks", "The Moon landing"], ["ancient", "1666", "1912", "1969"]],
  ["Oldest first", ["Captain Cook reaches Botany Bay", "The First Fleet arrives", "The gold rush starts in Bathurst", "Ned Kelly's last stand"], ["1770", "1788", "1851", "1880"]],
  ["Oldest film first", ["Snow White", "The Lion King", "Moana", "Encanto"], ["1937", "1994", "2016", "2021"]],
  ["Oldest film first", ["Toy Story", "Monsters, Inc.", "Up", "Inside Out"], ["1995", "2001", "2009", "2015"]],
  ["Oldest first", ["Google starts", "Facebook starts", "Snapchat starts", "TikTok goes worldwide"], ["1998", "2004", "2011", "2017"]],
  ["Olympics, oldest first", ["Beijing", "London", "Rio", "Tokyo"], ["2008", "2012", "2016", "2021"]],
  ["Olympics, oldest first", ["Seoul", "Barcelona", "Atlanta", "Sydney"], ["1988", "1992", "1996", "2000"]],
  ["Smallest to biggest", ["Ant", "Mouse", "Dog", "Cow"], ["tiny", "small", "medium", "large"]],
  ["Smallest to biggest", ["Golf ball", "Tennis ball", "Netball", "Beach ball"], ["4 cm", "7 cm", "22 cm", "bigger"]],
  ["Smallest to biggest planet", ["Mercury", "Mars", "Earth", "Jupiter"], ["smallest", "half Earth", "home", "huge"]],
  ["Fewest people to most", ["Hobart", "Adelaide", "Perth", "Sydney"], ["under a million", "1.4 million", "2 million", "over 5 million"]],
  ["Lightest to heaviest", ["Feather", "Apple", "Brick", "Car"], ["nothing", "150 g", "3 kg", "a tonne or more"]],
  ["Slowest to fastest", ["Walking", "A bike", "A car on the highway", "A plane"], ["5 km/h", "20 km/h", "110 km/h", "900 km/h"]],
  ["In the day, first to last", ["Breakfast", "Lunch", "Dinner", "Midnight snack"], ["7 am", "noon", "6 pm", "12 am"]],
  ["Shortest to longest", ["A minute", "An hour", "A day", "A fortnight"], ["60 seconds", "60 minutes", "24 hours", "14 days"]],
  ["Coins, smallest amount first", ["Five cents", "Twenty cents", "Fifty cents", "Two dollars"], ["5c", "20c", "50c", "$2"]],
  ["Alphabet order", ["Emu", "Koala", "Platypus", "Wombat"], ["E", "K", "P", "W"]],
  ["Furthest south to furthest north", ["Hobart", "Melbourne", "Brisbane", "Cairns"], ["Tas", "Vic", "Qld", "far north Qld"]],
  ["Korean numbers, five to eight", ["Daseot", "Yeoseot", "Ilgop", "Yeodeol"], ["5", "6", "7", "8"]],
  ["Patterns, first to last", ["Taegeuk Il Jang", "Taegeuk Sam Jang", "Taegeuk Pal Jang", "Koryo"], ["1st", "3rd", "8th", "black belt"]],
  ["Santa's night, first to last", ["Load the sleigh", "Land on the roof", "Down the chimney", "Eat the biscuits"], ["home", "arrive", "squeeze", "yum"]],
  ["Making a snag in bread", ["Light the barbie", "Cook the snag", "Put it in bread", "Add sauce"], ["fire", "sizzle", "wrap", "done"]],
  ["Coldest to hottest", ["Ice block", "Pool water", "Your body", "A cup of tea"], ["0", "25", "37", "70 or so"]]
];
async function inorder(ps) {
  const N = opt.short ? 5 : 8, Q = deal('inorder', ORD, N); ps.forEach(p => { p.perf = 0 }); await card('Put It in Order', '', 'Four things, all mixed up. Tap them into the right order. Get all four and you get a bonus. Fastest perfect one gets even more.');
  for (const [i, [q, right, tagl]] of Q.entries()) {
    const x2 = i === N - 1 ? 2 : 1; if (x2 > 1) await card('Last one', 'Double points'); let o = shuffle(right); if (o.every((x, j) => x === right[j])) o = [o[2], o[0], o[3], o[1]]; const when = new Map(), t0 = Date.now(); show(`<p class="sub">${i + 1} of ${N}</p><h2 class="q">${esc(q)}</h2><div class="grid">${o.map((x, j) => `<div class="a" style="--c:${LET[j][0]};--k:${LET[j][1]}">${esc(x)}</div>`).join('')}</div>`); bg(q);
    const a = await ask(ps, () => ({ v: 'order', prompt: q, hint: 'Tap them in order, first to last.', opts: o }), secs(35), { done: 'Locked in', nag: false, check: (p, s) => { if (!(Array.isArray(s) && s.length === 4 && new Set(s.map(Number)).size === 4 && s.every(x => o[x]))) return 'Tap all four.'; when.set(p, Date.now() - t0); return '' } }); hush(); const res = new Map([...a].map(([p, s]) => [p, s.map((x, j) => o[x] === right[j])]));
    const draw = k => show(`<h2 class="vs">${esc(q)}</h2><div class="line4">${right.map((x, j) => `<div class="${j < k ? 'on' : ''}" style="--c:${LET[j][0]};--k:${LET[j][1]}"><b>${j + 1}</b><h3>${j < k ? esc(x) : ''}</h3><small>${j < k ? esc(tagl[j]) : ''}</small><span class="who">${j < k ? [...res].filter(e => e[1][j]).map(e => tag(e[0])).join('') : ''}</span></div>`).join('')}</div>`); for (let k = 0; k <= 4; k++) { draw(k); if (k) sfx.get(); await sleep(k ? 900 : 500) }
    const perf = [...res].filter(e => e[1].every(Boolean)).map(e => e[0]).sort((x, y) => when.get(x) - when.get(y)); for (const [p, r] of res) { const n = r.filter(Boolean).length, k = (n * 100 + (n === 4 ? 400 + (perf[0] === p ? 200 : 0) : 0)) * x2; p.pts += k; if (n === 4) p.perf++; tell([p], n === 4 ? 'Perfect' : `${n} in the right spot`, `+${k}`) } perf.length ? (sfx.win(), party(30)) : sfx.bad(); await say(perf.length === ps.length && ps.length > 1 ? 'All of you? Fine. Harder one next.' : perf.length ? `${perf[0].name} nailed it.` : 'Nobody got all four.'); await sleep(900); if (i % 3 === 2 && i < N - 1) await standings(ps);
  }
  const b = rank(ps, p => p.perf)[0]; return b.n ? [[b.p, `${b.n} perfect`]] : [];
}
const g = (id, name, min, c, sky, songs, run, tag, how) => ({ id, kind: 'quiz', name, min, c, k: '#fff', sky, songs, run, tag, how, nu: 1 });
export const QUIZ = [
  g('drop', 'True or Drop', 2, '#6b3fa0', 'plum', 'party', drop, 'Wrong side, and the floor goes', 'Run to True or False before time is up. If you are wrong, you fall. Shoving people is allowed.'),
  g('where', 'Where in Australia?', 1, '#d9702c', 'blue', 'calm', where, 'Drop a pin on the map', 'You get the name of a place. Tap where you think it is on the map. The closer you are, the more you score.'),
  g('who', 'Who Am I?', 1, '#1c5a3a', 'green', 'sneaky', who, 'Five clues, hard to easy', 'Clues come one at a time and get easier. Guess early for more points, but a wrong guess means waiting for the next clue.'),
  g('prawns', 'The Prawn Drop', 1, '#e8622c', 'dusk', 'calm', prawns, 'Spread your prawns, lose your prawns', 'You start with 20 prawns. Spread them over the answers. Whatever is on a wrong answer is gone.'),
  g('inorder', 'Put It in Order', 1, '#1f6fc9', 'blue', 'calm', inorder, 'What came first?', 'Four things, all mixed up. Tap them into the right order. A perfect order gets a big bonus.')
];
