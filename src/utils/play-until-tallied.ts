import type { GamePage } from '@pages/GamePage';
import type { CellState } from './game-strategy';

export type Outcome = 'human' | 'computer' | 'draw';
export type Tally = Record<Outcome, number>;

export function emptyTally(): Tally {
  return { human: 0, computer: 0, draw: 0 };
}

/**
 * Plays games with the given strategy, tallying every completed outcome, until `desired`
 * is reached. A single attempt isn't guaranteed to land on `desired` (the computer opponent
 * on Medium/Easy picks randomly among reasonable moves), so any other completed games played
 * along the way are counted too rather than assumed away.
 */
export async function playUntilTallied(
  gamePage: GamePage,
  difficulty: 'easy' | 'medium' | 'hard',
  chooseMove: (states: CellState[]) => number,
  desired: Outcome,
  tally: Tally,
  maxAttempts = 20,
): Promise<void> {
  await gamePage.difficultySelect.selectOption(difficulty);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    await gamePage.newGameButton.click();
    await gamePage.playReactive(chooseMove);

    const status = (await gamePage.status.getAttribute('data-status')) as Outcome;
    tally[status]++;
    if (status === desired) return;
  }

  throw new Error(`Could not reach ${desired} within ${maxAttempts} attempts`);
}
