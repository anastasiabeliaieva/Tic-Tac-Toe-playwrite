import { test, expect } from '@fixtures/index';
import { uniquePlayerName } from '@utils/test-data';

test.describe('Log in', () => {
  test('Log in with a previously registered account', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.logout();

    await authPage.login(playerName);
    await Promise.all([
      await expect(gamePage.helloUser, 'Hello message is visible with the correct name').toHaveText(`Hello, ${playerName}`),
      await expect(gamePage.board, 'Game board is visible').toBeVisible(),
      await expect(gamePage.nav, 'Navigation is visible').toBeVisible(),
      await expect(gamePage.playTab, 'Play tab is active').toHaveAttribute('data-active', 'true'),  
    ]);
  });

  test('Rejects a name with not existing account', async ({ authPage }) => {
    await authPage.login(uniquePlayerName('Unknown'));
    await Promise.all([
      await expect(authPage.errorMessage, 'Error message is visible if no matching account is found').toHaveText('No account with this name. Please register.'),
      await expect(authPage.form, 'Form is in login mode').toHaveAttribute('data-mode', 'login'),
    ]);
  });

  test('Rejects an empty name', async ({ authPage }) => {
    await authPage.switchToMode('login');
    await authPage.loginButton.click();

    await expect(authPage.errorMessage, 'Error message is visible if name is empty').toHaveText('Please enter a name.');
  });
});
