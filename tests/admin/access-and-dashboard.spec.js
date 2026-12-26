const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { loginAsAdmin } = require('./admin-test-helpers');

test.describe('Admin access and dashboard', () => {
  test('Admin sees the upload form and published stories', async ({ page }) => {
    const uploadPage = await loginAsAdmin(page);

    await expect(page).toHaveTitle('VRKnews Admin');
    await expect(uploadPage.uploadHeading).toBeVisible();
    await expect(uploadPage.headlineInput).toBeVisible();
    await expect(uploadPage.categorySelect).toBeVisible();
    await expect(uploadPage.reporterInput).toBeVisible();
    await expect(uploadPage.summaryInput).toBeVisible();
    await expect(uploadPage.imageInput).toBeAttached();
    await expect(uploadPage.fullStoryInput).toBeVisible();
    await expect(uploadPage.publishButton).toBeVisible();
    await expect(uploadPage.publishedStoriesHeading).toBeVisible();

    const stories = uploadPage.publishedStoriesPanel.locator('.item');
    await expect(stories.first()).toBeVisible();

    const ownedStories = stories.filter({ hasText: 'Posted by you' });
    await expect(ownedStories.first()).toBeVisible();
    await expect(ownedStories.first().getByRole('button', { name: 'Edit', exact: true })).toBeVisible();
    await expect(ownedStories.first().getByRole('button', { name: 'Delete', exact: true })).toBeVisible();

    const otherStories = stories.filter({ hasText: /Posted by (?!you)/ });
    if ((await otherStories.count()) > 0) {
      await expect(otherStories.first().getByRole('button', { name: 'Edit', exact: true })).toHaveCount(0);
      await expect(otherStories.first().getByRole('button', { name: 'Delete', exact: true })).toHaveCount(0);
    }
  });

  test('Unauthenticated users cannot access the admin page', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await page.goto('/admin.html');

    await expect(page).toHaveURL(/\/login\.html(?:#admin)?$/);
    await expect(loginPage.adminLoginTab).toBeVisible();
    await expect(page.getByRole('heading', { name: 'Upload new news' })).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Delete', exact: true })).toHaveCount(0);
  });

  test('Logging out ends the admin session', async ({ page }) => {
    const uploadPage = await loginAsAdmin(page);
    const loginPage = new LoginPage(page);

    await uploadPage.logout();
    await expect(page).toHaveURL(/\/login\.html$/);

    await page.goto('/admin.html');
    await expect(page).toHaveURL(/\/login\.html(?:#admin)?$/);
    await expect(loginPage.adminLoginTab).toBeVisible();
  });
});
