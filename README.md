# Tic-Tac-Toe — UI/E2E Automation

Playwright + TypeScript automation suite for the Tic-Tac-Toe SUT (`sut/index.html`), covering the account create / log in / log out flows via the Page Object Model.

## Structure

```
sut/                     Bundled copy of the System Under Test (index.html)
src/
  pages/                 Page Objects (BasePage, AuthPage, GamePage)
  fixtures/              Custom Playwright fixtures (page objects + test data wiring)
  utils/                 Test data helpers (unique player names, etc.)
tests/
  e2e/auth/              create-account.spec.ts, login.spec.ts, logout.spec.ts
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

## Design notes

- **Page Object Model**: `AuthPage` models the register/login form (mode-aware via
  `data-mode`), `GamePage` models the authenticated shell (nav, logout, board).
  Locators are keyed off the app's `data-testid` attributes, not CSS/text, so
  tests are resilient to styling and copy changes.
- **Fixtures** (`src/fixtures/index.ts`) inject ready-to-use page objects and a
  `playerName` fixture that generates a unique name per test, so tests can run
  fully parallel without colliding on the app's "name already taken" rule.
- **Isolation**: each test gets a fresh Playwright browser context (and
  therefore fresh `localStorage`, where the app persists accounts/sessions),
  so no manual cleanup between tests is needed.
- **Coverage**: each flow's happy path plus the validation/error states the
  app actually implements (empty name, name too short, name already taken,
  no matching account) — verified by driving the real app during development
  before writing assertions.
