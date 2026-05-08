# QA Automation Challenge

Playwright + TypeScript test suite for [The Internet](https://the-internet.herokuapp.com) demo app. Covers data-driven login testing, dynamic content loading, and form interaction with full CI/CD integration.

## Prerequisites

- Node.js 20+
- npm

## Setup

```bash
npm ci
npx playwright install --with-deps chromium
```

## Running Tests

```bash
# Run all tests
npm test

# Run in headed mode (see the browser)
npm run test:headed

# Run with Playwright UI
npm run test:ui

# View HTML report after a run
npm run report
```

## Test Scenarios

| Scenario | File | Description |
|----------|------|-------------|
| Login (data-driven) | `tests/login.spec.ts` | 3 credential sets (valid, invalid username, invalid password) parameterized via loop |
| Dynamic loading | `tests/dynamic-loading.spec.ts` | Clicks Start, waits for loading to finish using auto-waiting, asserts finish text |
| Checkboxes | `tests/checkboxes.spec.ts` | Toggles both checkboxes, asserts checked/unchecked state changes |

## Project Structure

```
├── pages/                          # Page Object Model classes
│   ├── login.page.ts
│   ├── dynamic-loading.page.ts
│   └── checkboxes.page.ts
├── tests/                          # Test spec files
│   ├── login.spec.ts
│   ├── dynamic-loading.spec.ts
│   └── checkboxes.spec.ts
├── documentation/
│   ├── instructions/               # Copilot coding instructions
│   ├── prompts/                    # Copilot prompt templates
│   ├── ai-sessions/                # AI tool session logs
│   ├── test-execution-evidence/    # Playwright report PDF
│   └── requirements.md             # Project requirements (source of truth)
├── ai-sessions/                    # Root-level pointer (required by challenge)
├── .github/
│   └── workflows/tests.yml         # CI pipeline
├── playwright.config.ts            # Playwright configuration
├── tsconfig.json                   # TypeScript strict config
└── eslint.config.mjs               # ESLint flat config
```

## Design Decisions and Technical Trade-offs

- **Page Object Model**: I chose POM from the start because I wanted each page to have a dedicated class with readonly locators and async action methods. I kept assertions strictly in test files — never in page objects — so the tests remain the single source of truth for expected behavior. I injected this pattern into the Copilot instruction files early on to ensure consistency across all generated code.
- **Locator strategy**: I prioritized `getByRole()`, `getByLabel()`, and `getByText()` over CSS selectors because they mirror how users interact with the page. I only fell back to CSS when no semantic alternative existed (e.g., `#flash`), and in those cases I always left a justification comment explaining why.
- **Data-driven login**: I defined test data as a typed const array and iterated with a `for...of` loop. I didn't want copy-pasted tests — if a new credential set needs testing, I just add an entry to the array.
- **Dynamic loading reliability**: I refused to use hardcoded sleeps. I went with `waitFor({ state: 'hidden' })` on the loading indicator combined with web-first assertions on the finish text because this handles CI timing naturally.
  - Copilot initially suggested `waitForTimeout()`, but I overrode that decision — I wanted the test to adapt to any environment speed without fragile timing assumptions.
  - The combination of `waitFor({ state: 'hidden' })` on the spinner plus `toBeVisible()`/`toHaveText()` on the result means the test self-adjusts regardless of network or machine speed.
- **CI workers capped at 3**: I set this in both `playwright.config.ts` (`workers: process.env.CI ? 3 : undefined`) and as a CLI override (`--workers=3`) in the workflow. I wanted to respect CI resource limits while still running tests in parallel.
- **Parameterized CI workflow**: I extracted `NODE_VERSION`, `PLAYWRIGHT_BROWSER`, and `PLAYWRIGHT_WORKERS` into workflow-level `env` variables so I only define each value once. If I need to bump Node or switch browsers, it's a single-line change.
- **Failure artifacts only**: I configured screenshots, traces, and video to capture only on failure. I didn't want clean runs cluttering CI storage with unnecessary artifacts.
- **Playwright native over Cucumber/BDD**: I considered Gherkin but decided against it. For a technical challenge like this, BDD introduces abstraction without adding clarity. I relied on Playwright's native `test.describe` and descriptive test names to provide sufficient narrative structure without the overhead of a Gherkin layer.
- **Branching strategy**: I worked directly on `main` since this is a solo take-home challenge with no collaborators or open PRs. A separate branch would add process overhead without value here — reviewers will clone the default branch directly.

## Reliability Testing

I knew Scenario 2 (dynamic loading) would be the tricky one — network latency and CI resource contention can easily cause flaky failures if the wait strategy is wrong.

When the dynamic loading test started failing intermittently, I ran the suite **25 times in headed mode** so I could watch the browser behavior in real time. This helped me confirm that the loading spinner timing was the root cause, and it validated my decision to use `waitFor({ state: 'hidden' })` combined with web-first assertions instead of `waitForTimeout()`.

Once I fixed the approach, I ran the full suite with `--repeat-each=25` and `--workers=12` — all **150 test executions passed with 0 failures** (6 tests × 25 repeats). This gave me confidence that the suite is stable and that the dynamic loading strategy handles timing reliably without hardcoded sleeps.

The Playwright HTML report covering all 150 executions is available as a PDF in `documentation/test-execution/playwright-report.pdf`.

## AI Usage

I used GitHub Copilot (VS Code Agent mode) throughout the entire project. Here's how I leveraged it:

- I treated `requirements.md` as the single source of truth — I cross-referenced all instructions, prompts, config, and test code against it to ensure full coverage
- I created Copilot instruction files (`documentation/instructions/`) to enforce my coding standards for locators, TypeScript linting, and Playwright best practices
- I built prompt templates (`documentation/prompts/`) for scaffolding page objects and test files so the generation stayed consistent
- I used Copilot to generate page objects and test specs, then reviewed them against my instruction rules
- I ran multiple cross-file consistency audits to catch misalignments between instructions, prompts, config, and test code
- I set up the CI workflow, ESLint config, and project structure with Copilot assistance, always validating against the requirements

Session logs are available in the `documentation/ai-sessions/` folder.

<details>
<summary>Regex to extract user prompts from chat.json</summary>

```
"message":\s*\{\s*"text":\s*"([^"]*)"
```

Capture group 1 contains the user input text. Apply with any tool that supports regex (VS Code search, `grep -oP`, `jq`, etc.).

</details>
