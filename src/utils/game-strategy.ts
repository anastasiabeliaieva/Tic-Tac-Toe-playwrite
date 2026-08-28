export type CellState = 'empty' | 'x' | 'o';

const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

function findWinningMove(states: CellState[], mark: CellState): number {
  for (const line of LINES) {
    const values = line.map((i) => states[i]);
    if (values.filter((v) => v === mark).length === 2 && values.includes('empty')) {
      return line[values.indexOf('empty')];
    }
  }
  return -1;
}

/** Takes an immediate win, blocks an immediate threat, otherwise prefers the center, then corners, then edges. */
export function smartMove(states: CellState[]): number {
  const winning = findWinningMove(states, 'x');
  if (winning !== -1) return winning;
  const blocking = findWinningMove(states, 'o');
  if (blocking !== -1) return blocking;
  const preference = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  return preference.find((i) => states[i] === 'empty') ?? -1;
}

/** Deliberately avoids taking an available win or blocking an available threat, to concede the game. */
export function passiveMove(states: CellState[]): number {
  const avoid = new Set([findWinningMove(states, 'x'), findWinningMove(states, 'o')]);
  for (let i = 0; i < states.length; i++) {
    if (states[i] === 'empty' && !avoid.has(i)) return i;
  }
  return states.findIndex((s) => s === 'empty');
}
