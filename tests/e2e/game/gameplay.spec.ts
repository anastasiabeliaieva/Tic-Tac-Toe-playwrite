import { test, expect } from '@fixtures/index';

test.describe('Game board', () => {
  test('Starts empty with the human to move on Easy difficulty', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);

    await Promise.all([
      expect(gamePage.status, 'Status shows it is the human turn').toHaveAttribute('data-status', 'your-turn'),
      expect(gamePage.status, 'Status text matches').toHaveText('Your turn (X)'),
      expect(gamePage.difficultySelect, 'Difficulty defaults to Easy').toHaveValue('easy'),
    ]);

    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} starts empty`).toHaveAttribute('data-state', 'empty');
    }
  });
});

test.describe('Making a move', () => {
  test('Marks the cell as X, locks the board while the computer replies, then returns control to the player', async ({
    authPage,
    gamePage,
    playerName,
  }) => {
    await authPage.createAccount(playerName);

    await gamePage.cell(4).click();

    await expect(gamePage.cell(4), 'Clicked cell is marked X').toHaveAttribute('data-state', 'x');
    for (let i = 0; i < 9; i++) {
      if (i === 4) continue;
      await expect(gamePage.cell(i), `Cell ${i} is locked while the computer is thinking`).toBeDisabled();
    }

    await gamePage.waitForComputerMove();

    await expect(gamePage.status, 'Turn returns to the player').toHaveAttribute('data-status', 'your-turn');
    const states = await Promise.all(Array.from({ length: 9 }, (_, i) => gamePage.cell(i).getAttribute('data-state')));
    expect(states.filter((s) => s === 'o'), 'The computer has made exactly one reply').toHaveLength(1);
  });

  test('Ignores clicks on a cell that is already taken', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);

    await gamePage.play(0);
    const stateAfterFirstMove = await gamePage.cell(0).getAttribute('data-state');

    await expect(gamePage.cell(0), 'Taken cell is disabled').toBeDisabled();
    await gamePage.cell(0).click({ force: true }).catch(() => undefined);

    await expect(gamePage.cell(0), 'Taken cell keeps its original mark').toHaveAttribute('data-state', stateAfterFirstMove!);
  });
});

test.describe('Difficulty', () => {
  test('Switching between Easy, Medium and Hard', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);

    await gamePage.difficultySelect.selectOption('medium');
    await expect(gamePage.difficultySelect, 'Medium is selected').toHaveValue('medium');

    await gamePage.difficultySelect.selectOption('hard');
    await expect(gamePage.difficultySelect, 'Hard is selected').toHaveValue('hard');

    await gamePage.difficultySelect.selectOption('easy');
    await expect(gamePage.difficultySelect, 'Easy is selected').toHaveValue('easy');
  });
});

test.describe('Hint', () => {
  test('Get Hint for one empty cell and clears the suggestion after the next move', async ({
    authPage,
    gamePage,
    playerName,
  }) => {
    await authPage.createAccount(playerName);

    await gamePage.hintButton.click();

    await expect(gamePage.hintedCell, 'Exactly one cell is suggested').toHaveCount(1);
    await expect(gamePage.hintedCell, 'The suggested cell is empty').toHaveAttribute('data-state', 'empty');

    const hintedIndex = Number(await gamePage.hintedCell.getAttribute('data-index'));
    const otherEmptyIndex = [0, 1, 2, 3, 4, 5, 6, 7, 8].find((i) => i !== hintedIndex)!;

    await gamePage.play(otherEmptyIndex);

    await expect(gamePage.hintedCell, 'Hint is cleared once a move is made').toHaveCount(0);
  });

  test('Human moves are disabled while the computer is thinking', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);

    await gamePage.cell(0).click();

    await expect(gamePage.hintButton, 'Hint is disabled during the computer turn').toBeDisabled();

    await gamePage.waitForComputerMove();

    await expect(gamePage.hintButton, 'Hint is enabled again once it is the player turn').toBeEnabled();
  });
});

test.describe('New Game and Reset', () => {
  test('New Game btn clears an in-progress board back to the starting state', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.play(0);

    await gamePage.newGameButton.click();

    await expect(gamePage.status, 'Status returns to the player turn').toHaveAttribute('data-status', 'your-turn');
    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} is empty again`).toHaveAttribute('data-state', 'empty');
    }
  });

  test('Reset clears an in-progress board back to the starting state', async ({ authPage, gamePage, playerName }) => {
    await authPage.createAccount(playerName);
    await gamePage.play(0);

    await gamePage.resetButton.click();

    await expect(gamePage.status, 'Status returns to the player turn').toHaveAttribute('data-status', 'your-turn');
    for (let i = 0; i < 9; i++) {
      await expect(gamePage.cell(i), `Cell ${i} is empty again`).toHaveAttribute('data-state', 'empty');
    }
  });
});
