import './icons.js?v=33';
import { GAMES as A } from './games.js?v=33';
import { MORE } from './games2.js?v=33';
import { BIG } from './big.js?v=33';
import { BOARD } from './board.js?v=33';
import { PENGUIN } from './penguin.js?v=33';
import { DODGE } from './dodge.js?v=33';
import { STAR } from './star.js?v=33';
import { FIVE } from './more.js?v=33';
import { BUILD } from './build.js?v=33';
import { BUILD2 } from './build2.js?v=33';
import { QUIZ } from './quiz.js?v=33';
import { FUN } from './fun.js?v=33';
import { YARD } from './yard.js?v=33';
import { SIDE } from './side.js?v=33';
import { BRAIN, setNames } from './brain.js?v=33';
import { PARTY } from './party.js?v=33';
// Benched: each was a weaker version of something else in the list. Take an id out to bring it back.
const BENCH = ['brawl', 'esky', 'close', 'share', 'flick'];
const KIND = { tkd: 'fight', act: 'mini' }, MINI = [...A, ...MORE].filter(g => !BENCH.includes(g.id)).map(g => ({ ...g, kind: KIND[g.kind] || g.kind }));
// Rough length in minutes with four people. Anything not listed is a short one.
const MIN = { board: 15, five: 7, nine: 6, scramble: 5, snowman: 6, links: 5, vowels: 6, letters: 6, spelling: 5, typeit: 4, cave: 7, crabs: 6, sink: 4, lonely: 4, row4: 6, bingo: 5, rps: 3, shell: 4, countem: 4, missing: 5, clash: 3, bigger: 4, zoom: 4, volley: 5, targets: 4, runner: 4, climb: 4, bowl: 4, bocce: 4, dogfight: 5, colour: 5, thin: 5, snake: 5, bomber: 6, garage: 6, torch: 7, stack: 5, drop: 6, where: 7, who: 9, prawns: 8, inorder: 7, forts: 7, dojang: 8, marble: 7, scribble: 7, dgolf: 9, carts: 7, golf: 10, head: 5, tanks: 4, square: 4, fishing: 4, giant: 6, oscars: 9, seat: 8, dodge: 6, penguin: 6, street: 12, rise: 8, dodgy: 9, nan: 8, hidden: 7, crackers: 6, frenzy: 5, dice: 8, pudding: 5, roast: 7, dash: 9, ringin: 6, boss: 4, spar: 5, king: 4, boards: 4, sabum: 5, pattern: 4, drill: 4, fence: 6, slides: 7, shirts: 8, champs: 8, story: 7, croc: 6, snags: 8, tele: 8, shed: 8, trivia: 9, fib: 9, prawn: 7, sketch: 8, likely: 6, minds: 6, hot: 5, movies: 7, porky: 7, four: 7, dial: 7, caption: 8, stands: 7, teeth: 5, bombs: 3, footy: 3 };
// Shown first and used when the games pick themselves. The rest are one tap further in.
const BEST = ['board', 'five', 'nine', 'snowman', 'scramble', 'links', 'letters', 'vowels', 'spelling', 'typeit', 'volley', 'targets', 'runner', 'climb', 'bowl', 'binshot', 'darts', 'keepy', 'savepav', 'thin', 'colour', 'dogfight', 'snake', 'bigfish', 'potato', 'sheep', 'dig', 'cross', 'cave', 'crabs', 'sink', 'row4', 'bingo', 'lonely', 'chicken', 'rps', 'shell', 'clash', 'bigger', 'zoom', 'bomber', 'garage', 'torch', 'stack', 'forts', 'dojang', 'marble', 'drop', 'where', 'who', 'prawns', 'inorder', 'scribble', 'dgolf', 'carts', 'golf', 'head', 'tanks', 'square', 'fishing', 'giant', 'oscars', 'seat', 'dodge', 'penguin', 'street', 'rise', 'dodgy', 'nan', 'hidden', 'crackers', 'frenzy', 'spar', 'boss', 'king', 'first', 'roast', 'snags', 'movies', 'fence', 'champs', 'tele', 'shirts', 'fib', 'ringin', 'dice', 'trivia', 'pudding', 'dial', 'footy', 'tinsel', 'trolley', 'bombs'];
export const GAMES = [...BOARD, ...FIVE, ...DODGE, ...STAR, ...PENGUIN, ...BRAIN, ...SIDE, ...YARD, ...FUN, ...QUIZ, ...BUILD2, ...BUILD, ...BIG, ...PARTY, ...MINI].map(g => ({ ...g, ...(g.id === 'dodgy' ? { kind: 'build' } : {}), mins: MIN[g.id] || 3, best: BEST.includes(g.id) })).sort((a, b) => b.best - a.best);
export const KINDS = [['main', 'Main events'], ['build', 'Build your own'], ['star', 'Main character'], ['fight', 'Taekwondo'], ['funny', 'Funny'], ['draw', 'Drawing'], ['bluff', 'Lying'], ['quiz', 'Quizzes'], ['word', 'Word games'], ['team', 'Together'], ['luck', 'Luck and boards'], ['mini', 'Quick games']];


setNames(Object.fromEntries(GAMES.filter(g => g.id !== 'zoom').map(g => [g.id, [g.name, g.c]])));
