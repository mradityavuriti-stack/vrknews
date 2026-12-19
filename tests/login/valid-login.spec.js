const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test.describe('User Login', () => {
  test('Valid user login', async ({ page }) => {
    const userEmail = process.env.VRKNEWS_USER_EMAIL;
    const userPassword = process.env.VRKNEWS_USER_PASSWORD;
    test.skip(!userEmail || !userPassword, 'Set VRKNEWS_USER_EMAIL and VRKNEWS_USER_PASSWORD to run this test.');

    const loginPage = new LoginPage(page);

    // Open the login page and select User login.
    await loginPage.openLoginPage();
    await loginPage.selectUserLogin();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.userLoginButton).toBeVisible();

    // Enter credentials for a provisioned active test user and submit.
    await loginPage.userLogin(userEmail, userPassword);

    // Verify that login succeeds and no login error is displayed.
    await expect(page).not.toHaveURL(/\/login$/);
    await expect(page.getByText('Wrong email or password.')).toHaveCount(0);
  });
});
