const { test, expect } = require('@playwright/test');

test('renders the VRKnews homepage', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/VRKnews.*Latest News/);
  await expect(page.locator('header .logo')).toHaveText('VRKnews');
});
