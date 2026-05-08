import type { Page } from '@playwright/test';

export class CheckboxesPage {
  readonly checkboxOne;
  readonly checkboxTwo;

  constructor(private readonly page: Page) {
    this.checkboxOne = this.page.getByRole('checkbox').nth(0);
    this.checkboxTwo = this.page.getByRole('checkbox').nth(1);
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkboxes');
  }

  async toggleCheckbox(index: number): Promise<void> {
    await this.page.getByRole('checkbox').nth(index).click();
  }
}
