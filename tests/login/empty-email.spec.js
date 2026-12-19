const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');

test.describe('User Login', () => {
  test('Require an email address', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // Open the login page and select User login.
    await loginPage.openLoginPage();
    await loginPage.selectUserLogin();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.userLoginButton).toBeVisible();

    // Leave Email empty, enter a password of at least six characters, and submit.
    await loginPage.userLogin('', 'TestPass123');

    // Verify the validation message and remain on the login page.
    await expect(page.getByText('Enter your email and a password of at least 6 characters.')).toBeVisible();
    await expect(page).toHaveURL(/\/login$/);
  });
});
