const { test, expect } = require('@playwright/test');
const { loginAsAdmin, requireNotificationMutationTarget } = require('./admin-test-helpers');

test('View notifications and mark them read', async ({ page }) => {
  requireNotificationMutationTarget();
  await loginAsAdmin(page);

  const notificationsButton = page.getByRole('button', { name: 'Notifications' });
  const panel = page.locator('.bpanel');
  await notificationsButton.click();

  await expect(panel).toBeVisible();
  await expect(panel.getByText('Notifications', { exact: true })).toBeVisible();
  const notificationItems = panel.locator('.bit');
  if ((await notificationItems.count()) === 0) {
    await expect(panel.getByText('No notifications yet.', { exact: true })).toBeVisible();
  } else {
    await expect(notificationItems.first()).toBeVisible();
  }

  await panel.getByRole('button', { name: 'Mark all read', exact: true }).click();
  await expect(panel.locator('.bit.un')).toHaveCount(0);
  await expect(notificationsButton.locator('.bdg')).toBeHidden();

  await notificationsButton.click();
  await expect(panel).toBeHidden();
  await notificationsButton.click();
  await expect(panel).toBeVisible();
  await expect(panel.locator('.bit.un')).toHaveCount(0);
});
