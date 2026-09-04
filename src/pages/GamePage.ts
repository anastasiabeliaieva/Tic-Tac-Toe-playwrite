import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';
import type { CellState } from '@utils/game-strategy';

export class GamePage extends BasePage {
  readonly nav: Locator;
  readonly avatar: Locator;
  readonly helloUser: Locator;
  readonly playTab: Locator;
  readonly profileTab: Locator;
  readonly historyTab: Locator;
  readonly logoutButton: Locator;
  readonly board: Locator;
  readonly status: Locator;
  readonly difficultySelect: Locator;
  readonly newGameButton: Locator;
  readonly hintButton: Locator;
  readonly resetButton: Locator;
  readonly hintedCell: Locator;
  readonly winningCells: Locator;

  constructor(page: Page) {
    super(page);
    this.nav = page.getByTestId('nav');
    this.avatar = page.getByTestId('avatar');
    this.helloUser = page.getByTestId('hello-user');
    this.playTab = page.getByTestId('nav-play');
    this.profileTab = page.getByTestId('nav-profile');
    this.historyTab = page.getByTestId('nav-history');
    this.logoutButton = page.getByTestId('btn-logout');
    this.board = page.getByTestId('board');
    this.status = page.getByTestId('status');
    this.difficultySelect = page.getByTestId('select-difficulty');
    this.newGameButton = page.getByTestId('btn-new');
    this.hintButton = page.getByTestId('btn-hint');
    this.resetButton = page.getByTestId('btn-reset');
    this.hintedCell = this.board.locator('.is-hint');
    this.winningCells = this.board.locator('.is-win');
  }

  cell(index: number): Locator {
    return this.page.getByTestId(`cell-${index}`);
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }

  /** Waits until the computer has finished responding and control returns to a player action. */
  async waitForComputerMove(): Promise<void> {
    await this.page.waitForFunction(() => {
      const el = document.querySelector('[data-testid="status"]');
      return el?.getAttribute('data-status') !== 'computer-thinking';
    });
  }

  async play(index: number): Promise<void> {
    await this.cell(index).click();
    await this.waitForComputerMove();
  }

  async states(): Promise<CellState[]> {
    const values = await Promise.all(Array.from({ length: 9 }, (_, i) => this.cell(i).getAttribute('data-state')));
    return values as CellState[];
  }
}
