import { test as base } from '@playwright/test';
import { AuthPage } from '@pages/AuthPage';
import { GamePage } from '@pages/GamePage';
import { ProfilePage } from '@pages/ProfilePage';
import { HistoryPage } from '@pages/HistoryPage';
import { uniquePlayerName } from '@utils/test-data';

type Fixtures = {
  authPage: AuthPage;
  gamePage: GamePage;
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
