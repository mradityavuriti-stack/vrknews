const { test, expect } = require('@playwright/test');
const {
  createStoryData,
  expectPublishedCountMatchesRows,
  loginAsAdmin,
  publishStory,
  removeStory,
  requireIsolatedMutationTarget,
  storyRow,
} = require('./admin-test-helpers');

test.describe('Story management', () => {
  test('Edit an owned story and save changes', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('edit-save');
    const editedHeadline = `${news.headline} updated`;

    try {
      const row = await publishStory(uploadPage, news);
      await row.getByRole('button', { name: 'Edit', exact: true }).click();

      await expect(page.getByRole('heading', { name: 'Edit story' })).toBeVisible();
      await expect(uploadPage.headlineInput).toHaveValue(news.headline);
      await expect(uploadPage.categorySelect.locator('option:checked')).toHaveText(news.category);
      await expect(uploadPage.reporterInput).toHaveValue(news.reporter);
      await expect(uploadPage.summaryInput).toHaveValue(news.summary);
      await expect(uploadPage.fullStoryInput).toHaveValue(news.fullStory);
      await expect(page.getByRole('button', { name: 'Save changes', exact: true })).toBeVisible();
      await expect(page.getByRole('button', { name: 'Cancel', exact: true })).toBeVisible();

      await uploadPage.headlineInput.fill(editedHeadline);
      await page.getByRole('button', { name: 'Save changes', exact: true }).click();
      await expect(page.getByText('Changes saved.', { exact: true })).toBeVisible();
      await expect(storyRow(uploadPage, editedHeadline)).toHaveCount(1);
      await expect(storyRow(uploadPage, news.headline)).toHaveCount(0);
      await expectPublishedCountMatchesRows(uploadPage);
    } finally {
      await removeStory(uploadPage, editedHeadline);
      await removeStory(uploadPage, news.headline);
    }
  });

  test('Cancel editing without changing a story', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('edit-cancel');

    try {
      const row = await publishStory(uploadPage, news);
      await row.getByRole('button', { name: 'Edit', exact: true }).click();
      await uploadPage.headlineInput.fill(`${news.headline} unsaved`);
      await page.getByRole('button', { name: 'Cancel', exact: true }).click();

      await expect(uploadPage.uploadHeading).toBeVisible();
      await expect(storyRow(uploadPage, news.headline)).toHaveCount(1);
      await expect(storyRow(uploadPage, `${news.headline} unsaved`)).toHaveCount(0);
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });

  test('Prevent saving edits with required fields missing', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('edit-required');
    const validationMessage = page.getByText('Headline and full story are required.', { exact: true });

    try {
      const row = await publishStory(uploadPage, news);
      for (const field of [uploadPage.headlineInput, uploadPage.fullStoryInput]) {
        await row.getByRole('button', { name: 'Edit', exact: true }).click();
        await field.fill('');
        await page.getByRole('button', { name: 'Save changes', exact: true }).click();
        await expect(validationMessage).toBeVisible();
        await expect(storyRow(uploadPage, news.headline)).toHaveCount(1);
        await page.getByRole('button', { name: 'Cancel', exact: true }).click();
      }
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });

  test('Delete an owned story and verify list removal', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('delete-confirm');

    try {
      const row = await publishStory(uploadPage, news);
      const dialogPromise = page.waitForEvent('dialog');
      const clickPromise = row.getByRole('button', { name: 'Delete', exact: true }).click();
      const dialog = await dialogPromise;
      expect(dialog.type()).toBe('confirm');
      expect(dialog.message()).toBe('Delete this story?');
      await dialog.accept();
      await clickPromise;

      await expect(row).toHaveCount(0);
      await expectPublishedCountMatchesRows(uploadPage);
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });

  test('Cancel a story deletion', async ({ page }) => {
    requireIsolatedMutationTarget();
    const uploadPage = await loginAsAdmin(page);
    const news = createStoryData('delete-cancel');

    try {
      const row = await publishStory(uploadPage, news);
      const dialogPromise = page.waitForEvent('dialog');
      const clickPromise = row.getByRole('button', { name: 'Delete', exact: true }).click();
      const dialog = await dialogPromise;
      expect(dialog.message()).toBe('Delete this story?');
      await dialog.dismiss();
      await clickPromise;

      await expect(row).toBeVisible();
    } finally {
      await removeStory(uploadPage, news.headline);
    }
  });
});
