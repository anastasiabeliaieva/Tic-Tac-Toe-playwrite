import { test, expect } from '@fixtures/index';
import { uniquePlayerName } from '@utils/test-data';
import { smartMove, passiveMove } from '@utils/game-strategy';
import { emptyTally, playUntilTallied } from '@utils/play-until-tallied';

test.describe('Profile', () => {
  test('Profile tab is visible and shows the account name and starting stats', async ({ authPage, gamePage, profilePage, playerName }) => {
    await authPage.createAccount(playerName);

    await gamePage.profileTab.click();

    await Promise.all([
      expect(profilePage.nameInput, 'Name field is pre-filled with the account name').toHaveValue(playerName),
      expect(profilePage.wins, 'Wins start at 0').toHaveText('0'),
      expect(profilePage.losses, 'Losses start at 0').toHaveText('0'),
      expect(profilePage.draws, 'Draws start at 0').toHaveText('0'),
    ]);
    await expect(profilePage.created, 'Created date is shown').not.toBeEmpty();
  });

  test('Updates the display name and reflects it across the app', async ({
    authPage,
    gamePage,
    profilePage,
    playerName,
  }) => {
    await authPage.createAccount(playerName);
    await gamePage.profileTab.click();

    const newName = `${playerName} Renamed`;
    await profilePage.saveName(newName);

    await expect(profilePage.successMessage, 'Confirms the name was saved').toHaveText('Saved.');

    await gamePage.playTab.click();
    await expect(gamePage.helloUser, 'Nav greeting reflects the new name').toHaveText(`Hello, ${newName}`);

    await gamePage.logoutButton.click();
    await authPage.login(newName);
    await expect(gamePage.helloUser, 'Nav greeting reflects the new name after logout/login').toHaveText(`Hello, ${newName}`);
  });

  test('Try to change an empty name and check validation', async ({ authPage, gamePage, profilePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.profileTab.click();

    await profilePage.nameInput.fill('');
    const isValid = await profilePage.nameInput.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isValid, 'Empty name fails native validation').toBe(false);

    await profilePage.saveButton.click();

    await expect(profilePage.successMessage, 'No success message appears').toBeHidden();
    await gamePage.playTab.click();
    await expect(gamePage.helloUser, 'Name is unchanged').toHaveText(`Hello, ${playerName}`);
  });

  test('Try to change a name shorter than 2 characters and check validation', async ({
    authPage,
    gamePage,
    profilePage,
    playerName,
  }) => {
    await authPage.createAccount(playerName);
    await gamePage.profileTab.click();

    await profilePage.nameInput.fill('A');
    const isValid1 = await profilePage.nameInput.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isValid1, 'A 1-character name fails native validation').toBe(false);
    await profilePage.nameInput.fill('A');
    const isValid2 = await profilePage.nameInput.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isValid2, 'A 2-character name fails native validation').toBe(false);
  });

  test('Try to change a name to one already used by another account', async ({ authPage, gamePage, profilePage, playerName }) => {
    const otherName = uniquePlayerName('Other');
    await authPage.createAccount(otherName);
    await gamePage.logout();

    await authPage.createAccount(playerName);
    await gamePage.profileTab.click();

    await profilePage.saveName(otherName);

    await Promise.all([
      expect(profilePage.errorMessage, 'Duplicate name error is shown').toHaveText('Another account already uses this name.'),
      expect(profilePage.nameInput, 'Name field reverts to the current name').toHaveValue(playerName),
    ]);
  });

  test.describe('Stats', () => {
    test('Counts wins, losses, and draws correctly', async ({ authPage, gamePage, profilePage, playerName }) => {
      test.setTimeout(120_000);
      await authPage.createAccount(playerName);

      // Reaching a specific outcome against Medium may take a few attempts (its opponent
      // move isn't fully predictable), and every attempt is a real completed game, so every
      // outcome along the way is tallied rather than assuming exactly one game per category.
      const tally = emptyTally();
      await playUntilTallied(gamePage, 'hard', smartMove, 'human', tally);
      await playUntilTallied(gamePage, 'medium', passiveMove, 'computer', tally);
      await playUntilTallied(gamePage, 'medium', passiveMove, 'draw', tally);

      expect(tally.human, 'At least one win was played').toBeGreaterThan(0);
      expect(tally.computer, 'At least one loss was played').toBeGreaterThan(0);
      expect(tally.draw, 'At least one draw was played').toBeGreaterThan(0);

      await gamePage.profileTab.click();
      await Promise.all([
        expect(profilePage.wins, 'Win count matches games actually won').toHaveText(String(tally.human)),
        expect(profilePage.losses, 'Loss count matches games actually lost').toHaveText(String(tally.computer)),
        expect(profilePage.draws, 'Draw count matches games actually drawn').toHaveText(String(tally.draw)),
      ]);
    });

    test('Accumulates wins across multiple games rather than overwriting the count', async ({
      authPage,
      gamePage,
      profilePage,
      playerName,
    }) => {
      await authPage.createAccount(playerName);
      await gamePage.difficultySelect.selectOption('hard');

      const gamesToWin = 3;
      for (let i = 0; i < gamesToWin; i++) {
        await gamePage.newGameButton.click();
        await gamePage.playReactive(smartMove);
        await expect(gamePage.status).toHaveAttribute('data-status', 'human');
      }

      await gamePage.profileTab.click();
      await Promise.all([
        expect(profilePage.wins, 'All three wins are counted').toHaveText(String(gamesToWin)),
        expect(profilePage.losses, 'Losses remain at 0').toHaveText('0'),
        expect(profilePage.draws, 'Draws remain at 0').toHaveText('0'),
      ]);
    });
  });

  test.describe('Delete account', () => {
    test('Deletes the account and returns to the auth screen', async ({ authPage, gamePage, profilePage, playerName }) => {
      await authPage.createAccount(playerName);
      await gamePage.profileTab.click();

      await profilePage.confirmDeleteAccount();

      await Promise.all([
        expect(authPage.form, 'Auth form is visible').toBeVisible(),
        expect(authPage.form, 'Form is in register mode').toHaveAttribute('data-mode', 'register'),
        expect(gamePage.nav, 'Navigation is hidden').toBeHidden(),
      ]);

      await authPage.login(playerName);
      await expect(authPage.errorMessage, 'The deleted account no longer exists').toHaveText(
        'No account with this name. Please register.',
      );
    });

    test('Keeps the account when the confirmation is dismissed', async ({
      authPage,
      gamePage,
      profilePage,
      playerName,
      page,
    }) => {
      await authPage.createAccount(playerName);
      await gamePage.profileTab.click();

      page.once('dialog', (dialog) => dialog.dismiss());
      await profilePage.deleteAccountButton.click();

      await expect(profilePage.form, 'Profile view remains visible').toBeVisible();
      await expect(profilePage.nameInput, 'Account name is unchanged').toHaveValue(playerName);
    });
  });
});
