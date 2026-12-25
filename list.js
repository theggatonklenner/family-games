import { GAMES as A } from './games.js?v=22';
import { MORE } from './games2.js?v=22';
import { BIG } from './big.js?v=22';
import { BOARD } from './board.js?v=22';
import { PENGUIN } from './penguin.js?v=22';
import { DODGE } from './dodge.js?v=22';
import { STAR } from './star.js?v=22';
import { PARTY } from './party.js?v=22';
// Benched: each was a weaker version of something else in the list. Take an id out to bring it back.
const BENCH = ['brawl', 'esky', 'close', 'share', 'flick'];
const KIND = { tkd: 'fight', act: 'mini' }, MINI = [...A, ...MORE].filter(g => !BENCH.includes(g.id)).map(g => ({ ...g, kind: KIND[g.kind] || g.kind }));
// Rough length in minutes with four people. Anything not listed is a short one.
const MIN = { board: 15, giant: 6, oscars: 9, seat: 8, dodge: 6, penguin: 6, street: 12, rise: 8, dodgy: 9, nan: 8, hidden: 7, crackers: 6, frenzy: 5, dice: 8, pudding: 5, roast: 7, dash: 9, ringin: 6, boss: 4, spar: 5, king: 4, boards: 4, sabum: 5, pattern: 4, drill: 4, fence: 6, slides: 7, shirts: 8, champs: 8, story: 7, croc: 6, snags: 8, tele: 8, shed: 8, trivia: 9, fib: 9, prawn: 7, sketch: 8, likely: 6, minds: 6, hot: 5, movies: 7, porky: 7, four: 7, dial: 7, caption: 8, stands: 7, teeth: 5, bombs: 3, footy: 3 };
// Shown first and used when the games pick themselves. The rest are one tap further in.
const BEST = ['board', 'giant', 'oscars', 'seat', 'dodge', 'penguin', 'street', 'rise', 'dodgy', 'nan', 'hidden', 'crackers', 'frenzy', 'spar', 'boss', 'king', 'first', 'roast', 'snags', 'movies', 'fence', 'champs', 'tele', 'shirts', 'fib', 'ringin', 'dice', 'trivia', 'pudding', 'dial', 'footy', 'tinsel', 'trolley', 'bombs'];
export const GAMES = [...BOARD, ...DODGE, ...STAR, ...PENGUIN, ...BIG, ...PARTY, ...MINI].map(g => ({ ...g, mins: MIN[g.id] || 3, best: BEST.includes(g.id) })).sort((a, b) => b.best - a.best);
export const KINDS = [['main', 'Main events'], ['star', 'Main character'], ['fight', 'Taekwondo'], ['funny', 'Funny'], ['draw', 'Drawing'], ['bluff', 'Lying'], ['quiz', 'Quizzes'], ['mini', 'Quick games']];

