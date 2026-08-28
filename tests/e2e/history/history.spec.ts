import { test, expect } from '@fixtures/index';
import type { GamePage } from '@pages/GamePage';
import { smartMove, passiveMove, type CellState } from '@utils/game-strategy';

type Outcome = 'human' | 'computer' | 'draw';
type Tally = Record<Outcome, number>;

/**
 * Plays games with the given strategy, tallying every completed outcome, until `desired`
 * is reached. A single attempt isn't guaranteed to land on `desired` (see GamePage.playUntilOutcome),
 * so any other completed games played along the way are counted too rather than assumed away.
 */
async function playUntilTallied(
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

test.describe('History', () => {
  test('Open History tab and verify that it shows an empty state for a fresh account', async ({ authPage, gamePage, historyPage, playerName }) => {
    await authPage.createAccount(playerName);

    await gamePage.historyTab.click();

    await Promise.all([
      expect(historyPage.emptyMessage, 'Empty state message is shown').toHaveText('No games yet. Play one!'),
      expect(historyPage.table, 'No table is rendered yet').toBeHidden(),
      expect(historyPage.clearButton, 'No clear button is rendered yet').toBeHidden(),
    ]);
  });

  test('History record added for completed games with date, difficulty, and result, newest first', async ({
    authPage,
    gamePage,
    historyPage,
    playerName,
  }) => {
    await authPage.createAccount(playerName);

    await gamePage.difficultySelect.selectOption('hard');
    await gamePage.newGameButton.click();
    await gamePage.playReactive(smartMove);
    await expect(gamePage.status).toHaveAttribute('data-status', 'human');

    await gamePage.difficultySelect.selectOption('easy');
    await gamePage.newGameButton.click();
    await gamePage.playReactive(smartMove);
    await expect(gamePage.status).not.toHaveAttribute('data-status', 'your-turn');
    const secondGameStatus = await gamePage.status.getAttribute('data-status');
    const secondGameResult = { human: 'win', computer: 'loss', draw: 'draw' }[secondGameStatus!];

    await gamePage.historyTab.click();

    await expect(historyPage.row(0), 'Most recent game is listed first').toHaveAttribute('data-result', secondGameResult!);
    await expect(historyPage.difficulty(0), 'Most recent game shows its difficulty').toHaveText('Easy');
    await expect(historyPage.date(0), 'Most recent game has a date').not.toBeEmpty();

    await expect(historyPage.row(1), 'Older game is listed second').toHaveAttribute('data-result', 'win');
    await expect(historyPage.difficulty(1), 'Older game shows its difficulty').toHaveText('Hard');
    await expect(historyPage.result(1), 'Older game result text matches').toHaveText('Win');
  });

  test('Clear History removes all entries and resets profile stats', async ({
    authPage,
    gamePage,
    profilePage,
    historyPage,
    playerName,
  }) => {
    await authPage.createAccount(playerName);
    await gamePage.difficultySelect.selectOption('hard');
    await gamePage.newGameButton.click();
    await gamePage.playReactive(smartMove);
    await expect(gamePage.status).toHaveAttribute('data-status', 'human');

    await gamePage.historyTab.click();
    await expect(historyPage.row(0)).toBeVisible();

    await historyPage.confirmClearHistory();

    await expect(historyPage.emptyMessage, 'History is empty again').toHaveText('No games yet. Play one!');

    await gamePage.profileTab.click();
    await expect(profilePage.wins, 'Win count is reset').toHaveText('0');
  });

  test('History does not change when the game confirmation is dismissed', async ({ authPage, gamePage, historyPage, playerName, page }) => {
    await authPage.createAccount(playerName);
    await gamePage.difficultySelect.selectOption('hard');
    await gamePage.newGameButton.click();
    await gamePage.playReactive(smartMove);
    await expect(gamePage.status).toHaveAttribute('data-status', 'human');

    await gamePage.historyTab.click();
    await expect(historyPage.row(0)).toBeVisible();

    page.once('dialog', (dialog) => dialog.dismiss());
    await historyPage.clearButton.click();

    await expect(historyPage.row(0), 'History entry remains').toBeVisible();
  });
});
