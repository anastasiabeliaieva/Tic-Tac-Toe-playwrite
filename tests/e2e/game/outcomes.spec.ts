import { test, expect } from '@fixtures/index';
import { smartMove, passiveMove } from '@utils/game-strategy';

test.describe('Game outcomes', () => {
  test('Winning three in a row shows the win state with the winning cells highlighted', async ({
    authPage,
    gamePage,
    playerName,
  }) => {
    test.setTimeout(60_000);
    await authPage.createAccount(playerName);

    await gamePage.playUntilOutcome('hard', smartMove, ['human']);

    await Promise.all([
      expect(gamePage.status, 'Status announces the win').toHaveAttribute('data-status', 'human'),
      expect(gamePage.status, 'Status text matches').toHaveText('You win!'),
      expect(gamePage.winningCells, 'The three winning cells are highlighted').toHaveCount(3),
    ]);
    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} is locked once the game is over`).toBeDisabled();
    }
  });

  test('Losing to the computer shows the loss state and locks the board', async ({ authPage, gamePage, playerName }) => {
    test.setTimeout(60_000);
    await authPage.createAccount(playerName);

    await gamePage.playUntilOutcome('medium', passiveMove, ['computer']);

    await Promise.all([
      expect(gamePage.status, 'Status announces the loss').toHaveAttribute('data-status', 'computer'),
      expect(gamePage.status, 'Status text matches').toHaveText('Computer wins.'),
      expect(gamePage.winningCells, 'The three winning cells are highlighted').toHaveCount(3),
    ]);
    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} is locked once the game is over`).toBeDisabled();
    }
  });

  test('A fully played game with no winner shows the draw state', async ({ authPage, gamePage, playerName }) => {
    test.setTimeout(60_000);
    await authPage.createAccount(playerName);

    await gamePage.playUntilOutcome('medium', passiveMove, ['draw']);

    await Promise.all([
      expect(gamePage.status, 'Status announces the draw').toHaveAttribute('data-status', 'draw'),
      expect(gamePage.status, 'Status text matches').toHaveText('Draw.'),
      expect(gamePage.winningCells, 'No cell is highlighted as a winner').toHaveCount(0),
    ]);
    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} is filled`).not.toHaveAttribute('data-state', 'empty');
      await expect(gamePage.cell(i), `Cell ${i} is locked once the game is over`).toBeDisabled();
    }
  });

  test('New Game starts a fresh board after a finished game', async ({ authPage, gamePage, playerName }) => {
    test.setTimeout(60_000);
    await authPage.createAccount(playerName);

    await gamePage.playUntilOutcome('hard', smartMove, ['human', 'computer', 'draw']);

    await gamePage.newGameButton.click();

    await expect(gamePage.status, 'Status returns to the player turn').toHaveAttribute('data-status', 'your-turn');
    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} is empty again`).toHaveAttribute('data-state', 'empty');
      await expect(gamePage.cell(i), `Cell ${i} is playable again`).toBeEnabled();
    }
  });
});
