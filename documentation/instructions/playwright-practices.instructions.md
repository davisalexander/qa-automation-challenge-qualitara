---
description: "Use when writing Playwright tests, page objects, fixtures, or configuring Playwright. Covers test structure, reliability patterns, CI readiness, and Playwright-specific conventions."
applyTo: "**/*.{ts,js}"
---

# Playwright Good Practices

## Test Structure

- Use the Page Object Model — one class per page/component, tests import page objects
- Place page objects in `pages/`, test data in `data/` or `fixtures/`
- Keep test files focused: one `describe` block per feature or page
- Use `test.describe()` to group related scenarios; use descriptive test names that state the expected outcome

## Data-Driven Tests

- Use `test.describe()` + loop or array-driven parameterization for data-driven tests
- Keep test data separate from test logic (external file or const array)
- Never copy-paste tests to vary inputs — parameterize instead

```ts
const loginCases = [
  { username: 'tomsmith', password: 'SuperSecretPassword!', shouldSucceed: true },
  { username: 'invalidUser', password: 'SuperSecretPassword!', shouldSucceed: false },
  { username: 'tomsmith', password: 'wrongPassword', shouldSucceed: false },
];

for (const { username, password, shouldSucceed } of loginCases) {
  test(`login with ${username} should ${shouldSucceed ? 'succeed' : 'fail'}`, async ({ page }) => {
    // test body
  });
}
```

## Reliability & Waiting — No Hardcoded Sleeps

- **STRICTLY FORBIDDEN**: `page.waitForTimeout()`, `setTimeout()`, `new Promise(r => setTimeout(r, ...))`, or any form of hardcoded delay
- Hardcoded sleeps mask flakiness, slow the suite, and break in CI — there are zero acceptable uses
- Instead, rely on Playwright's built-in auto-waiting: every action (`click`, `fill`, `check`) already waits for the element to be actionable
- For dynamic content that loads after an action, use web-first assertions:
  ```ts
  // GOOD — auto-retries until visible or timeout
  await expect(page.getByText('Hello World!')).toBeVisible();

  // FORBIDDEN
  await page.waitForTimeout(3000);
  ```
- For elements that appear after async loading, use `locator.waitFor()` only when you need to gate a non-assertion step:
  ```ts
  await page.getByRole('heading', { name: 'Done' }).waitFor({ state: 'visible' });
  ```
- Set reasonable timeouts in `playwright.config.ts` — 30s default action timeout, 60s test timeout

## Assertions — Web-First Only

- Always use Playwright's web-first assertions — they auto-retry until the condition is met or timeout expires
- Never extract a value first and then assert on it; let Playwright poll the DOM

| GOOD (web-first, auto-retrying) | BAD (snapshot, no retry) |
|---|---|
| `await expect(locator).toBeVisible()` | `expect(await locator.isVisible()).toBe(true)` |
| `await expect(locator).toHaveText('Done')` | `expect(await locator.textContent()).toBe('Done')` |
| `await expect(page).toHaveURL(/\/secure/)` | `expect(page.url()).toContain('/secure')` |
| `await expect(locator).toHaveCount(3)` | `expect(await locator.count()).toBe(3)` |

- Assert on user-visible outcomes, not internal DOM state
- Prefer `toContainText()` for partial matches and `toHaveText()` for exact matches

## Parallelism & Test Independence

- Every test must be fully self-contained — no shared state, no execution order dependency
- Tests must not rely on data created by another test; set up and tear down within each test or `beforeEach`
- Use `test.describe.configure({ mode: 'parallel' })` when tests in the same file are independent
- Never use `test.describe.serial()` unless tests genuinely require sequential execution (rare)
- Avoid shared `let` variables mutated across tests — instantiate page objects in `beforeEach`
- If tests share a logged-in session, use `storageState` in project config rather than a setup test that others depend on

## Execution Limits

- **CI workers cap: 3** — set `workers: 3` in CI to prevent resource exhaustion and flakiness
- Use `process.env.CI` to toggle between CI and local settings:
  ```ts
  // playwright.config.ts
  workers: process.env.CI ? 3 : undefined, // undefined = Playwright auto-detects locally
  ```
- Do not set `fullyParallel: false` globally — keep parallel execution on and ensure tests are independent instead
- For local development, let Playwright auto-detect the optimal worker count (omit or use `undefined`)

## Error Handling & Failure Artifacts

- **Never wrap test logic in `try/catch`** — let assertions throw naturally so Playwright captures the failure context
- `try/catch` in tests swallows failures, hides stack traces, and defeats Playwright's built-in reporting
- If you need cleanup logic, use `test.afterEach()` — it runs regardless of pass/fail
- Configure failure artifacts in `playwright.config.ts`, not in test code:
  ```ts
  use: {
    screenshot: 'only-on-failure',        // auto-capture on failure, zero noise on success
    trace: 'retain-on-failure',            // full trace retained only when test fails
    video: 'retain-on-failure',            // optional — retain video on failure for debugging
  },
  ```
- **`retain-on-failure`** is preferred over `on-first-retry` — it captures artifacts even on the first run, which matters when `retries: 0` locally
- Never manually call `page.screenshot()` inside tests for failure capture — the config handles it

## Configuration (`playwright.config.ts`)

- Use `projects` to define browser matrix (chromium, firefox, webkit)
- Enable `trace: 'retain-on-failure'` and `screenshot: 'only-on-failure'`
- Set `workers: process.env.CI ? 3 : undefined`
- Use `baseURL` to avoid hardcoded URLs in tests
- Set `retries: process.env.CI ? 1 : 0` for CI flake resilience
- Example config skeleton:
  ```ts
  import { defineConfig, devices } from '@playwright/test';

  export default defineConfig({
    testDir: './tests',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 1 : 0,
    workers: process.env.CI ? 3 : undefined,
    reporter: [['html', { open: 'never' }]],
    use: {
      baseURL: 'https://the-internet.herokuapp.com',
      screenshot: 'only-on-failure',
      trace: 'retain-on-failure',
    },
    projects: [
      { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    ],
  });
  ```

## CI (GitHub Actions)

- Cache `node_modules` and Playwright browsers (`~/.cache/ms-playwright`)
- Upload HTML report and traces as artifacts **only on failure** using `if: ${{ failure() }}`
- Run with `npx playwright test` — never with `jest` or `mocha`
- Use `--workers=3` as a CLI override in the workflow — CLI flags take precedence over `playwright.config.ts`
- Key workflow steps:
  ```yaml
  name: Playwright Tests
  on:
    push:
      branches: [main]
    pull_request:
      branches: [main]

  jobs:
    test:
      runs-on: ubuntu-latest
      steps:
        - uses: actions/checkout@v4

        - uses: actions/setup-node@v4
          with:
            node-version: 20

        - name: Cache node_modules
          uses: actions/cache@v4
          with:
            path: node_modules
            key: ${{ runner.os }}-node-${{ hashFiles('package-lock.json') }}
            restore-keys: ${{ runner.os }}-node-

        - name: Install dependencies
          run: npm ci

        - name: Cache Playwright browsers
          uses: actions/cache@v4
          with:
            path: ~/.cache/ms-playwright
            key: ${{ runner.os }}-playwright-${{ hashFiles('package-lock.json') }}
            restore-keys: ${{ runner.os }}-playwright-

        - name: Install Playwright browsers
          run: npx playwright install --with-deps chromium

        - name: Run Playwright tests
          run: npx playwright test --workers=3

        - name: Upload report
          if: ${{ failure() }}
          uses: actions/upload-artifact@v4
          with:
            name: playwright-report
            path: playwright-report/

        - name: Upload traces
          if: ${{ failure() }}
          uses: actions/upload-artifact@v4
          with:
            name: playwright-traces
            path: test-results/
  ```

## Anti-Patterns

- No `page.evaluate()` for assertions — use web-first assertions
- No `sleep` or `waitForTimeout` — rely on auto-waiting
- No hardcoded URLs in tests — use `baseURL` and relative paths
- No test interdependency - each test must run independently and in isolation
- No manual `page.screenshot()` for failure capture — use config-level `screenshot: only-on-failure`
- No `test.describe.serial()` unless tests truly cannot run independently
- No unlimited workers in CI — always cap at 3 to prevent flakiness and resource issues
