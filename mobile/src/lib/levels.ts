// The 20 challenge levels: a gentle learning path from "show me 2" to
// mixing additions and subtractions. Every answer is shown with fingers (0–10).

export type Kind = 'show' | 'objects' | 'listen' | 'after' | 'add' | 'sub';

export type Level = {
  id: number;
  emoji: string; // level badge + the objects to count
  kinds: Kind[]; // one is picked at random for each round
  min: number; // smallest answer
  max: number; // biggest answer
  rounds: number;
};

export type Round = {
  kind: Kind;
  answer: number;
  a: number; // first operand (after/add/sub) or the answer
  b: number; // second operand (add/sub)
  emoji: string;
};

export const LEVELS: Level[] = [
  { id: 1, emoji: '🐣', kinds: ['show'], min: 1, max: 3, rounds: 4 },
  { id: 2, emoji: '🐞', kinds: ['show'], min: 1, max: 5, rounds: 5 },
  { id: 3, emoji: '🍎', kinds: ['objects'], min: 1, max: 5, rounds: 5 },
  { id: 4, emoji: '🐸', kinds: ['show', 'objects'], min: 0, max: 5, rounds: 5 },
  { id: 5, emoji: '🎵', kinds: ['listen'], min: 1, max: 5, rounds: 5 },
  { id: 6, emoji: '🦋', kinds: ['show'], min: 6, max: 10, rounds: 5 },
  { id: 7, emoji: '🌈', kinds: ['show'], min: 1, max: 10, rounds: 6 },
  { id: 8, emoji: '🍓', kinds: ['objects'], min: 3, max: 8, rounds: 5 },
  { id: 9, emoji: '🐠', kinds: ['objects'], min: 6, max: 10, rounds: 5 },
  { id: 10, emoji: '🎧', kinds: ['listen'], min: 1, max: 10, rounds: 6 },
  { id: 11, emoji: '🚂', kinds: ['after'], min: 2, max: 5, rounds: 5 },
  { id: 12, emoji: '🚀', kinds: ['after'], min: 2, max: 10, rounds: 6 },
  { id: 13, emoji: '🍪', kinds: ['add'], min: 2, max: 5, rounds: 5 },
  { id: 14, emoji: '🧁', kinds: ['add'], min: 3, max: 10, rounds: 6 },
  { id: 15, emoji: '🎈', kinds: ['sub'], min: 0, max: 4, rounds: 5 },
  { id: 16, emoji: '🍩', kinds: ['sub'], min: 0, max: 9, rounds: 6 },
  { id: 17, emoji: '🎨', kinds: ['show', 'objects', 'listen'], min: 0, max: 10, rounds: 6 },
  { id: 18, emoji: '🦄', kinds: ['after', 'add'], min: 2, max: 10, rounds: 6 },
  { id: 19, emoji: '🐉', kinds: ['add', 'sub'], min: 1, max: 10, rounds: 7 },
  { id: 20, emoji: '👑', kinds: ['show', 'objects', 'listen', 'after', 'add', 'sub'], min: 0, max: 10, rounds: 8 },
];

export const levelById = (id: number) => LEVELS.find((l) => l.id === id);

const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1));

function makeRound(level: Level, kind: Kind, answer: number): Round {
  switch (kind) {
    case 'after':
      return { kind, answer, a: answer - 1, b: 0, emoji: level.emoji };
    case 'add': {
      const a = rand(1, answer - 1);
      return { kind, answer, a, b: answer - a, emoji: level.emoji };
    }
    case 'sub': {
      // answer = a - b, with a <= 10 and b >= 1
      const a = rand(answer + 1, Math.min(10, Math.max(answer + 1, level.max + 1)));
      return { kind, answer, a, b: a - answer, emoji: level.emoji };
    }
    default:
      return { kind, answer, a: answer, b: 0, emoji: level.emoji };
  }
}

/** Builds the rounds of a level: random answers in range, never twice in a row. */
export function buildRounds(level: Level): Round[] {
  const out: Round[] = [];
  let prev = -1;
  for (let i = 0; i < level.rounds; i++) {
    const kind = level.kinds[rand(0, level.kinds.length - 1)];
    let min = level.min;
    let max = level.max;
    if (kind === 'add') min = Math.max(min, 2); // a, b >= 1
    if (kind === 'after') min = Math.max(min, 1);
    if (kind === 'sub') max = Math.min(max, 9); // a <= 10
    let answer = rand(min, max);
    for (let tries = 0; answer === prev && tries < 6; tries++) answer = rand(min, max);
    prev = answer;
    out.push(makeRound(level, kind, answer));
  }
  return out;
}

/** 3 stars with no help, 2 with a little help, 1 otherwise. */
export function starsFor(hintsUsed: number) {
  if (hintsUsed === 0) return 3;
  if (hintsUsed <= 2) return 2;
  return 1;
}
