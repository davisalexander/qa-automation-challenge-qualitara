import type { Page } from '@playwright/test';

export class LoginPage {
  readonly usernameInput;
  readonly passwordInput;
  readonly loginButton;
  // CSS fallback — #flash has no semantic role or accessible name
  readonly flashMessage;

  constructor(private readonly page: Page) {
    this.usernameInput = this.page.getByLabel('Username');
    this.passwordInput = this.page.getByLabel('Password');
    this.loginButton = this.page.getByRole('button', { name: 'Login' });
    this.flashMessage = this.page.locator('#flash');
  }

  async goto(): Promise<void> {
    await this.page.goto('/login');
  }

  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
