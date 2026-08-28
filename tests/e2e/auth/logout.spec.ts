import { test, expect } from '@fixtures/index';

test.describe('Log out', () => {
  test('Returns to the auth screen and ends the session', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);

    await gamePage.logout();

   await Promise.all([
    expect(authPage.form, 'Auth form is visible').toBeVisible(),
    expect(authPage.form, 'Form is in register mode').toHaveAttribute('data-mode', 'register'),
    expect(gamePage.nav, 'Navigation is hidden').toBeHidden(),
    expect(gamePage.board, 'Game board is hidden').toBeHidden(),]);
  });

  test('Requires logging back in to reach the Play view again', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.logout();

    await authPage.goto();
    
    await Promise.all([
      expect(authPage.form, 'Auth form is visible').toBeVisible(),
      expect(gamePage.board, 'Game board is hidden').toBeHidden(),
      expect(gamePage.nav, 'Navigation is hidden').toBeHidden(),
    ]);
  });
});
