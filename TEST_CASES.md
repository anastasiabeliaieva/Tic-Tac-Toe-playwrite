# Test Cases — Tic-Tac-Toe SUT

This document lists the detailed test cases behind the automated Playwright suite in
`tests/e2e/`. Every case here is automated; the "Automation" line names the exact spec
file and test title that implements it, so a case can be traced straight to its code and
vice versa.

## Legend

- **Priority** — High (blocks core user journeys / data integrity), Medium (secondary
  validation or UI state), Low (edge case / rarely-hit path).
- **Type** — Functional (happy path), Negative (invalid input / error handling), State
  (persistence, transitions, counters).
- **Preconditions** unless stated otherwise assume: fresh browser context (empty
  `localStorage`, no existing accounts or session) and the app loaded at `/`.

## Coverage summary

| Module | Cases | Spec file(s) |
|---|---|---|
| Authentication — Create Account | 4 | `tests/e2e/auth/create-account.spec.ts` |
| Authentication — Log In | 3 | `tests/e2e/auth/login.spec.ts` |
| Authentication — Log Out | 2 | `tests/e2e/auth/logout.spec.ts` |
| Game — Board & Moves | 3 | `tests/e2e/game/gameplay.spec.ts` |
| Game — Difficulty | 1 | `tests/e2e/game/gameplay.spec.ts` |
| Game — Hint | 2 | `tests/e2e/game/gameplay.spec.ts` |
| Game — New Game & Reset | 2 | `tests/e2e/game/gameplay.spec.ts` |
| Game — Outcomes (Win/Loss/Draw) | 4 | `tests/e2e/game/outcomes.spec.ts` |
| Profile | 5 | `tests/e2e/profile/profile.spec.ts` |
| Profile — Stats counting | 2 | `tests/e2e/profile/profile.spec.ts` |
| Profile — Delete Account | 2 | `tests/e2e/profile/profile.spec.ts` |
| History | 4 | `tests/e2e/history/history.spec.ts` |
| Theme (light/dark) | 6 | `tests/e2e/settings/theme.spec.ts` |
| Language | 5 | `tests/e2e/settings/language.spec.ts` |
| **Total** | **45** | |

---

## 1. Authentication — Create Account

### TC-AUTH-CA-01 — Create an account with a valid, unique name
- **Priority:** High · **Type:** Functional
- **Preconditions:** The chosen name is not already registered.
- **Steps:**
  1. Load the app; confirm the auth form is in Register mode.
  2. Enter a valid, unique player name (≥ 2 characters).
  3. Click **Create Account**.
- **Expected Result:**
  - The app navigates to the Play view.
  - Nav greeting reads "Hello, `<name>`".
  - **Log Out** button is visible.
  - The game board is visible.
  - The **Play** nav tab is marked active (`data-active="true"`).
- **Automation:** `create-account.spec.ts` › "Creates a new account and goes to Play view"

### TC-AUTH-CA-02 — Reject registration with an empty name
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. On the Register form, leave the name field empty.
  2. Click **Create Account**.
- **Expected Result:**
  - Error message "Please enter a name." is shown.
  - The form remains in Register mode (no account created).
- **Automation:** `create-account.spec.ts` › "Try to register with an empty name"

### TC-AUTH-CA-03 — Reject registration with a name that is already taken
- **Priority:** High · **Type:** Negative
- **Preconditions:** An account with the target name already exists.
- **Steps:**
  1. Register account A with name `N`.
  2. Log out.
  3. Attempt to register a new account, again with name `N`.
- **Expected Result:** Error message "This name is already taken. Try logging in." is shown; no duplicate account is created.
- **Automation:** `create-account.spec.ts` › "Try to register with a name that is already registered"

### TC-AUTH-CA-04 — Reject registration with a name shorter than 2 characters
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. Enter a 0-character (empty-after-trim) or 1-character name.
  2. Click **Create Account**.
- **Expected Result:** Error message "Name must be at least 2 characters." is shown for both the 0- and 1-character cases.
- **Automation:** `create-account.spec.ts` › "Try to register with a name shorter than 2 characters"

---

## 2. Authentication — Log In

### TC-AUTH-LI-01 — Log in with a previously registered account
- **Priority:** High · **Type:** Functional
- **Preconditions:** An account with name `N` exists and is currently logged out.
- **Steps:**
  1. Switch the auth form to Login mode.
  2. Enter `N`.
  3. Click **Log In**.
- **Expected Result:**
  - Nav greeting reads "Hello, `N`".
  - Game board and nav are visible.
  - **Play** tab is active.
- **Automation:** `login.spec.ts` › "Log in with a previously registered account"

### TC-AUTH-LI-02 — Reject login for a name with no matching account
- **Priority:** High · **Type:** Negative
- **Steps:**
  1. Switch to Login mode.
  2. Enter a name that has never been registered.
  3. Click **Log In**.
- **Expected Result:** Error message "No account with this name. Please register." is shown; form stays in Login mode.
- **Automation:** `login.spec.ts` › "Rejects a name with not existing account"

### TC-AUTH-LI-03 — Reject login with an empty name
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. Switch to Login mode.
  2. Leave the name field empty.
  3. Click **Log In**.
- **Expected Result:** Error message "Please enter a name." is shown.
- **Automation:** `login.spec.ts` › "Rejects an empty name"

---

## 3. Authentication — Log Out

### TC-AUTH-LO-01 — Log out returns to the auth screen and ends the session
- **Priority:** High · **Type:** Functional
- **Preconditions:** A user is logged in.
- **Steps:**
  1. Click **Log Out** in the nav.
- **Expected Result:**
  - Auth form is visible and in Register mode.
  - Nav and game board are hidden.
- **Automation:** `logout.spec.ts` › "Returns to the auth screen and ends the session"

### TC-AUTH-LO-02 — Logging out requires logging back in to reach Play again
- **Priority:** High · **Type:** State
- **Preconditions:** A user has just logged out.
- **Steps:**
  1. Reload / re-navigate to the app root.
- **Expected Result:** Auth form is shown (not auto-logged back in); board and nav remain hidden until the user logs in again.
- **Automation:** `logout.spec.ts` › "Requires logging back in to reach the Play view again"

---

## 4. Game — Board & Moves

### TC-GAME-BD-01 — Fresh game starts empty with the human to move
- **Priority:** High · **Type:** Functional
- **Preconditions:** A newly created account, first visit to the Play view.
- **Steps:**
  1. Observe the Play view immediately after account creation.
- **Expected Result:**
  - Status shows `data-status="your-turn"`, text "Your turn (X)".
  - Difficulty selector defaults to **Easy**.
  - All 9 cells are empty (`data-state="empty"`).
- **Automation:** `gameplay.spec.ts` › "Starts empty with the human to move on Easy difficulty"

### TC-GAME-MV-01 — Making a move marks the cell, locks the board during the computer's turn, then returns control
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. Click an empty cell (e.g. the center).
  2. Immediately inspect the other 8 cells.
  3. Wait for the computer to finish responding.
- **Expected Result:**
  - The clicked cell immediately shows `data-state="x"`.
  - While the computer is "thinking", every other cell is disabled (board locked).
  - Once the computer replies, status returns to `your-turn`, and exactly one cell now shows `data-state="o"`.
- **Automation:** `gameplay.spec.ts` › "Marks the cell as X, locks the board while the computer replies, then returns control to the player"

### TC-GAME-MV-02 — Clicking an already-taken cell has no effect
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. Play a move on a cell (it becomes occupied and disabled).
  2. Force-click the same, now-occupied cell again.
- **Expected Result:** The cell's mark is unchanged; no second move is registered.
- **Automation:** `gameplay.spec.ts` › "Ignores clicks on a cell that is already taken"

---

## 5. Game — Difficulty

### TC-GAME-DF-01 — Difficulty can be switched between Easy, Medium, and Hard
- **Priority:** Medium · **Type:** Functional
- **Steps:**
  1. Select **Medium** from the difficulty dropdown; verify selection.
  2. Select **Hard**; verify selection.
  3. Select **Easy**; verify selection.
- **Expected Result:** The dropdown's value matches each selection after it is made.
- **Automation:** `gameplay.spec.ts` › "Switching between Easy, Medium and Hard"

---

## 6. Game — Hint

### TC-GAME-HT-01 — Hint highlights exactly one empty cell and clears after the next move
- **Priority:** Medium · **Type:** Functional
- **Steps:**
  1. Click **Get Hint** on a fresh board.
  2. Inspect the board for a highlighted (`is-hint`) cell.
  3. Play a different empty cell (not the hinted one).
- **Expected Result:**
  - Exactly one cell carries the hint highlight, and it is empty.
  - After any move is made, the hint highlight is cleared.
- **Automation:** `gameplay.spec.ts` › "Get Hint for one empty cell and clears the suggestion after the next move"

### TC-GAME-HT-02 — Hint is disabled while the computer is thinking
- **Priority:** Low · **Type:** State
- **Steps:**
  1. Play a move.
  2. Immediately check the **Get Hint** button's state (before the computer replies).
  3. Wait for the computer's reply.
- **Expected Result:** **Get Hint** is disabled during the computer's turn and re-enabled once control returns to the player.
- **Automation:** `gameplay.spec.ts` › "Human moves are disabled while the computer is thinking"

---

## 7. Game — New Game & Reset

### TC-GAME-NG-01 — New Game clears an in-progress board
- **Priority:** High · **Type:** Functional
- **Preconditions:** At least one move has been played in the current game.
- **Steps:**
  1. Click **New Game**.
- **Expected Result:** Status returns to `your-turn`; all 9 cells are empty again.
- **Automation:** `gameplay.spec.ts` › "New Game btn clears an in-progress board back to the starting state"

### TC-GAME-NG-02 — Reset clears an in-progress board
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** At least one move has been played in the current game.
- **Steps:**
  1. Click **Reset**.
- **Expected Result:** Status returns to `your-turn`; all 9 cells are empty again (same observable effect as New Game on the board).
- **Automation:** `gameplay.spec.ts` › "Reset clears an in-progress board back to the starting state"

---

## 8. Game — Outcomes (Win / Loss / Draw)

> The computer opponent isn't fully deterministic on Medium/Easy, and even Hard can
> break ties on its opening move differently depending on timing. These cases are
> automated with a board-state-reactive strategy that retries (playing full games)
> until the targeted outcome is reached, rather than a hardcoded move sequence — see
> `src/utils/game-strategy.ts` and `GamePage.playUntilOutcome`.

### TC-GAME-OC-01 — Winning three in a row shows the win state
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. Play a game (Hard difficulty) taking every available winning move and blocking every threat, until three-in-a-row is achieved for X.
- **Expected Result:**
  - Status shows `data-status="human"`, text "You win!".
  - Exactly the 3 winning cells carry the win highlight (`is-win`).
  - All 9 cells are disabled (board locked).
- **Automation:** `outcomes.spec.ts` › "Winning three in a row shows the win state with the winning cells highlighted"

### TC-GAME-OC-02 — Losing to the computer shows the loss state
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. Play a game (Medium difficulty) deliberately avoiding own wins/blocks, until the computer completes three-in-a-row.
- **Expected Result:**
  - Status shows `data-status="computer"`, text "Computer wins.".
  - Exactly 3 cells carry the win highlight.
  - All 9 cells are disabled.
- **Automation:** `outcomes.spec.ts` › "Losing to the computer shows the loss state and locks the board"

### TC-GAME-OC-03 — A fully played game with no winner shows the draw state
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. Play a game (Medium difficulty) to a full, unwon board.
- **Expected Result:**
  - Status shows `data-status="draw"`, text "Draw.".
  - No cell carries the win highlight.
  - All 9 cells are filled and disabled.
- **Automation:** `outcomes.spec.ts` › "A fully played game with no winner shows the draw state"

### TC-GAME-OC-04 — New Game after a finished game starts a fresh, playable board
- **Priority:** Medium · **Type:** State
- **Preconditions:** A game has just ended (any outcome).
- **Steps:**
  1. Click **New Game**.
- **Expected Result:** Status returns to `your-turn`; all cells are empty and enabled again (board is playable, not stuck locked from the previous game).
- **Automation:** `outcomes.spec.ts` › "New Game starts a fresh board after a finished game"

---

## 9. Profile

### TC-PROF-01 — Profile shows the account name and starting stats
- **Priority:** High · **Type:** Functional
- **Preconditions:** A freshly created account with no games played.
- **Steps:**
  1. Open the **Profile** tab.
- **Expected Result:**
  - Name field is pre-filled with the account's name.
  - Win / Loss / Draw counters all read 0.
  - A non-empty "Created" date is shown.
- **Automation:** `profile.spec.ts` › "Profile tab is visible and shows the account name and starting stats"

### TC-PROF-02 — Updating the display name reflects across the app and persists
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. On Profile, change the name and click **Save Changes**.
  2. Check the confirmation message.
  3. Switch to the Play tab and check the nav greeting.
  4. Log out, then log back in with the new name.
- **Expected Result:**
  - "Saved." confirmation is shown.
  - Nav greeting immediately reflects the new name.
  - After logout/login (with the new name), the nav greeting still reflects the new name — the rename is persisted, not just an in-session UI change.
- **Automation:** `profile.spec.ts` › "Updates the display name and reflects it across the app"

### TC-PROF-03 — Changing the name to an empty value is rejected
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. Clear the name field.
  2. Attempt to submit (native browser validation should intervene, since the field is `required`).
- **Expected Result:**
  - The field fails native validity (`checkValidity()` is `false`).
  - No success message appears; the account name (and nav greeting) remain unchanged.
- **Automation:** `profile.spec.ts` › "Try to change an empty name and check validation"

### TC-PROF-04 — Changing the name to fewer than 2 characters is rejected
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. Enter a 1-character name into the profile name field.
- **Expected Result:** The field fails native validity (`minlength="2"` constraint).
- **Automation:** `profile.spec.ts` › "Try to change a name shorter than 2 characters and check validation"

### TC-PROF-05 — Renaming to a name already used by another account is rejected
- **Priority:** High · **Type:** Negative
- **Preconditions:** A second account with name `M` already exists.
- **Steps:**
  1. On the current account's Profile, change the name to `M` and save.
- **Expected Result:**
  - Error "Another account already uses this name." is shown.
  - The name field reverts to display the current (unchanged) account name.
- **Automation:** `profile.spec.ts` › "Try to change a name to one already used by another account"

---

## 10. Profile — Stats Counting

### TC-PROF-ST-01 — Win, loss, and draw counters increment correctly for each outcome
- **Priority:** High · **Type:** State
- **Steps:**
  1. Play at least one game to a win, one to a loss, and one to a draw.
  2. Open Profile.
- **Expected Result:** Win / Loss / Draw counters exactly match the number of games actually won, lost, and drawn — not off-by-one, not double counted, and not conflated between categories. (Verified against the true count of games played, since forcing a specific outcome against the computer can take more than one attempt — see the note on TC-GAME-OC-01..03.)
- **Automation:** `profile.spec.ts` › "Counts wins, losses, and draws correctly"

### TC-PROF-ST-02 — Wins accumulate across multiple games rather than being overwritten
- **Priority:** High · **Type:** State
- **Steps:**
  1. Play 3 separate games to a win (Hard difficulty).
  2. Open Profile.
- **Expected Result:** Win counter reads 3 (cumulative, not reset each game); Loss and Draw counters remain at 0.
- **Automation:** `profile.spec.ts` › "Accumulates wins across multiple games rather than overwriting the count"

---

## 11. Profile — Delete Account

### TC-PROF-DA-01 — Deleting the account (confirmed) logs the user out and removes the account
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. On Profile, click **Delete Account**.
  2. Accept the browser confirmation dialog.
  3. Attempt to log back in with the same name.
- **Expected Result:**
  - User is returned to the auth screen (Register mode); nav is hidden.
  - Logging in with the deleted account's name fails with "No account with this name. Please register." — the account and its data are actually gone, not just logged out.
- **Automation:** `profile.spec.ts` › "Deletes the account and returns to the auth screen"

### TC-PROF-DA-02 — Dismissing the delete confirmation keeps the account intact
- **Priority:** Medium · **Type:** Negative
- **Steps:**
  1. Click **Delete Account**.
  2. Dismiss (cancel) the confirmation dialog.
- **Expected Result:** The Profile view remains visible and the account name is unchanged — no deletion occurs.
- **Automation:** `profile.spec.ts` › "Keeps the account when the confirmation is dismissed"

---

## 12. History

### TC-HIST-01 — A fresh account shows an empty history state
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** No games played yet.
- **Steps:**
  1. Open the **History** tab.
- **Expected Result:**
  - Empty-state message "No games yet. Play one!" is shown.
  - Neither the history table nor the **Clear History** button is rendered.
- **Automation:** `history.spec.ts` › "Open History tab and verify that it shows an empty state for a fresh account"

### TC-HIST-02 — Completed games are recorded with date, difficulty, and result, newest first
- **Priority:** High · **Type:** Functional
- **Steps:**
  1. Play and finish a game on Hard difficulty.
  2. Play and finish a second game on Easy difficulty.
  3. Open History.
- **Expected Result:**
  - Two rows are listed, most recent first (row 0 = the Easy game just played, row 1 = the earlier Hard game).
  - Each row shows a non-empty date, the correct difficulty label (e.g. "Hard", "Easy"), and the correct result (`data-result` attribute and text, e.g. "Win"/"Loss"/"Draw") matching what actually happened in that game.
- **Automation:** `history.spec.ts` › "History record added for completed games with date, difficulty, and result, newest first"

### TC-HIST-03 — Clear History removes all entries and resets Profile stats
- **Priority:** High · **Type:** State
- **Preconditions:** At least one game has been played and recorded.
- **Steps:**
  1. Open History; confirm at least one row is present.
  2. Click **Clear History** and accept the confirmation dialog.
  3. Open Profile.
- **Expected Result:**
  - History returns to the empty state ("No games yet. Play one!").
  - Profile's win counter (and, by the same mechanism, loss/draw) is reset to 0 — clearing history is coupled to resetting the cumulative stats, not just the log.
- **Automation:** `history.spec.ts` › "Clear History removes all entries and resets profile stats"

### TC-HIST-04 — Dismissing the Clear History confirmation preserves the history
- **Priority:** Medium · **Type:** Negative
- **Preconditions:** At least one game has been played and recorded.
- **Steps:**
  1. Open History; confirm at least one row is present.
  2. Click **Clear History**, then dismiss (cancel) the confirmation dialog.
- **Expected Result:** The existing history row(s) remain visible — no data is cleared.
- **Automation:** `history.spec.ts` › "History does not change when the game confirmation is dismissed"

---

## 13. Theme (Light / Dark mode)

> The theme toggle (`btn-theme`) and language selector (`select-language`) live in the
> app's persistent header, outside the routed view — they are present and functional
> identically on the auth screen and on every authenticated view (Play, Profile,
> History). `data-theme` on `<html>` is the source of truth for the active theme, and
> the toggle's label always names the action it performs next ("Dark" while light is
> active, "Light" while dark is active).

### TC-THEME-01 — Auth screen: toggling switches between light and dark
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Fresh session (no theme set) — the app starts in light mode.
- **Steps:**
  1. On the auth screen, confirm the toggle reads "Dark".
  2. Click the toggle.
  3. Click the toggle again.
- **Expected Result:**
  - Before: `data-theme="light"`.
  - After the first click: `data-theme="dark"` and the toggle now reads "Light".
  - After the second click: back to `data-theme="light"` and the toggle reads "Dark" again.
- **Automation:** `theme.spec.ts` › "Auth screen: toggling switches between light and dark"

### TC-THEME-02 — Play view: toggling switches between light and dark
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Logged in, on the Play view.
- **Steps:** Same as TC-THEME-01, performed from the Play view.
- **Expected Result:** Same as TC-THEME-01 — the theme toggle behaves identically once authenticated.
- **Automation:** `theme.spec.ts` › "Play view: toggling switches between light and dark"

### TC-THEME-03 — Profile view: toggling switches between light and dark
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Logged in, on the Profile view.
- **Steps:** Same as TC-THEME-01, performed from the Profile view.
- **Expected Result:** Same as TC-THEME-01.
- **Automation:** `theme.spec.ts` › "Profile view: toggling switches between light and dark"

### TC-THEME-04 — History view: toggling switches between light and dark
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Logged in, on the History view.
- **Steps:** Same as TC-THEME-01, performed from the History view.
- **Expected Result:** Same as TC-THEME-01.
- **Automation:** `theme.spec.ts` › "History view: toggling switches between light and dark"

### TC-THEME-05 — Theme persists across tab navigation and a page reload
- **Priority:** High · **Type:** State
- **Steps:**
  1. Log in, switch to dark mode.
  2. Navigate Play → Profile → History.
  3. Reload the page.
- **Expected Result:** `data-theme="dark"` holds across every navigation and survives the reload (persisted, not just in-memory UI state); the toggle still reads "Light" after reload.
- **Automation:** `theme.spec.ts` › "Persists when navigating between tabs and across a page reload"

### TC-THEME-06 — Theme chosen before login carries over into the authenticated app
- **Priority:** Medium · **Type:** State
- **Steps:**
  1. On the (unauthenticated) auth screen, switch to dark mode.
  2. Create an account.
  3. Reload the page.
- **Expected Result:** Dark mode is still active immediately after login and after the reload — the setting is global (not tied to a specific account/session).
- **Automation:** `theme.spec.ts` › "Applies on the auth screen even when set before logging in"

---

## 14. Language

> Two languages are available: English (`en`, default, LTR) and Persian (`fa`, RTL).
> `lang` and `dir` on `<html>` are the structural signals checked in every case below;
> each case also checks one representative translated string for that view to confirm
> the translation itself (not just the attribute) actually changed.

### TC-LANG-01 — Auth screen: switching to Persian translates the UI and switches to RTL
- **Priority:** Medium · **Type:** Functional
- **Steps:**
  1. Confirm the auth screen starts in English (`dir="ltr"`, title "Welcome").
  2. Select Persian from the language dropdown.
  3. Select English again.
- **Expected Result:**
  - After switching to Persian: `dir="rtl"`, title reads "خوش آمدید".
  - After switching back to English: `dir="ltr"`, title reads "Welcome" again.
- **Automation:** `language.spec.ts` › "Auth screen: switching to Persian translates the UI and switches to RTL"

### TC-LANG-02 — Play view: switching to Persian translates the UI
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Logged in, on the Play view (starts in English).
- **Steps:**
  1. Select Persian from the language dropdown.
- **Expected Result:**
  - `dir="rtl"`.
  - Nav greeting, **Play** tab label, and **Log Out** label are all shown translated (e.g. the Play tab reads "بازی", Log Out reads "خروج").
- **Automation:** `language.spec.ts` › "Play view: switching to Persian translates the UI"

### TC-LANG-03 — Profile view: switching to Persian translates the UI
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Logged in, on the Profile view (starts in English, title "Your Profile").
- **Steps:**
  1. Select Persian from the language dropdown.
- **Expected Result:** `dir="rtl"`; Profile title reads "پروفایل شما".
- **Automation:** `language.spec.ts` › "Profile view: switching to Persian translates the UI"

### TC-LANG-04 — History view: switching to Persian translates the UI
- **Priority:** Medium · **Type:** Functional
- **Preconditions:** Logged in, on the History view (starts in English, title "Game History").
- **Steps:**
  1. Select Persian from the language dropdown.
- **Expected Result:** `dir="rtl"`; History title reads "تاریخچهٔ بازی‌ها".
- **Automation:** `language.spec.ts` › "History view: switching to Persian translates the UI"

### TC-LANG-05 — Language persists across tab navigation and a page reload
- **Priority:** High · **Type:** State
- **Steps:**
  1. Log in, switch to Persian on the Play view.
  2. Navigate to Profile; confirm it is already translated.
  3. Reload the page.
- **Expected Result:** `dir="rtl"` holds after navigating and after reload; the language dropdown still shows Persian selected — the choice is persisted, not just an in-memory UI change.
- **Automation:** `language.spec.ts` › "Persists when navigating between tabs and across a page reload"

---

## Out of scope / not covered by this suite

Noted for completeness, not because they were overlooked:

- **Cross-browser visual/CSS regressions** — the suite runs functionally identical
  assertions across Chromium, Firefox, and WebKit, but does not do visual/pixel
  comparison.
- **Full translation coverage** — Language cases check one representative translated
  string per view (plus the `dir`/`lang` attributes) as a structural signal that
  translation is wired up correctly; they do not assert every piece of copy on every
  view in Persian.
- **Direct manipulation of `localStorage`** to simulate corrupted/tampered account
  data — all state in these tests is produced by driving the UI, per standard E2E
  practice.
