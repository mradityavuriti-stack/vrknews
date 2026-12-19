const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test.describe('User Login', () => {
  test('Reject an incorrect password', async ({ page }) => {
    const userEmail = process.env.VRKNEWS_USER_EMAIL;
    test.skip(!userEmail, 'Set VRKNEWS_USER_EMAIL to a provisioned test account to run this test.');

    const loginPage = new LoginPage(page);

    // Open the login page and select User login.
    await loginPage.openLoginPage();
    await loginPage.selectUserLogin();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.userLoginButton).toBeVisible();

    // Enter a provisioned test account email and an intentionally incorrect password.
    await loginPage.userLogin(userEmail, `Invalid-${Date.now()}-Password`);

    // Verify the generic error and remain on the login page.
    await expect(page.getByText('Wrong email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
