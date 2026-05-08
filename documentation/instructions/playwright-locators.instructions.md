---
description: "Use when writing Playwright locators, selectors, or interacting with page elements. Covers locator strategy hierarchy, anti-patterns, and resilient selector practices."
applyTo: "**/*.{ts,js}"
---

# Playwright Locator Best Practices

## Locator Priority (most preferred → least)

1. **User-facing attributes** — `getByRole()`, `getByText()`, `getByLabel()`, `getByPlaceholder()`
2. **Test IDs** — `getByTestId()` (when no semantic role exists)
3. **CSS selectors** — `page.locator('css=...')` (only when above options aren't viable)
4. **XPath** — avoid entirely unless absolutely necessary

## Prefer Built-in Locator Methods

```ts
// GOOD — resilient, readable, user-facing
page.getByRole('button', { name: 'Submit' });
page.getByLabel('Username');
page.getByText('Welcome to the Secure Area');
page.getByPlaceholder('Enter your username');

// AVOID — brittle, tied to DOM structure
page.locator('#content > div > div:nth-child(2) > button');
page.locator('div.flash.success');
```

## Locator Rules

- Never use auto-generated or positional selectors (`nth-child`, `nth-of-type`)
- Never chain more than two levels of DOM traversal
- Use `locator.filter()` to narrow within a section rather than complex CSS
- Prefer `page.getByRole()` with `{ name }` option over bare tag selectors
- Use `exact: true` on text locators when partial matches could be ambiguous

## Page Object Locators

- Define locators as readonly properties or getters — not methods that rebuild on every call
- Keep locators in the page object, never inline them in test files
- Name locators after their purpose, not their HTML tag: `submitButton` not `formBtn`

## Example

```ts
import type { Page } from '@playwright/test';

export class LoginPage {
  readonly usernameInput = this.page.getByLabel('Username');
  readonly passwordInput = this.page.getByLabel('Password');
  readonly loginButton = this.page.getByRole('button', { name: 'Login' });
  readonly successMessage = this.page.getByText('You logged into a secure area!');
  // CSS fallback — #flash has no semantic role or accessible name
  readonly flashMessage = this.page.locator('#flash');

  constructor(private readonly page: Page) {}
}
```
