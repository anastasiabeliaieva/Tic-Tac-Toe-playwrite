import { expect } from '@playwright/test';
import type { GamePage } from '@pages/GamePage';
import type { CellState } from './game-strategy';

/** Asserts every one of the 9 cells has the given state (e.g. all empty at the start of a game). */
export async function expectCellStates(gamePage: GamePage, state: CellState): Promise<void> {
  for (let i = 0; i < 9; i++) {
    await expect(gamePage.cell(i), `Cell ${i} has state "${state}"`).toHaveAttribute('data-state', state);
  }
}

/** Asserts no cell is empty (the board is fully played out, e.g. at the end of a draw). */
export async function expectBoardFilled(gamePage: GamePage): Promise<void> {
  for (let i = 0; i < 9; i++) {
    await expect(gamePage.cell(i), `Cell ${i} is filled`).not.toHaveAttribute('data-state', 'empty');
  }
}

/** Asserts every cell is disabled, e.g. while the computer is thinking or once a game is over. */
export async function expectBoardLocked(gamePage: GamePage, options: { except?: number[] } = {}): Promise<void> {
  const except = new Set(options.except ?? []);
  for (let i = 0; i < 9; i++) {
    if (except.has(i)) continue;
    await expect(gamePage.cell(i), `Cell ${i} is disabled`).toBeDisabled();
  }
}

/** Asserts every cell is enabled, e.g. right after New Game resets the board. */
export async function expectBoardPlayable(gamePage: GamePage): Promise<void> {
  for (let i = 0; i < 9; i++) {
    await expect(gamePage.cell(i), `Cell ${i} is enabled`).toBeEnabled();
  }
}
