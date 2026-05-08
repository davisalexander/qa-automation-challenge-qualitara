import { test, expect } from '@playwright/test';

import { LoginPage } from '../pages/login.page';

const loginCases = [
  {
    username: 'tomsmith',
    password: 'SuperSecretPassword!',
    shouldSucceed: true,
    description: 'valid credentials',
    expectedMessage: 'You logged into a secure area!',
  },
  {
    username: 'invalidUser',
    password: 'SuperSecretPassword!',
    shouldSucceed: false,
    description: 'invalid username',
    expectedMessage: 'Your username is invalid!',
  },
  {
    username: 'tomsmith',
    password: 'wrongPassword',
    shouldSucceed: false,
    description: 'invalid password',
    expectedMessage: 'Your password is invalid!',
  },
];

test.describe('Login page', () => {
  for (const { username, password, shouldSucceed, description, expectedMessage } of loginCases) {
    test(`login with ${description} should ${shouldSucceed ? 'succeed' : 'fail'}`, async ({ page }) => {
      const loginPage = new LoginPage(page);
      await loginPage.goto();
      await loginPage.login(username, password);

      if (shouldSucceed) {
        await expect(page).toHaveURL(/\/secure/);
      }

      await expect(loginPage.flashMessage).toContainText(expectedMessage);
    });
  }
});
