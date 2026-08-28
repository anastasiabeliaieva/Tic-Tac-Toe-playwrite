import { test, expect } from '@fixtures/index';
import { uniquePlayerName } from '@utils/test-data';

test.describe('Create new account', () => {
  test('Creates a new account and goes to Play view', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await Promise.all([
        await expect(gamePage.helloUser, 'Hello message is visible with the correct name').toHaveText(`Hello, ${playerName}`),
        await expect(gamePage.logoutButton, 'Logout button is visible').toBeVisible(),
        await expect(gamePage.board, 'Game board is visible').toBeVisible(),
        await expect(gamePage.playTab, 'Play tab is active').toHaveAttribute('data-active', 'true'),
      ]);
  });

  test('Try to register with an empty name', async ({ authPage }) => {
    await authPage.registerButton.click();
    await Promise.all([
      await expect(authPage.errorMessage, 'Error message is visible if name is empty').toHaveText('Please enter a name.'),
      await expect(authPage.form, 'Form is in register mode').toHaveAttribute('data-mode', 'register'),
    ]);
  });

  test('Try to register with a name that is already registered', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.logout();

    await authPage.createAccount(playerName);

    await expect(authPage.errorMessage, 'Error message is visible if name is already taken').toHaveText('This name is already taken. Try logging in.');
  });

  test('Try to register with a name shorter than 2 characters', async ({ authPage }) => {
    await authPage.createAccount(uniquePlayerName().charAt(0));
    await expect(authPage.errorMessage, 'Error message is visible if name is 0 characters').toHaveText('Name must be at least 2 characters.');
    
    await authPage.createAccount(uniquePlayerName().charAt(1));
    await expect(authPage.errorMessage, 'Error message is visible if name is 1 character').toHaveText('Name must be at least 2 characters.');
    
  });
  
});
