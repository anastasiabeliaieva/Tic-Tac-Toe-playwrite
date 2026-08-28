import { test, expect } from '@fixtures/index';
import type { GamePage } from '@pages/GamePage';

// The theme toggle and language selector live in the app's persistent header (outside
// the routed view), so they behave identically regardless of which page object is used
// to reach them — only the navigation to get to each view differs.
const authenticatedViews: Array<{ name: string; open: (gamePage: GamePage) => Promise<void> }> = [
  { name: 'Play', open: async () => undefined },
  { name: 'Profile', open: async (gamePage) => gamePage.profileTab.click() },
  { name: 'History', open: async (gamePage) => gamePage.historyTab.click() },
];

test.describe('Theme', () => {
  test('Auth screen: toggling switches between light and dark', async ({ authPage }) => {
    expect(await authPage.currentTheme(), 'Starts in light mode').toBe('light');
    await expect(authPage.themeToggle, 'Toggle offers switching to Dark').toHaveText('Dark');

    await authPage.toggleTheme();
    expect(await authPage.currentTheme(), 'Switches to dark mode').toBe('dark');
    await expect(authPage.themeToggle, 'Toggle now offers switching back to Light').toHaveText('Light');

    await authPage.toggleTheme();
    expect(await authPage.currentTheme(), 'Switches back to light mode').toBe('light');
    await expect(authPage.themeToggle, 'Toggle offers switching to Dark again').toHaveText('Dark');
  });

  for (const view of authenticatedViews) {
    test(`${view.name} view: toggling switches between light and dark`, async ({ authPage, gamePage, playerName }) => {
      await authPage.createAccount(playerName);
      await view.open(gamePage);

      expect(await gamePage.currentTheme(), 'Starts in light mode').toBe('light');

      await gamePage.toggleTheme();
      expect(await gamePage.currentTheme(), 'Switches to dark mode').toBe('dark');

      await gamePage.toggleTheme();
      expect(await gamePage.currentTheme(), 'Switches back to light mode').toBe('light');
    });
  }

  test('Persists when navigating between tabs and across a page reload', async ({ authPage, gamePage, playerName, page }) => {
    await authPage.createAccount(playerName);

    await gamePage.toggleTheme();
    expect(await gamePage.currentTheme()).toBe('dark');

    await gamePage.profileTab.click();
    expect(await gamePage.currentTheme(), 'Still dark after switching to Profile').toBe('dark');

    await gamePage.historyTab.click();
    expect(await gamePage.currentTheme(), 'Still dark after switching to History').toBe('dark');

    await page.reload();
    expect(await gamePage.currentTheme(), 'Still dark after a full page reload').toBe('dark');
    await expect(gamePage.themeToggle, 'Toggle reflects the restored dark mode').toHaveText('Light');
  });

  test('Applies on the auth screen even when set before logging in', async ({ authPage, gamePage, playerName, page }) => {
    await authPage.toggleTheme();
    expect(await authPage.currentTheme()).toBe('dark');

    await authPage.createAccount(playerName);
    expect(await gamePage.currentTheme(), 'Dark mode carries over into the authenticated app').toBe('dark');

    await page.reload();
    expect(await gamePage.currentTheme(), 'Dark mode survives a reload after logging in').toBe('dark');
  });
});
