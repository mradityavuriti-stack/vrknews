const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test.describe('User Login', () => {
  test('Reject an unknown email', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Open the login page and select User login.
    await loginPage.openLoginPage();
    await loginPage.selectUserLogin();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.userLoginButton).toBeVisible();

    // Enter an unknown email and a password of at least six characters, then submit.
    await loginPage.userLogin(`login-test-${Date.now()}@example.test`, 'TestPass123');

    // Verify the generic error and remain on the login page.
    await expect(page.getByText('Wrong email or password.')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
