const { test, expect } = require('@playwright/test');
const { HomePage } = require('../pages/HomePage');

test('renders a heading', async ({ page }) => {
  const homePage = new HomePage(page);
  await homePage.openSamplePage();

  await expect(await homePage.getHeading('Hello, Playwright!')).toBeVisible();
});
