# Bug reports — Tic-Tac-Toe SUT

## Report summary

| Module | Bug |
|---|---|---|
| "Get Hint" suggests already-occupied cells |
| "X" changed to "O" during game in High difficulty |
| Difficulty does not match the level |
| **Total** | **4** | |

---

## 1. "Get Hint" suggests already-occupied cells

- **Priority:** High · **Type:** Functional
- **Preconditions:** User logedin and game tab opened
- **Environment:** Chrome, Tic-Tac-Toe web app, Medium/Easy difficulty
- **Steps:**
  Chose Middle dificalty 
  Start a new game, play a few moves (either as X)
  Once the computer (O) has responded, click Get Hint | repeat few times if it is not reproducing
  Observe the highlighted cell 
- **Expected Result:**
  - "Get Hint" should highlight an empty, legally playable cell as a move suggestion for the current player (X).

- **Actual behavior:**
  - On multiple occasions, the yellow hint highlight appeared around a cell that was already occupied by an O (a piece placed by the computer). This happened twice in the recording, in two separate games — e.g. board state X O X / _ O _ / _ _ _, hint highlighted the center cell which already contained "O".

- **Impact:**
  - Suggests an illegal/impossible move, misleading the player and undermining the hint feature's usefulness. Suggests the hint logic may be reading a stale board state or miscalculating cell indices.

## 2. "X" changed to "O" during game in High difficulty

- **Priority:** High · **Type:** Functional
- **Preconditions:** User logedin and game tab opened
- **Environment:** Chrome, Tic-Tac-Toe web app, High difficulty
- **Steps:**
  Chose High dificalty 
  Start a new game, play a few moves (either as X) | repeat few times if it is not
  Observe cells with X
- **Expected Result:**
  - X cells stays X.

- **Actual behavior:**
  - X changed to O during a game.

## 3. Difficulty does not match the level

- **Priority:** High · **Type:** Functional
- **Preconditions:** User logedin and game tab opened
- **Environment:** Chrome, Tic-Tac-Toe web app
- **Steps:**
  Chose High difficalty 
  Start a new game, play moves in cels 1 | 4 | 7
  Observe Game results -> User won
  Chose Middle difficalty 
  Start a new game, play moves in cels 1 | 4 | 7
  Observe Game results
- **Expected Result:**
  - High difficalty shold be hurder to win than Middle difficalty


- **Actual behavior:**
  - High difficalty easier to win than Middle difficalty