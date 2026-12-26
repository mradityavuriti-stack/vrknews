const fs = require('node:fs');
const path = require('node:path');
const { expect, test } = require('@playwright/test');
const { LoginPage } = require('../../pages/LoginPage');
const { HomePage } = require('../../pages/HomePage');
const { UploadNewsPage } = require('../../pages/UploadNews');

const PRODUCTION_ORIGIN = 'https://vrknews.netlify.app';

async function loginAsAdmin(page) {
  const email = process.env.VRKNEWS_ADMIN_EMAIL;
  const password = process.env.VRKNEWS_ADMIN_PASSWORD;
  test.skip(!email || !password, 'Set VRKNEWS_ADMIN_EMAIL and VRKNEWS_ADMIN_PASSWORD for admin tests.');

  const loginPage = new LoginPage(page);
  await loginPage.openLoginPage();
  await loginPage.adminLogin(email, password);
  await expect(page).not.toHaveURL(/\/login(?:\.html)?(?:#admin)?$/);
  await page.goto('/index.html');
  await new HomePage(page).clickAdminLink();
  await expect(page).toHaveURL(/\/admin\.html$/);

  const uploadPage = new UploadNewsPage(page);
  await expect(uploadPage.uploadHeading).toBeVisible();
  return uploadPage;
}

function requireMutationTarget({
  allowProductionNews = false,
  allowProductionNotifications = false,
  allowProductionStoryManagement = false,
} = {}) {
  const target = process.env.VRKNEWS_TEST_BASE_URL;
  test.skip(!target, 'Set VRKNEWS_TEST_BASE_URL before running admin mutation tests.');
  test.skip(
    process.env.VRKNEWS_ADMIN_TEST_MUTATIONS !== '1',
    'Set VRKNEWS_ADMIN_TEST_MUTATIONS=1 to opt in to admin mutation tests.',
  );
  const isProduction = new URL(target).origin === PRODUCTION_ORIGIN;
  const productionOptIn =
    (allowProductionNews && process.env.VRKNEWS_ALLOW_PRODUCTION_NEWS_TESTS === '1') ||
    (allowProductionNotifications && process.env.VRKNEWS_ALLOW_PRODUCTION_NOTIFICATION_MUTATIONS === '1') ||
    (allowProductionStoryManagement && process.env.VRKNEWS_ALLOW_PRODUCTION_STORY_MANAGEMENT === '1');
  test.skip(
    isProduction && !productionOptIn,
    'Production admin mutations require an explicit test-specific opt-in.',
  );
}

function requireIsolatedMutationTarget() {
  requireMutationTarget();
}

function requireNewsPublishingTarget() {
  requireMutationTarget({ allowProductionNews: true });
}

function requireNotificationMutationTarget() {
  requireMutationTarget({ allowProductionNotifications: true });
}

function requireStoryManagementTarget() {
  requireMutationTarget({ allowProductionStoryManagement: true });
}

function createStoryData(prefix) {
  const suffix = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  return {
    headline: `[Playwright ${prefix}] ${suffix}`,
    category: 'General',
    reporter: `Playwright ${suffix}`,
    summary: `Automated test summary ${suffix}`,
    fullStory: `Automated test story body ${suffix}.`,
  };
}

function storyRow(uploadPage, headline) {
  return uploadPage.publishedStoriesPanel
    .locator('.item')
    .filter({ has: uploadPage.page.getByText(headline, { exact: true }) });
}

async function publishStory(uploadPage, news) {
  await uploadPage.updateNewsFields(news);
  await uploadPage.publishNews();
  await expect(storyRow(uploadPage, news.headline)).toHaveCount(1);
  return storyRow(uploadPage, news.headline);
}

async function removeStory(uploadPage, headline) {
  const row = storyRow(uploadPage, headline);
  if ((await row.count()) === 0) return;

  const deleteButton = row.getByRole('button', { name: 'Delete', exact: true });
  await expect(deleteButton).toBeVisible();
  const dialogPromise = uploadPage.page.waitForEvent('dialog');
  const clickPromise = deleteButton.click();
  const dialog = await dialogPromise;
  await dialog.accept();
  await clickPromise;
  await expect(row).toHaveCount(0);
}

async function expectPublishedCountMatchesRows(uploadPage) {
  await expect
    .poll(async () => {
      const text = await uploadPage.publishedStoriesHeading.textContent();
      const match = text && text.match(/\((\d+)\)/);
      return match ? Number(match[1]) === (await uploadPage.publishedStoriesPanel.locator('.item').count()) : false;
    })
    .toBe(true);
}

function imagePathOrSkip() {
  const configuredPath = process.env.VRKNEWS_NEWS_IMAGE_PATH;
  test.skip(!configuredPath, 'Set VRKNEWS_NEWS_IMAGE_PATH to a valid image file for this test.');
  const imagePath = path.resolve(configuredPath);
  test.skip(!fs.existsSync(imagePath), 'VRKNEWS_NEWS_IMAGE_PATH does not point to an existing file.');
  return imagePath;
}

module.exports = {
  createStoryData,
  expectPublishedCountMatchesRows,
  imagePathOrSkip,
  loginAsAdmin,
  publishStory,
  removeStory,
  requireIsolatedMutationTarget,
  requireNewsPublishingTarget,
  requireNotificationMutationTarget,
  requireStoryManagementTarget,
  storyRow,
};
