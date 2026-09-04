# Tic-Tac-Toe — UI/E2E Automation

Playwright + TypeScript automation suite for the Tic-Tac-Toe SUT (`sut/index.html`),
covering account creation/login/logout, gameplay (moves, difficulty, hint, new
game/reset, win/loss/draw outcomes), profile management and stats, game history, and
the app's theme and language settings — via the Page Object Model.

See [TEST_CASES.md](TEST_CASES.md) for the detailed test case list behind this suite.

## Structure

```
sut/                     Bundled copy of the System Under Test (index.html)
src/
  pages/                 Page Objects: BasePage (theme/language, shared by all pages),
                         AuthPage, GamePage, ProfilePage, HistoryPage
  fixtures/              Custom Playwright fixtures (page objects + test data wiring)
  utils/                 Test data helpers, computer-opponent play strategies,
                         and the retry-until-outcome helper used by outcome tests
tests/
  e2e/auth/              create-account.spec.ts, login.spec.ts, logout.spec.ts
  e2e/game/              gameplay.spec.ts (board, moves, difficulty, hint, new game/reset),
                         outcomes.spec.ts (win/loss/draw)
  e2e/profile/           profile.spec.ts (name, validation, stats, delete account)
  e2e/history/           history.spec.ts (log entries, clear history)
  e2e/settings/          theme.spec.ts, language.spec.ts
playwright.config.ts     Runner config: browsers, reporters, local web server
```

## Setup

```bash
npm install
npx playwright install     # first time only, downloads browser binaries
```

Tests serve `sut/` over HTTP via a local static server (started automatically by
Playwright's `webServer`), rather than opening the file directly with `file://`.
To point at a different copy of the app instead, copy `.env.example` to `.env`
and set `SUT_DIR` to the folder containing `index.html`.

## Running tests

```bash
npm test                # headless, all browsers (chromium, firefox, webkit)
npm run test:chromium   # single browser, faster local loop
npm run test:headed     # watch the browser
npm run test:ui         # Playwright's interactive UI mode
npm run test:debug      # step through with the inspector
npm run report          # open the last HTML report
npm run typecheck       # tsc --noEmit
```

CI runs the full suite (`npm test`) on every push/PR to `main` via
`.github/workflows/playwright.yml` and uploads the HTML report as an artifact.

## Design notes

- **Page Object Model, kept to interaction only**: `AuthPage` models the register/login
  form (mode-aware via `data-mode`); `GamePage` models the authenticated shell and Play
  view (nav, board, difficulty, hint, new game/reset) but only exposes locators and
  single-step interactions (`play(index)`, `states()`, `waitForComputerMove()`);
  `ProfilePage` and `HistoryPage` model their respective views. `BasePage` holds the
  theme toggle and language selector, since those controls live in the app's persistent
  header and are identical across every page. Locators are keyed off the app's
  `data-testid` attributes, not CSS/text, so tests are resilient to styling and copy
  changes. Multi-step orchestration (driving a full game, retrying until an outcome)
  deliberately lives in `src/utils/`, not on the page object, so page objects stay a
  thin, reusable interaction layer.
- **Fixtures** (`src/fixtures/index.ts`) inject ready-to-use page objects and a
  `playerName` fixture that generates a unique name per test, so tests can run fully
  parallel without colliding on the app's "name already taken" rule. A `game` fixture
  provides a `GamePage` for an account that's already been created and logged in, for
  tests where that's just setup, not the thing under test; tests that need to exercise
  the auth flow itself still use `authPage` + `gamePage` directly.
- **Isolation**: each test gets a fresh Playwright browser context (and
  therefore fresh `localStorage`, where the app persists accounts/sessions),
  so no manual cleanup between tests is needed.
- **Non-deterministic computer opponent**: the AI isn't fully deterministic across
  runs — Medium/Easy pick randomly among reasonable moves, and even Hard can break
  ties on its opening move differently depending on timing. Outcome-dependent tests
  (`outcomes.spec.ts`, the stats-counting tests in `profile.spec.ts`) therefore drive
  the game with a board-state-reactive strategy (`src/utils/game-strategy.ts`) and
  retry full games until the targeted outcome is reached (`src/utils/game-play.ts`'s
  `playUntilOutcome`/`playUntilTallied`, both built on one shared retry core),
  tallying every game actually played rather than assuming a fixed number — a
  hardcoded move sequence was tried first and turned out to be flaky for exactly this
  reason.
- **Coverage**: each flow's happy path plus the validation/error states the app
  actually implements — verified by driving the real app during development before
  writing assertions. See [TEST_CASES.md](TEST_CASES.md) for the full breakdown.
