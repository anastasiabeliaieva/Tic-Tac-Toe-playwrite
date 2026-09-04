import { test, expect } from '@fixtures/index';
import { smartMove } from '@utils/game-strategy';
import { playReactive } from '@utils/game-play';

test.describe('History', () => {
  test('Open History tab and verify that it shows an empty state for a fresh account', async ({ game, historyPage }) => {
    await game.historyTab.click();

    await Promise.all([
      expect(historyPage.emptyMessage, 'Empty state message is shown').toHaveText('No games yet. Play one!'),
      expect(historyPage.table, 'No table is rendered yet').toBeHidden(),
      expect(historyPage.clearButton, 'No clear button is rendered yet').toBeHidden(),
    ]);
  });

  test('History record added for completed games with date, difficulty, and result, newest first', async ({
    game,
    historyPage,
  }) => {
    await game.difficultySelect.selectOption('hard');
    await game.newGameButton.click();
    await playReactive(game, smartMove);
    await expect(game.status).toHaveAttribute('data-status', 'human');

    await game.difficultySelect.selectOption('easy');
    await game.newGameButton.click();
    await playReactive(game, smartMove);
    await expect(game.status).not.toHaveAttribute('data-status', 'your-turn');
    const secondGameStatus = await game.status.getAttribute('data-status');
    const secondGameResult = { human: 'win', computer: 'loss', draw: 'draw' }[secondGameStatus!];

    await game.historyTab.click();

    await expect(historyPage.row(0), 'Most recent game is listed first').toHaveAttribute('data-result', secondGameResult!);
    await expect(historyPage.difficulty(0), 'Most recent game shows its difficulty').toHaveText('Easy');
    await expect(historyPage.date(0), 'Most recent game has a date').not.toBeEmpty();

    await expect(historyPage.row(1), 'Older game is listed second').toHaveAttribute('data-result', 'win');
    await expect(historyPage.difficulty(1), 'Older game shows its difficulty').toHaveText('Hard');
    await expect(historyPage.result(1), 'Older game result text matches').toHaveText('Win');
  });

  test('Clear History removes all entries and resets profile stats', async ({ game, profilePage, historyPage }) => {
    await game.difficultySelect.selectOption('hard');
    await game.newGameButton.click();
    await playReactive(game, smartMove);
    await expect(game.status).toHaveAttribute('data-status', 'human');

    await game.historyTab.click();
    await expect(historyPage.row(0)).toBeVisible();

    await historyPage.confirmClearHistory();

    await expect(historyPage.emptyMessage, 'History is empty again').toHaveText('No games yet. Play one!');

    await game.profileTab.click();
    await expect(profilePage.wins, 'Win count is reset').toHaveText('0');
  });

  test('History does not change when the game confirmation is dismissed', async ({ game, historyPage, page }) => {
    await game.difficultySelect.selectOption('hard');
    await game.newGameButton.click();
    await playReactive(game, smartMove);
    await expect(game.status).toHaveAttribute('data-status', 'human');

    await game.historyTab.click();
    await expect(historyPage.row(0)).toBeVisible();

    page.once('dialog', (dialog) => dialog.dismiss());
    await historyPage.clearButton.click();

    await expect(historyPage.row(0), 'History entry remains').toBeVisible();
  });
});
