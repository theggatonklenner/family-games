import { GAMES as A } from './games.js?v=11';
import { MORE } from './games2.js?v=11';
import { BIG } from './big.js?v=11';
// Benched: each was a weaker version of something else in the list. Take an id out to bring it back.
const BENCH = ['brawl', 'esky', 'close', 'share', 'flick'];
const KIND = { tkd: 'fight', act: 'mini' }, MINI = [...A, ...MORE].filter(g => !BENCH.includes(g.id)).map(g => ({ ...g, kind: KIND[g.kind] || g.kind }));
export const GAMES = [...BIG, ...MINI];
export const KINDS = [['main', 'Main events'], ['fight', 'Taekwondo'], ['funny', 'Funny'], ['draw', 'Drawing'], ['bluff', 'Lying'], ['quiz', 'Quizzes'], ['mini', 'Quick games']];

