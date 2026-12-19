const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test.describe('User Login', () => {
  test('Require a password', async ({ page }) => {
    const userEmail = process.env.VRKNEWS_USER_EMAIL;
    test.skip(!userEmail, 'Set VRKNEWS_USER_EMAIL to run this test with a user account.');

    const loginPage = new LoginPage(page);

    // Open the login page and select User login.
    await loginPage.openLoginPage();
    await loginPage.selectUserLogin();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.userLoginButton).toBeVisible();

    // Enter a valid-format email, leave Password empty, and submit.
    await loginPage.userLogin(userEmail, '');

    // Verify the validation message and remain on the login page.
    await expect(page.getByText('Enter your email and a password of at least 6 characters.')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
