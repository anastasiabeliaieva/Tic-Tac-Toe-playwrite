import type { GamePage } from '@pages/GamePage';
import type { CellState } from './game-strategy';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type Outcome = 'human' | 'computer' | 'draw';
export type Tally = Record<Outcome, number>;

export function emptyTally(): Tally {
  return { human: 0, computer: 0, draw: 0 };
}

/** Plays as the human player by repeatedly asking `chooseMove` for the next cell, until the game ends. */
export async function playReactive(gamePage: GamePage, chooseMove: (states: CellState[]) => number): Promise<void> {
  for (let turn = 0; turn < 9; turn++) {
    const states = await gamePage.states();
    if (!states.includes('empty')) break;

    const index = chooseMove(states);
    if (index < 0 || (await gamePage.cell(index).isDisabled())) break;

    await gamePage.play(index);
    if ((await gamePage.status.getAttribute('data-status')) !== 'your-turn') break;
  }
}

async function playOneGame(gamePage: GamePage, chooseMove: (states: CellState[]) => number): Promise<Outcome> {
  await gamePage.newGameButton.click();
  await playReactive(gamePage, chooseMove);
  return (await gamePage.status.getAttribute('data-status')) as Outcome;
}

/**
 * The computer opponent isn't fully deterministic across runs (Medium/Easy pick randomly
 * among reasonable moves, and even Hard can break ties on its opening move differently
 * depending on timing). Both `playUntilTallied` and `playUntilOutcome` below share this
 * retry core: play full games with a fixed strategy until a desired outcome is reached,
 * tallying every game actually played along the way rather than assuming a fixed number.
 */
async function playGamesUntil(
  gamePage: GamePage,
  difficulty: Difficulty,
  chooseMove: (states: CellState[]) => number,
  isDesired: (outcome: Outcome) => boolean,
  tally: Tally,
  maxAttempts: number,
  label: string,
): Promise<void> {
  await gamePage.difficultySelect.selectOption(difficulty);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const outcome = await playOneGame(gamePage, chooseMove);
    tally[outcome]++;
    if (isDesired(outcome)) return;
  }

  throw new Error(`Could not reach ${label} within ${maxAttempts} attempts`);
}

/** Plays until `desired` is reached, tallying every outcome (including misses) into `tally`. */
export async function playUntilTallied(
  gamePage: GamePage,
  difficulty: Difficulty,
  chooseMove: (states: CellState[]) => number,
  desired: Outcome,
  tally: Tally,
  maxAttempts = 15,
): Promise<void> {
  await playGamesUntil(gamePage, difficulty, chooseMove, (outcome) => outcome === desired, tally, maxAttempts, desired);
}

/** Plays until any of `desiredOutcomes` is reached; use when the exact tally doesn't matter. */
export async function playUntilOutcome(
  gamePage: GamePage,
  difficulty: Difficulty,
  chooseMove: (states: CellState[]) => number,
  desiredOutcomes: Outcome[],
  maxAttempts = 15,
): Promise<void> {
  await playGamesUntil(
    gamePage,
    difficulty,
    chooseMove,
    (outcome) => desiredOutcomes.includes(outcome),
    emptyTally(),
    maxAttempts,
    desiredOutcomes.join('/'),
  );
}
