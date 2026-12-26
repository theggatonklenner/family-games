// The cast of Floppy Fighters. Shared by the TV (3D) and the phones (little portraits).
import { circ, el, rr, poly, line } from './art.js?v=38';
const K = '#161a17';
// c: four outfits to pick from. a: second colour. sp speed, ju jump, pw punch, ki kick, gr grip, hp toughness
export const CAST = [
  { id: 'prawn', n: 'Big Prawn', d: 'Fast on his many feet', c: ['#ff7a4d', '#f0567a', '#4d9de0', '#d9d4c7'], a: '#ffd2ba', sp: 1.12 },
  { id: 'croc', n: 'Croc', d: 'Punches harder', c: ['#4f9d45', '#2f7f86', '#a8a03a', '#8a5fb5'], a: '#d8e6a4', pw: 1.18 },
  { id: 'maggie', n: 'Magpie', d: 'Jumps higher', c: ['#23282b', '#3a3f7a', '#6e2f3c', '#8c8f94'], a: '#ffffff', ju: 1.14 },
  { id: 'roo', n: 'Boxing Roo', d: 'Kicks harder', c: ['#b9743f', '#8a8f98', '#d79a4b', '#7a4636'], a: '#f1d9b5', ki: 1.2 },
  { id: 'koala', n: 'Koala', d: 'Never lets go', c: ['#8d98a3', '#b58d6b', '#6b7fa8', '#d9d4c7'], a: '#eef1f3', gr: 1.6 },
  { id: 'shark', n: 'Sharky', d: 'Takes more hits', c: ['#5c7f9c', '#37506b', '#7fa7a3', '#c9ccd1'], a: '#f1f5f7', hp: 1.15 },
  { id: 'belt', n: 'Black Belt', d: 'Kicks harder', c: ['#f6f4ee', '#bcd3ea', '#f2c9c4', '#3a3f45'], a: '#f0c39a', ki: 1.2 },
  { id: 'tradie', n: 'Tradie', d: 'Punches harder', c: ['#ff9a1f', '#d6e82a', '#e24b3a', '#3e7bc4'], a: '#e8b48c', pw: 1.18 },
  { id: 'nan', n: 'Nan', d: 'Tougher than you', c: ['#c779b8', '#78a7d1', '#8fbf7a', '#e5b94f'], a: '#f0c7a6', hp: 1.15 },
  { id: 'gnome', n: 'Garden Gnome', d: 'Fast little legs', c: ['#2f6fb8', '#3f8a4a', '#7a4aa0', '#c0432f'], a: '#f0c39a', sp: 1.12 },
  { id: 'snag', n: 'The Snag', d: 'Slips out of holds', c: ['#b5603a', '#8a3f2c', '#d98a5a', '#5b2f24'], a: '#ffcf33', slip: 1.7 },
  { id: 'pav', n: 'Pavlova', d: 'Floats a bit', c: ['#fbf3e4', '#ffd9e3', '#ffe9ae', '#d8c5f0'], a: '#e13f28', ju: 1.14 },
];
const eyes = (c, y = -4, g = 13, r = 6) => { for (const s of [-1, 1]) { circ(c, s * g, y, r + 4, '#fff'); circ(c, s * g + 1, y + 1, r - 1, K) } };
/** Portrait in a circle of radius 44 */
export function portrait(c, i, skin = 0) {
  const h = CAST[i] || CAST[0], m = h.c[skin] || h.c[0], a = h.a, dark = m === '#3a3f45';
  switch (h.id) {
    case 'prawn': for (const s of [-1, 1]) { c.strokeStyle = m; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); c.moveTo(s * 10, -28); c.quadraticCurveTo(s * 20, -66, s * 46, -52); c.stroke() } circ(c, 0, 4, 36, m); el(c, 0, 22, 22, 13, a); for (const s of [-1, 1]) line(c, [[s * 13, -22], [s * 15, -34]], m, 7), circ(c, s * 15, -34, 10, '#fff'), circ(c, s * 16, -34, 5, K); line(c, [[-8, 20], [8, 20]], K, 4); break;
    case 'croc': circ(c, 0, -2, 36, m); for (const s of [-1, 1]) circ(c, s * 17, -30, 13, m), circ(c, s * 17, -31, 9, '#fff'), circ(c, s * 18, -30, 5, K); rr(c, -29, 4, 58, 32, 15, a); circ(c, -10, 12, 3, K); circ(c, 10, 12, 3, K); for (let k = -20; k < 20; k += 11) poly(c, [[k, 24], [k + 10, 24], [k + 5, 34]], '#fff'); break;
    case 'maggie': circ(c, 0, 0, 38, m); el(c, 0, 26, 26, 13, a); eyes(c, -8, 15, 6); poly(c, [[-12, 4], [12, 4], [0, 34]], '#c9ced3'); break;
    case 'roo': for (const s of [-1, 1]) el(c, s * 20, -42, 10, 25, m, s * .25), el(c, s * 20, -40, 5, 17, a, s * .25); circ(c, 0, 4, 33, m); el(c, 0, 18, 19, 15, a); eyes(c, -4, 14, 6); el(c, 0, 11, 8, 6, K); break;
    case 'koala': for (const s of [-1, 1]) circ(c, s * 34, -20, 19, m), circ(c, s * 34, -19, 11, a); circ(c, 0, 4, 35, m); eyes(c, -4, 17, 6); el(c, 0, 9, 9, 14, K); break;
    case 'shark': poly(c, [[-14, -26], [18, -26], [10, -62]], m); circ(c, 0, 2, 37, m); el(c, 0, 24, 27, 15, a); eyes(c, -8, 18, 6); for (let k = -18; k < 18; k += 9) poly(c, [[k, 16], [k + 9, 16], [k + 4.5, 25]], '#fff'); line(c, [[-20, 15], [20, 15]], K, 3); break;
    case 'belt': rr(c, -34, 20, 68, 26, 12, m); poly(c, [[-12, 18], [12, 18], [0, 40]], a); circ(c, 0, -6, 31, a); c.fillStyle = '#3b2a20'; c.beginPath(); c.arc(0, -10, 32, Math.PI, 0); c.fill(); rr(c, -32, -20, 64, 9, 3, dark ? '#fff' : K); eyes(c, -2, 12, 5); line(c, [[-8, 13], [8, 13]], K, 4); break;
    case 'tradie': rr(c, -34, 20, 68, 26, 12, m); line(c, [[-20, 22], [-20, 44]], '#f6f4ee', 6); line(c, [[20, 22], [20, 44]], '#f6f4ee', 6); circ(c, 0, -4, 31, a); eyes(c, -2, 12, 5); el(c, 0, 14, 17, 7, '#6b4326'); c.fillStyle = '#ffd23c'; c.beginPath(); c.arc(0, -13, 33, Math.PI, 0); c.fill(); rr(c, -40, -17, 80, 9, 4, '#ffd23c'); break;
    case 'nan': rr(c, -34, 20, 68, 26, 12, m); for (const [x, y] of [[-28, -16], [-16, -34], [4, -40], [22, -30], [32, -12], [-34, 2], [34, 4]]) circ(c, x, y, 13, '#dfe3e8'); circ(c, 0, -2, 29, a); c.strokeStyle = m; c.lineWidth = 4; for (const s of [-1, 1]) { circ(c, s * 13, -3, 10, '#fff'); circ(c, s * 13, -2, 4, K); c.beginPath(); c.arc(s * 13, -3, 11, 0, 7); c.stroke() } line(c, [[-7, 15], [7, 15]], '#b0304a', 5); break;
    case 'gnome': rr(c, -32, 22, 64, 24, 12, m); circ(c, 0, -2, 28, a); eyes(c, -4, 11, 5); poly(c, [[-26, 6], [26, 6], [0, 46]], '#fff'); circ(c, 0, 5, 7, '#e58c74'); poly(c, [[-32, -14], [32, -14], [6, -66]], m === '#c0432f' ? '#2f6fb8' : '#d8412c'); break;
    case 'snag': rr(c, -27, -44, 54, 90, 27, m); c.strokeStyle = a; c.lineWidth = 7; c.beginPath(); for (let k = 0; k < 5; k++) c.lineTo(k % 2 ? 13 : -13, -34 + k * 6); c.stroke(); eyes(c, 6, 12, 6); line(c, [[-8, 24], [8, 24]], K, 4); break;
    default: el(c, 0, 22, 42, 20, m); el(c, 0, 4, 36, 24, m); el(c, 0, -14, 32, 16, '#fff'); for (const [x, y] of [[-15, -28], [4, -34], [20, -26]]) circ(c, x, y, 9, a); circ(c, -5, -24, 7, '#5da345'); eyes(c, 8, 13, 6); line(c, [[-7, 26], [7, 26]], K, 4);
  }
}
