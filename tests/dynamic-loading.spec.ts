import { test, expect } from '@playwright/test';

import { DynamicLoadingPage } from '../pages/dynamic-loading.page';

test.describe('Dynamic loading page', () => {
  test('should display finish text after clicking Start', async ({ page }) => {
    const dynamicLoadingPage = new DynamicLoadingPage(page);
    await dynamicLoadingPage.goto();

    await dynamicLoadingPage.clickStart();

    await expect(dynamicLoadingPage.loadingIndicator).toBeHidden();
    await expect(dynamicLoadingPage.finishText).toBeVisible();
    await expect(dynamicLoadingPage.finishText).toHaveText('Hello World!');
  });
});
