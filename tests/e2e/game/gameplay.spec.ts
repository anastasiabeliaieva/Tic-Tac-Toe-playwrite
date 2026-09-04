import { test, expect } from '@fixtures/index';
import { expectBoardLocked, expectCellStates } from '@utils/board-assertions';

test.describe('Game board', () => {
  test('Starts empty with the human to move on Easy difficulty', async ({ game }) => {
    await Promise.all([
      expect(game.status, 'Status shows it is the human turn').toHaveAttribute('data-status', 'your-turn'),
      expect(game.status, 'Status text matches').toHaveText('Your turn (X)'),
      expect(game.difficultySelect, 'Difficulty defaults to Easy').toHaveValue('easy'),
    ]);

    await expectCellStates(game, 'empty');
  });
});

test.describe('Making a move', () => {
  test('Marks the cell as X, locks the board while the computer replies, then returns control to the player', async ({
    game,
  }) => {
    await game.cell(4).click();

    await expect(game.cell(4), 'Clicked cell is marked X').toHaveAttribute('data-state', 'x');
    await expectBoardLocked(game, { except: [4] });

    await game.waitForComputerMove();

    await expect(game.status, 'Turn returns to the player').toHaveAttribute('data-status', 'your-turn');
    const states = await game.states();
    expect(states.filter((s) => s === 'o'), 'The computer has made exactly one reply').toHaveLength(1);
  });

  test('Ignores clicks on a cell that is already taken', async ({ game }) => {
    await game.play(0);
    const stateAfterFirstMove = await game.cell(0).getAttribute('data-state');

    await expect(game.cell(0), 'Taken cell is disabled').toBeDisabled();
    await game.cell(0).click({ force: true }).catch(() => undefined);

    await expect(game.cell(0), 'Taken cell keeps its original mark').toHaveAttribute('data-state', stateAfterFirstMove!);
  });
});

test.describe('Difficulty', () => {
  test('Switching between Easy, Medium and Hard', async ({ game }) => {
    await game.difficultySelect.selectOption('medium');
    await expect(game.difficultySelect, 'Medium is selected').toHaveValue('medium');

    await game.difficultySelect.selectOption('hard');
    await expect(game.difficultySelect, 'Hard is selected').toHaveValue('hard');

    await game.difficultySelect.selectOption('easy');
    await expect(game.difficultySelect, 'Easy is selected').toHaveValue('easy');
  });
});

test.describe('Hint', () => {
  test('Get Hint for one empty cell and clears the suggestion after the next move', async ({ game }) => {
    await game.hintButton.click();

    await expect(game.hintedCell, 'Exactly one cell is suggested').toHaveCount(1);
    await expect(game.hintedCell, 'The suggested cell is empty').toHaveAttribute('data-state', 'empty');

    const hintedIndex = Number(await game.hintedCell.getAttribute('data-index'));
    const otherEmptyIndex = [0, 1, 2, 3, 4, 5, 6, 7, 8].find((i) => i !== hintedIndex)!;

    await game.play(otherEmptyIndex);

    await expect(game.hintedCell, 'Hint is cleared once a move is made').toHaveCount(0);
  });

  test('Human moves are disabled while the computer is thinking', async ({ game }) => {
    await game.cell(0).click();

    await expect(game.hintButton, 'Hint is disabled during the computer turn').toBeDisabled();

    await game.waitForComputerMove();

    await expect(game.hintButton, 'Hint is enabled again once it is the player turn').toBeEnabled();
  });
});

test.describe('New Game and Reset', () => {
  test('New Game btn clears an in-progress board back to the starting state', async ({ game }) => {
    await game.play(0);

    await game.newGameButton.click();

    await expect(game.status, 'Status returns to the player turn').toHaveAttribute('data-status', 'your-turn');
    await expectCellStates(game, 'empty');
  });

  test('Reset clears an in-progress board back to the starting state', async ({ game }) => {
    await game.play(0);

    await game.resetButton.click();

    await expect(game.status, 'Status returns to the player turn').toHaveAttribute('data-status', 'your-turn');
    await expectCellStates(game, 'empty');
  });
});
