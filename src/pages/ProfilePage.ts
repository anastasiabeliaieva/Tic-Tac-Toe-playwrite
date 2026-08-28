import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly title: Locator;
  readonly form: Locator;
  readonly nameInput: Locator;
  readonly saveButton: Locator;
  readonly successMessage: Locator;
  readonly errorMessage: Locator;
  readonly stats: Locator;
  readonly created: Locator;
  readonly wins: Locator;
  readonly losses: Locator;
  readonly draws: Locator;
  readonly deleteAccountButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('profile-title');
    this.form = page.getByTestId('profile-form');
    this.nameInput = page.getByTestId('input-profile-name');
    this.saveButton = page.getByTestId('btn-save-profile');
    this.successMessage = page.getByTestId('profile-message');
    this.errorMessage = page.getByTestId('profile-error');
    this.stats = page.getByTestId('profile-stats');
    this.created = page.getByTestId('profile-created');
    this.wins = page.getByTestId('profile-wins');
    this.losses = page.getByTestId('profile-losses');
    this.draws = page.getByTestId('profile-draws');
    this.deleteAccountButton = page.getByTestId('btn-delete-account');
  }

  async saveName(name: string): Promise<void> {
    await this.nameInput.fill(name);
    await this.saveButton.click();
  }

  /** Clicks Delete Account and accepts the confirmation dialog. */
  async confirmDeleteAccount(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.deleteAccountButton.click();
  }
}
