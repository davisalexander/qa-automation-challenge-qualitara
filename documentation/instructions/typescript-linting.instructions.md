---
description: "Use when writing or reviewing TypeScript and JavaScript code. Covers ESLint conventions, formatting rules, and TypeScript strictness for Playwright test projects."
applyTo: "**/*.{ts,js}"
---

# TypeScript & JavaScript Linting Standards

## Strict TypeScript

- Enable `strict: true` in `tsconfig.json` — no implicit `any`, no unchecked index access
- Prefer explicit return types on exported functions and test helpers
- Use `const` by default; `let` only when reassignment is needed; never `var`

## ESLint Configuration

- Use flat config (`eslint.config.mjs`) — not legacy `.eslintrc`
- Extend `@typescript-eslint/recommended` and `playwright/recommended`

## ESLint Rules to Enforce

- Use `@typescript-eslint/no-floating-promises` — always `await` async calls, especially Playwright actions
- Use `@typescript-eslint/no-unused-vars` with `argsIgnorePattern: "^_"`
- Prefer `===` over `==` (eqeqeq)
- No `console.log` in test files — use Playwright's built-in reporting and `test.info()` annotations

## Formatting

- Use single quotes for strings
- Use semicolons at end of statements
- Max line length: 120 characters
- Trailing commas in multiline objects and arrays (`es5` style)
- 2-space indentation

## Import Order

1. Node built-ins (`path`, `fs`)
2. Third-party (`@playwright/test`)
3. Project modules (page objects, fixtures, test data)
4. Separate groups with a blank line

## Example

```ts
import { test, expect } from '@playwright/test';

import { LoginPage } from '../pages/login.page';
import { credentials } from '../data/credentials';

test('should reject invalid username', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.login(credentials.invalid.username, credentials.invalid.password);
  await expect(loginPage.flashMessage).toContainText('Your username is invalid!');
});
```


