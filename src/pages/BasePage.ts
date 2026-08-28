import type { Locator, Page } from '@playwright/test';

export type Theme = 'light' | 'dark';
export type Language = 'en' | 'fa';

/**
 * The theme toggle and language selector live in the app's persistent header,
 * outside the routed view, so every page (authenticated or not) exposes them.
 */
export abstract class BasePage {
  readonly themeToggle: Locator;
  readonly languageSelect: Locator;

  protected constructor(protected readonly page: Page) {
    this.themeToggle = page.getByTestId('btn-theme');
    this.languageSelect = page.getByTestId('select-language');
  }

  async goto(path = '/'): Promise<void> {
    await this.page.goto(path);
  }

  async toggleTheme(): Promise<void> {
    await this.themeToggle.click();
  }

  async currentTheme(): Promise<Theme | null> {
    return this.page.evaluate(() => document.documentElement.getAttribute('data-theme')) as Promise<Theme | null>;
  }

  async setLanguage(language: Language): Promise<void> {
    await this.languageSelect.selectOption(language);
  }

  async currentDirection(): Promise<string | null> {
    return this.page.evaluate(() => document.documentElement.getAttribute('dir'));
  }
}
