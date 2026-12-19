const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { HomePage } = require('../../pages/HomePage');

test.describe('Admin Login', () => {
  test('Valid admin login', async ({ page }) => {
    const adminEmail = process.env.VRKNEWS_ADMIN_EMAIL;
    const adminPassword = process.env.VRKNEWS_ADMIN_PASSWORD;
    test.skip(!adminEmail || !adminPassword, 'Set VRKNEWS_ADMIN_EMAIL and VRKNEWS_ADMIN_PASSWORD to run this test.');

    const loginPage = new LoginPage(page);

    // Open the login page and select Admin login.
    await loginPage.openLoginPage();
    await loginPage.selectAdminLogin();
    await expect(loginPage.emailInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();
    await expect(loginPage.adminLoginButton).toBeVisible();

    // Enter the provisioned admin credentials and submit.
    await loginPage.adminLogin(adminEmail, adminPassword);

    // Verify that admin login succeeds and no login error is displayed.
    await expect(page).not.toHaveURL(/\/login$/);
    await expect(page.getByText('Wrong email or password.')).toHaveCount(0);

    // Open the public page and use its Admin link to return to the dashboard.
    await page.goto('/index.html');
    const homePage = new HomePage(page);
    await homePage.clickAdminLink();
    await expect(page).toHaveURL(/\/admin\.html$/);
  });
});
