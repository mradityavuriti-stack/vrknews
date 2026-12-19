const { test, expect } = require('@playwright/test');
const { LoginPage } = require('../pages/LoginPage');
const { UploadNewsPage } = require('../pages/UploadNews');

test('Upload latest news as admin', async ({ page }) => {
  const adminEmail = process.env.VRKNEWS_ADMIN_EMAIL;
  const adminPassword = process.env.VRKNEWS_ADMIN_PASSWORD;
  const headline = process.env.VRKNEWS_NEWS_HEADLINE;
  const category = process.env.VRKNEWS_NEWS_CATEGORY;
  const reporter = process.env.VRKNEWS_NEWS_REPORTER;
  const summary = process.env.VRKNEWS_NEWS_SUMMARY;
  const fullStory = process.env.VRKNEWS_NEWS_STORY;
  const imagePath = process.env.VRKNEWS_NEWS_IMAGE_PATH;

  test.skip(
    !adminEmail || !adminPassword || !headline || !category || !reporter || !summary || !fullStory,
    'Set admin credentials and required VRKNEWS_NEWS_* values in .env.test.local.',
  );

  const loginPage = new LoginPage(page);
  const uploadNewsPage = new UploadNewsPage(page);
  const news = {
    headline: `${headline} ${Date.now()}`,
    category,
    reporter,
    summary,
    fullStory,
    imagePath,
  };

  await uploadNewsPage.open();
  await expect(loginPage.emailInput).toBeVisible();
  await expect(loginPage.adminLoginButton).toBeVisible();
  await loginPage.adminLogin(adminEmail, adminPassword);

  await expect(uploadNewsPage.uploadHeading).toBeVisible();
  await uploadNewsPage.updateNewsFields(news);
  await uploadNewsPage.publishNews();

  await expect(uploadNewsPage.latestPublishedStory).toContainText(news.headline);

  await uploadNewsPage.logout();
  await expect(page).toHaveURL(/\/login\.html$/);
  await expect(page.url()).toContain('login.html');
});
