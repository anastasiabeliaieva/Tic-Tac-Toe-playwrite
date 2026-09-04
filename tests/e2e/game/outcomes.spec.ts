import { test, expect } from '@fixtures/index';
import { smartMove, passiveMove } from '@utils/game-strategy';
import { playUntilOutcome } from '@utils/game-play';
import { expectBoardFilled, expectBoardLocked, expectBoardPlayable, expectCellStates } from '@utils/board-assertions';

test.describe('Game outcomes', () => {
  test('Winning three in a row shows the win state with the winning cells highlighted', async ({ game }) => {
    await playUntilOutcome(game, 'hard', smartMove, ['human']);

    await Promise.all([
      expect(game.status, 'Status announces the win').toHaveAttribute('data-status', 'human'),
      expect(game.status, 'Status text matches').toHaveText('You win!'),
      expect(game.winningCells, 'The three winning cells are highlighted').toHaveCount(3),
    ]);
    await expectBoardLocked(game);
  });

  test('Losing to the computer shows the loss state and locks the board', async ({ game }) => {
    await playUntilOutcome(game, 'medium', passiveMove, ['computer']);

    await Promise.all([
      expect(game.status, 'Status announces the loss').toHaveAttribute('data-status', 'computer'),
      expect(game.status, 'Status text matches').toHaveText('Computer wins.'),
      expect(game.winningCells, 'The three winning cells are highlighted').toHaveCount(3),
    ]);
    await expectBoardLocked(game);
  });

  test('A fully played game with no winner shows the draw state', async ({ game }) => {
    await playUntilOutcome(game, 'medium', passiveMove, ['draw']);

    await Promise.all([
      expect(game.status, 'Status announces the draw').toHaveAttribute('data-status', 'draw'),
      expect(game.status, 'Status text matches').toHaveText('Draw.'),
      expect(game.winningCells, 'No cell is highlighted as a winner').toHaveCount(0),
    ]);
    await expectBoardFilled(game);
    await expectBoardLocked(game);
  });

  test('New Game starts a fresh board after a finished game', async ({ game }) => {
    await playUntilOutcome(game, 'hard', smartMove, ['human', 'computer', 'draw']);

    await game.newGameButton.click();

    await expect(game.status, 'Status returns to the player turn').toHaveAttribute('data-status', 'your-turn');
    await expectCellStates(game, 'empty');
    await expectBoardPlayable(game);
  });
});
