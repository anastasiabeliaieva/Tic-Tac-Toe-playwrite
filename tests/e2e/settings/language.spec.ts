import { test, expect } from '@fixtures/index';

const PERSIAN = {
  authTitle: 'خوش آمدید',
  profileTitle: 'پروفایل شما',
  historyTitle: 'تاریخچهٔ بازی‌ها',
  navPlay: 'بازی',
  logout: 'خروج',
};

test.describe('Language', () => {
  test('Auth screen: switching to Persian translates the UI and switches to RTL', async ({ authPage }) => {
    expect(await authPage.currentDirection(), 'Starts left-to-right for English').toBe('ltr');
    await expect(authPage.title, 'Starts in English').toHaveText('Welcome');

    await authPage.setLanguage('fa');

    expect(await authPage.currentDirection(), 'Switches to right-to-left for Persian').toBe('rtl');
    await expect(authPage.title, 'Title is translated').toHaveText(PERSIAN.authTitle);

    await authPage.setLanguage('en');

    expect(await authPage.currentDirection(), 'Switches back to left-to-right').toBe('ltr');
    await expect(authPage.title, 'Title is back in English').toHaveText('Welcome');
  });

  test('Play view: switching to Persian translates the UI', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await expect(gamePage.playTab, 'Starts in English').toHaveText('Play');

    await gamePage.setLanguage('fa');

    expect(await gamePage.currentDirection(), 'Switches to right-to-left').toBe('rtl');
    await Promise.all([
      expect(gamePage.helloUser, 'Greeting is translated').toHaveText(`سلام، ${playerName}`),
      expect(gamePage.playTab, 'Play nav label is translated').toHaveText(PERSIAN.navPlay),
      expect(gamePage.logoutButton, 'Logout label is translated').toHaveText(PERSIAN.logout),
    ]);
  });

  test('Profile view: switching to Persian translates the UI', async ({ authPage, gamePage, profilePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.profileTab.click();
    await expect(profilePage.title, 'Starts in English').toHaveText('Your Profile');

    await profilePage.setLanguage('fa');

    expect(await profilePage.currentDirection(), 'Switches to right-to-left').toBe('rtl');
    await expect(profilePage.title, 'Title is translated').toHaveText(PERSIAN.profileTitle);
  });

  test('History view: switching to Persian translates the UI', async ({ authPage, gamePage, historyPage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.historyTab.click();
    await expect(historyPage.title, 'Starts in English').toHaveText('Game History');

    await historyPage.setLanguage('fa');

    expect(await historyPage.currentDirection(), 'Switches to right-to-left').toBe('rtl');
    await expect(historyPage.title, 'Title is translated').toHaveText(PERSIAN.historyTitle);
  });

  test('Persists when navigating between tabs and across a page reload', async ({
    authPage,
    gamePage,
    profilePage,
    playerName,
    page,
  }) => {
    await authPage.createAccount(playerName);

    await gamePage.setLanguage('fa');
    await expect(gamePage.playTab, 'Play view reflects Persian immediately').toHaveText(PERSIAN.navPlay);

    await gamePage.profileTab.click();
    await expect(profilePage.title, 'Still Persian after switching to Profile').toHaveText(PERSIAN.profileTitle);

    await page.reload();

    expect(await gamePage.currentDirection(), 'Still right-to-left after a full page reload').toBe('rtl');
    await expect(gamePage.languageSelect, 'Language selection is restored after reload').toHaveValue('fa');
  });
});
