import { test, expect } from '@playwright/test';

import { CheckboxesPage } from '../pages/checkboxes.page';

test.describe('Checkboxes page', () => {
  test('should check and uncheck checkbox one', async ({ page }) => {
    const checkboxesPage = new CheckboxesPage(page);
    await checkboxesPage.goto();

    await expect(checkboxesPage.checkboxOne).not.toBeChecked();

    await checkboxesPage.toggleCheckbox(0);
    await expect(checkboxesPage.checkboxOne).toBeChecked();

    await checkboxesPage.toggleCheckbox(0);
    await expect(checkboxesPage.checkboxOne).not.toBeChecked();
  });

  test('should uncheck and re-check checkbox two', async ({ page }) => {
    const checkboxesPage = new CheckboxesPage(page);
    await checkboxesPage.goto();

    await expect(checkboxesPage.checkboxTwo).toBeChecked();

    await checkboxesPage.toggleCheckbox(1);
    await expect(checkboxesPage.checkboxTwo).not.toBeChecked();

    await checkboxesPage.toggleCheckbox(1);
    await expect(checkboxesPage.checkboxTwo).toBeChecked();
  });
});
