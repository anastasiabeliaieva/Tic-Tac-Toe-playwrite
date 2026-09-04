import { test as base } from '@playwright/test';
import { AuthPage } from '@pages/AuthPage';
import { GamePage } from '@pages/GamePage';
import { ProfilePage } from '@pages/ProfilePage';
import { HistoryPage } from '@pages/HistoryPage';
import { uniquePlayerName } from '@utils/test-data';

type Fixtures = {
  authPage: AuthPage;
  gamePage: GamePage;
  // A GamePage for a fresh account (`playerName`) that's already been created and logged
  // in. Use this instead of `authPage` + `gamePage` in tests where creating the account is
  // just setup, not the thing under test — see `authPage`/`gamePage` for tests that need to
  // drive or assert on the auth flow itself (e.g. a test that logs out partway through).
  game: GamePage;
  profilePage: ProfilePage;
  historyPage: HistoryPage;
  playerName: string;
};

export const test = base.extend<Fixtures>({
  authPage: async ({ page }, use) => {
    const authPage = new AuthPage(page);
    await authPage.goto();
    await use(authPage);
  },

  gamePage: async ({ page }, use) => {
    await use(new GamePage(page));
  },

  game: async ({ page, playerName }, use) => {
    const authPage = new AuthPage(page);
    await authPage.goto();
    await authPage.createAccount(playerName);
    await use(new GamePage(page));
  },

  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },

  historyPage: async ({ page }, use) => {
    await use(new HistoryPage(page));
  },

  // A fresh, collision-free player name for tests that need to register an account.
  playerName: async ({}, use) => {
    await use(uniquePlayerName());
  },
});

export { expect } from '@playwright/test';
