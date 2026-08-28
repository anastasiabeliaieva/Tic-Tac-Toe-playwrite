import { expect, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { GamePage } from './GamePage';

type AuthMode = 'register' | 'login';

export class AuthPage extends BasePage {
  readonly form: Locator;
  readonly title: Locator;
  readonly subtitle: Locator;
  readonly nameInput: Locator;
  readonly registerButton: Locator;
  readonly loginButton: Locator;
  readonly switchModeButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.form = page.getByTestId('auth-form');
    this.title = page.getByTestId('auth-title');
    this.subtitle = page.getByTestId('auth-subtitle');
    this.nameInput = page.getByTestId('input-name');
    this.registerButton = page.getByTestId('btn-register');
    this.loginButton = page.getByTestId('btn-login');
    this.switchModeButton = page.getByTestId('btn-switch-mode');
    this.errorMessage = page.getByTestId('auth-error');
  }

  async getMode(): Promise<AuthMode> {
    return (await this.form.getAttribute('data-mode')) as AuthMode;
  }

  async switchToMode(mode: AuthMode): Promise<void> {
    if ((await this.getMode()) !== mode) {
      await this.switchModeButton.click();
    }
  }

  async createAccount(name: string): Promise<void> {
    await this.switchToMode('register');
    await this.nameInput.fill(name);
    await this.registerButton.click();
  }

  async login(name: string): Promise<void> {
    await this.switchToMode('login');
    await this.nameInput.fill(name);
    await this.loginButton.click();
  }

}
