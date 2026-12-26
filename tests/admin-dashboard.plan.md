# VRKnews Admin Dashboard Test Plan

## Application Overview

Comprehensive Playwright scenarios for the authenticated admin dashboard at https://vrknews.netlify.app/admin.html. Current code locators come from pages/UploadNews.js and pages/LoginPage.js; live authenticated UI confirmed upload/edit forms, eight category options, published-story rows with ownership-specific Edit/Delete controls, Notifications, Mark all read, and Log out. The browser inspection did not submit/publish, save edits, delete stories, or change notification state. Mutation scenarios use unique test records and attempt cleanup; production use requires the test-specific opt-ins below and can leave or alter live content if an operation or cleanup fails.

Generated mutation tests require `VRKNEWS_ADMIN_TEST_MUTATIONS=1` and valid admin credentials. Story-management cases may target production only with `VRKNEWS_ALLOW_PRODUCTION_STORY_MANAGEMENT=1`; they create temporary stories, edit them, and delete them, and cleanup may leave data behind if an operation fails. The news-publishing cases may target production only with `VRKNEWS_ALLOW_PRODUCTION_NEWS_TESTS=1`; publishing cases create temporary stories and attempt cleanup. The notification test may target production only with `VRKNEWS_ALLOW_PRODUCTION_NOTIFICATION_MUTATIONS=1` and permanently marks all unread admin notifications read. Image upload also requires `VRKNEWS_NEWS_IMAGE_PATH`.

## Current Locator Inventory

From `pages/UploadNews.js`:

| Locator | Implementation |
| --- | --- |
| Headline | `getByRole('textbox', { name: 'Headline' })` |
| Category | `getByRole('combobox', { name: 'Category' })` |
| Reporter | `getByRole('textbox', { name: 'Reporter (optional)' })` |
| Summary | `getByRole('textbox', { name: 'Short summary' })` |
| Image | `getByLabel('Image (optional)')` |
| Full story | `getByRole('textbox', { name: 'Full story' })` |
| Publish | `getByRole('button', { name: 'Publish news', exact: true })` |
| Upload heading | `getByRole('heading', { name: 'Upload new news' })` |
| Published stories heading | `getByRole('heading', { name: /^Published stories/ })` |
| Published stories panel | `.panel` filtered by the published stories heading |
| Latest published story | First `.item` in the published stories panel |

The page object also provides `open`, field-update helpers, `updateNewsFields`, and `publishNews`. `Log out` is inherited from `BasePage`.

From `pages/LoginPage.js`: User login/Admin login tabs, Email and Password textboxes, User login and Admin login buttons, plus `openLoginPage`, `selectAdminLogin`, and `adminLogin`.

Live authenticated UI also exposed Edit, Delete, Save changes, Cancel, Notifications, and Mark all read. These controls are not currently represented by `UploadNewsPage` locators/helpers and will need locators when corresponding tests are implemented. The authenticated inspection confirmed Edit pre-fills all five news fields and Cancel exits edit mode; no save or destructive action was performed.

## Test Scenarios

### 1. Admin access and dashboard

**Seed:** `tests/login/admin-login.spec.js`

#### 1.1. Admin sees the upload form and published stories

**File:** `tests/admin/access-and-dashboard.spec.js`

**Steps:**
  1. Use the authenticated admin setup and navigate to /admin.html.
    - expect: The page title is VRKnews Admin.
    - expect: The Upload new news heading, published stories heading, all upload fields, category selector, image picker, and Publish news button are visible.
  2. Inspect the published stories list.
    - expect: Story titles and category/date/view/author metadata are shown.
    - expect: Edit and Delete controls are present for stories owned by the admin; controls are absent for a story owned by another account.

#### 1.2. Unauthenticated users cannot access the admin page

**File:** `tests/admin/access-and-dashboard.spec.js`

**Steps:**
  1. Clear the authenticated session and navigate directly to /admin.html.
    - expect: The browser is redirected to the admin login view.
    - expect: Admin dashboard controls and published-story management actions are not available.

#### 1.3. Logging out ends the admin session

**File:** `tests/admin/access-and-dashboard.spec.js`

**Steps:**
  1. Click Log out from the authenticated admin page.
    - expect: The browser returns to the login page.
    - expect: Navigating directly to /admin.html after logout again shows the login view.

### 2. News publishing

**Seed:** `tests/login/admin-login.spec.js`

#### 2.1. Publish a story with required details and no image

**File:** `tests/admin/news-publishing.spec.js`

**Steps:**
  1. Enter unique test headline, choose a category, enter a summary and full story, leave the optional reporter and image blank, then click Publish news.
    - expect: The story is published successfully.
    - expect: The new headline appears in the published stories list, at the expected latest position, and the list count updates.

#### 2.2. Publish a story with all metadata and an image

**File:** `tests/admin/news-publishing.spec.js`

**Steps:**
  1. Enter unique test values in Headline, Category, Reporter (optional), Short summary, and Full story; attach a valid test image; click Publish news.
    - expect: The story is published with the selected category and metadata.
    - expect: The uploaded image is associated with the story and visible in the appropriate story view.

#### 2.3. Block publishing when required content is missing

**File:** `tests/admin/news-publishing.spec.js`

**Steps:**
  1. Submit the upload form with required text fields blank, then repeat with each required field omitted individually.
    - expect: The form indicates invalid or missing required input.
    - expect: No incomplete story is added to the published stories list.

#### 2.4. Select every available category

**File:** `tests/admin/news-publishing.spec.js`

**Steps:**
  1. Inspect the Category combobox and select each available option in turn: General, Politics, Business, Sports, Entertainment, Technology, Local, and World.
    - expect: Each listed category can be selected and remains selected before publishing.

#### 2.5. Reject an invalid image file

**File:** `tests/admin/news-publishing.spec.js`

**Steps:**
  1. Attempt to attach a non-image file or an image outside the supported constraints, if the application defines such constraints.
    - expect: The invalid file is rejected with an understandable validation message and no invalid story is published.

### 3. Story management

**Seed:** `tests/login/admin-login.spec.js`

#### 3.1. Edit an owned story and save changes

**File:** `tests/admin/story-management.spec.js`

**Steps:**
  1. Click Edit for an admin-owned test story.
    - expect: The form changes to Edit story.
    - expect: Headline, category, reporter, summary, and full story are pre-populated with the selected story's current values.
    - expect: Save changes and Cancel controls are visible.
  2. Change one or more fields and click Save changes.
    - expect: Edit mode closes or returns to the list.
    - expect: The story row reflects the saved values without creating a duplicate story.

#### 3.2. Cancel editing without changing a story

**File:** `tests/admin/story-management.spec.js`

**Steps:**
  1. Open Edit for an admin-owned test story, change a field, then click Cancel.
    - expect: The edit form closes.
    - expect: The published story remains unchanged.

#### 3.3. Prevent saving an edit with required fields missing

**File:** `tests/admin/story-management.spec.js`

**Steps:**
  1. Edit an owned test story, clear each required field in turn, and click Save changes.
    - expect: Invalid edits are rejected with a validation cue.
    - expect: The original published story remains unchanged.

#### 3.4. Delete an owned story and verify list removal

**File:** `tests/admin/story-management.spec.js`

**Steps:**
  1. Create or select an admin-owned test story and click its Delete control.
    - expect: The application presents its expected confirmation or deletion safeguard before removing the story.
  2. Confirm deletion.
    - expect: The test story disappears from the list and the displayed story count is updated.

#### 3.5. Cancel a story deletion

**File:** `tests/admin/story-management.spec.js`

**Steps:**
  1. Click Delete for an admin-owned test story and dismiss/cancel the confirmation if provided.
    - expect: The story remains in the published stories list.

### 4. Notifications

**Seed:** `tests/login/admin-login.spec.js`

#### 4.1. View notifications and mark them read

**File:** `tests/admin/notifications.spec.js`

**Steps:**
  1. Click Notifications.
    - expect: The notifications panel opens and displays available notification types and their associated story/request details.
    - expect: Mark all read is available when there are unread notifications.
  2. Click Mark all read when unread notifications exist.
    - expect: Unread indicators or the notification badge are cleared, and the updated read state is reflected when the panel is reopened.
