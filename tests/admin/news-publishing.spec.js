const { test, expect } = require('@playwright/test');
const {
  createStoryData,
  expectPublishedCountMatchesRows,
  imagePathOrSkip,
  loginAsAdmin,
  publishStory,
  removeStory,
  requireIsolatedMutationTarget,
  storyRow,
} = require('./admin-test-helpers');

test.describe('News publishing', () => {
  test('Publish a story with required details and no image', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('no-image');

    try {
      await publishStory(uploadPage, news);
      await expect(uploadPage.latestPublishedStory).toContainText(news.headline);
      await expectPublishedCountMatchesRows(uploadPage);
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });

  test('Publish a story with all metadata and an image', async ({ page }) => {
    requireIsolatedMutationTarget();
    const imagePath = imagePathOrSkip();
    const uploadPage = await loginAsAdmin(page);
    const news = { ...createStoryData('with-image'), imagePath };

    try {
      await uploadPage.updateNewsFields(news);
      await expect(page.locator('#prev')).toBeVisible();
      await uploadPage.publishNews();
      await expect(storyRow(uploadPage, news.headline)).toHaveCount(1);
      const row = storyRow(uploadPage, news.headline);
      await row.getByRole('button', { name: 'Edit', exact: true }).click();
      await expect(page.getByRole('heading', { name: 'Edit story' })).toBeVisible();
      await expect(page.locator('#prev')).toBeVisible();
      await page.getByRole('button', { name: 'Cancel', exact: true }).click();
      await expect(uploadPage.latestPublishedStory).toContainText(news.headline);
      await expectPublishedCountMatchesRows(uploadPage);
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });

  test('Block publishing when required content is missing', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('missing-required');
    const validationMessage = page.getByText('Headline and full story are required.', { exact: true });

    await uploadPage.headlineInput.fill('');
    await uploadPage.fullStoryInput.fill(news.fullStory);
    await uploadPage.publishNews();
    await expect(validationMessage).toBeVisible();
    await expect(storyRow(uploadPage, news.headline)).toHaveCount(0);

    await uploadPage.headlineInput.fill(news.headline);
    await uploadPage.fullStoryInput.fill('');
    await uploadPage.publishNews();
    await expect(validationMessage).toBeVisible();
    await expect(storyRow(uploadPage, news.headline)).toHaveCount(0);
  });

  test('Select every available category', async ({ page }) => {
    const uploadPage = await loginAsAdmin(page);
    const categories = [
      'General',
      'Politics',
      'Business',
      'Sports',
      'Entertainment',
      'Technology',
      'Local',
      'World',
    ];

    await expect(uploadPage.categorySelect.locator('option')).toHaveText(categories);
    for (const category of categories) {
      await uploadPage.categorySelect.selectOption({ label: category });
      await expect(uploadPage.categorySelect.locator('option:checked')).toHaveText(category);
    }
  });

  test('Reject an invalid image file', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('invalid-image');

    try {
      await uploadPage.updateNewsFields(news);
      await uploadPage.imageInput.setInputFiles({
        name: 'not-an-image.txt',
        mimeType: 'text/plain',
        buffer: Buffer.from('This is not an image.'),
      });
      await uploadPage.publishNews();

      await expect(page.getByText(/Could not publish:/)).toBeVisible();
      await expect(storyRow(uploadPage, news.headline)).toHaveCount(0);
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });
});
