import type { Page } from '@playwright/test';

export class DynamicLoadingPage {
  readonly startButton;
  readonly loadingIndicator;
  // CSS fallback — #finish has no semantic role or accessible name
  readonly finishText;

  constructor(private readonly page: Page) {
    this.startButton = this.page.getByRole('button', { name: 'Start' });
    this.loadingIndicator = this.page.locator('#loading');
    this.finishText = this.page.locator('#finish');
  }

  async goto(): Promise<void> {
    await this.page.goto('/dynamic_loading/1');
  }

  async clickStart(): Promise<void> {
    await this.startButton.click();
    await this.loadingIndicator.waitFor({ state: 'hidden' });
  }
}
