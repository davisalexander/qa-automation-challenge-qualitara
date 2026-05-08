---
description: "Scaffold a new Playwright page object class for a given page or component"
agent: "agent"
argument-hint: "Page name and URL path, e.g. 'Login /login'"
tools: [fetch]
---

Create a new Playwright page object file. Follow these rules from the project instructions:

- [Locator conventions](./../instructions/playwright-locators.instructions.md)
- [Playwright practices](./../instructions/playwright-practices.instructions.md)
- [TypeScript linting](./../instructions/typescript-linting.instructions.md)

## Requirements

1. **File location**: Create the file at `pages/<name>.page.ts` (lowercase, kebab-case)
2. **Class structure**:
   - Import `type { Page }` from `@playwright/test` (add `Locator` only if needed for typed properties)
   - Constructor accepts `private readonly page: Page`
   - Define all locators as `readonly` properties initialized in the class body
3. **Locator strategy** (in priority order):
   - `getByRole()` with `{ name }` — buttons, links, headings
   - `getByLabel()` — form inputs with labels
   - `getByPlaceholder()` — inputs without visible labels
   - `getByText()` — static text elements
   - `getByTestId()` — only when no semantic option exists
   - CSS selectors — last resort only
4. **Action methods**:
   - One method per user interaction (e.g. `login()`, `submitForm()`)
   - All methods must be `async` and `await` every Playwright call
   - Methods should not contain assertions — assertions belong in tests
5. **Naming**:
   - Locator names describe purpose: `submitButton`, `usernameInput`, `errorMessage`
   - Method names describe the user action: `login()`, `toggleCheckbox()`, `clickStart()`

## Output format

```ts
import type { Page } from '@playwright/test';

export class {{PageName}}Page {
  readonly someElement = this.page.getByRole('button', { name: '...' });

  constructor(private readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto('{{url-path}}');
  }

  async someAction(): Promise<void> {
    // action implementation
  }
}
```
