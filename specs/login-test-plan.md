# VRKnews Login Test Plan

## Application Overview

Test the user login form at https://vrknews.netlify.app/login. The live page exposes User login/Admin login tabs, Email and Password inputs, and a user submit button labeled Log in. The empty-field validation message observed in the browser is “Enter your email and a password of at least 6 characters.” Inputs are not marked required in the DOM, so the app-level response should be asserted. Valid test credentials are loaded locally from the ignored `.env.test.local` file; credentials must not be added to source code or committed.

## Test Scenarios

### 1. User Login

**Seed:** `tests/seed.spec.ts`

#### 1.1. Valid user login

**File:** `tests/login/valid-login.spec.js`

**Steps:**
  1. Open https://vrknews.netlify.app/login and select the User login tab.
    - expect: The user login form is displayed with Email and Password inputs and a Log in button.
  2. Enter the email and password for a provisioned, active test user, then select Log in.
    - expect: Login succeeds and the user is taken to the authenticated reader experience or another documented post-login destination.
    - expect: No login error is displayed.

#### 1.2. Reject an unknown email

**File:** `tests/login/invalid-email.spec.js`

**Steps:**
  1. Open the login page and select User login.
    - expect: The user login form is visible.
  2. Enter a syntactically valid email address that is not registered and a non-empty password of at least 6 characters; select Log in.
    - expect: The login is rejected and the user remains unauthenticated on the login page.
    - expect: The page displays the observed generic error “Wrong email or password.”, without revealing whether the email is registered.

#### 1.3. Reject an incorrect password

**File:** `tests/login/invalid-password.spec.js`

**Steps:**
  1. Open the login page and select User login.
    - expect: The user login form is visible.
  2. Enter the email of a provisioned test user and an incorrect password of at least 6 characters; select Log in.
    - expect: The login is rejected and the user remains unauthenticated on the login page.
    - expect: The page displays the generic error “Wrong email or password.”, without revealing credential validity.

#### 1.4. Require an email address

**File:** `tests/login/empty-email.spec.js`

**Steps:**
  1. Open the login page and select User login.
    - expect: The user login form is visible.
  2. Leave Email empty, enter a password of at least 6 characters, and select Log in.
    - expect: The login is not submitted successfully and no authenticated session is created.
    - expect: The observed validation message “Enter your email and a password of at least 6 characters.” is displayed.

#### 1.5. Require a password

**File:** `tests/login/empty-password.spec.js`

**Steps:**
  1. Open the login page and select User login.
    - expect: The user login form is visible.
  2. Enter a syntactically valid email address, leave Password empty, and select Log in.
    - expect: The login is not submitted successfully and no authenticated session is created.
    - expect: The observed validation message “Enter your email and a password of at least 6 characters.” is displayed.

### 2. Admin Login

**Seed:** `tests/seed.spec.ts`

#### 2.1. Valid admin login

**File:** `tests/login/admin-login.spec.js`

**Steps:**
  1. Open the login page and select Admin login.
    - expect: The admin login form is displayed with Email and Password inputs and a Log in as admin button.
  2. Enter the email and password for a provisioned admin test account, then select Log in as admin.
    - expect: Admin login succeeds and the user is taken to the news dashboard or another documented post-login destination.
    - expect: No login error is displayed.
