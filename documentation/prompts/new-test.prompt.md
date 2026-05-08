---
description: "Scaffold a new Playwright test file for a given page or feature"
agent: "agent"
argument-hint: "Feature name and page, e.g. 'login scenarios for /login'"
---

Create a new Playwright test file. Follow these rules from the project instructions:

- [Playwright practices](./../instructions/playwright-practices.instructions.md)
- [Locator conventions](./../instructions/playwright-locators.instructions.md)
- [TypeScript linting](./../instructions/typescript-linting.instructions.md)

## Requirements

1. **File location**: Create the file at `tests/<feature>.spec.ts` (lowercase, kebab-case)
2. **Imports**:
   - `import { test, expect } from '@playwright/test'`
   - Import the relevant page object(s) from `../pages/`
3. **Structure**:
   - Wrap all tests in a `test.describe('Feature Name', () => { ... })` block
   - Use a `test.beforeEach()` to navigate and instantiate the page object
   - Each test name must state the expected outcome: `'should display error for invalid credentials'`
4. **Data-driven tests** (when multiple inputs are needed):
   - Define test data as a typed const array above the describe block
   - Loop over the array to generate tests — never copy-paste
5. **Assertions**:
   - Use only web-first assertions: `toBeVisible()`, `toHaveText()`, `toHaveURL()`, `toHaveCount()`
   - Never extract values before asserting — let Playwright auto-retry
6. **Reliability**:
   - No `waitForTimeout()`, `setTimeout()`, or hardcoded delays — ever
   - Rely on auto-waiting and web-first assertions for dynamic content
7. **Independence**: Each test must work in isolation — no shared state between tests

## Output format

```ts
import { test, expect } from '@playwright/test';

import { {{PageName}}Page } from '../pages/{{page-file}}.page';

test.describe('{{Feature Name}}', () => {
  let featurePage: {{PageName}}Page;

  test.beforeEach(async ({ page }) => {
    featurePage = new {{PageName}}Page(page);
    await featurePage.goto();
  });

  test('should do expected thing', async ({ page }) => {
    // arrange, act, assert using featurePage
  });
});
```
