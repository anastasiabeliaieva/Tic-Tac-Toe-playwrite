import type { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export type GameResult = 'win' | 'loss' | 'draw';

export class HistoryPage extends BasePage {
  readonly title: Locator;
  readonly emptyMessage: Locator;
  readonly table: Locator;
  readonly rows: Locator;
  readonly clearButton: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.getByTestId('history-title');
    this.emptyMessage = page.getByTestId('history-empty');
    this.table = page.getByTestId('history-table');
    this.rows = this.table.locator('tbody tr');
    this.clearButton = page.getByTestId('btn-clear-history');
  }

  rowsWithResult(result: GameResult): Locator {
    return this.rows.and(this.page.locator(`[data-result="${result}"]`));
  }

  row(index: number): Locator {
    return this.page.getByTestId(`history-row-${index}`);
  }

  date(index: number): Locator {
    return this.page.getByTestId(`history-date-${index}`);
  }

  difficulty(index: number): Locator {
    return this.page.getByTestId(`history-difficulty-${index}`);
  }

  result(index: number): Locator {
    return this.page.getByTestId(`history-result-${index}`);
  }

  /** Clicks Clear History and accepts the confirmation dialog. */
  async confirmClearHistory(): Promise<void> {
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.clearButton.click();
  }
}
