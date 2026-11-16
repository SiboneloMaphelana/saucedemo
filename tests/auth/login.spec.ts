// @ts-check
import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/login.page";
import loginData from "../../test-data/login.json";

test.beforeEach(async ({ page }, testInfo) => {
  console.log(`[TAF] START | ${testInfo.testId} | ${testInfo.title}`);
  await page.goto("");
});

test.afterEach(async ({}, testInfo) => {
  console.log(
    `[TAF] END | ${testInfo.testId} | ${testInfo.status ?? "unknown"} | ${testInfo.duration}ms`,
  );
});

// * VALID LOGIN
test("VERIFY VALID CREDENTIALS", async ({ page }) => {
  // Test data imported from test folder
  const { username, password } = loginData[0];
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin(username, password);

  await expect(page).toHaveURL(/.inventory.html/);
});

// *LOGIN USING THE KEYBOARD
test("VERIFY ENTER KEYBOARD LOGIN", async ({ page }) => {
  // ARRANGE
  const { username, password } = loginData[0];
  const loginPage = new LoginPage(page);
  // ACT
  await loginPage.submitLogin(username, password, true);

  // ASSERT
  await expect(page).toHaveURL(/inventory.html/);
});

// *LOCKED OUT USER
test("VERIFY LOCKED OUT USER", async ({ page }) => {
  const { username, password } = loginData[2];
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin(username, password);

  await expect(
    page.getByText("Epic sadface: Sorry, this user has been locked out."),
  ).toBeVisible();
});

// *CORRECT CREDENTIALS AFTER ENTERING INCORRECT CREDENTIALS
test("VERIFY CREDENTIALS RETRY", async ({ page }) => {
  // ARRANGE
  const loginPage = new LoginPage(page);
  const { username: invalidUsername, password: invalidPassword } = loginData[3];
  const { username, password } = loginData[0];

  // ACT
  await loginPage.submitLogin(invalidUsername, invalidPassword);
  await expect(
    page.getByText(
      "Epic sadface: Username and password do not match any user in this service",
    ),
  ).toBeVisible();

  // * SUCCESSFUL LOGIN AFTER ENTERING CORRECT CREDENTIALS
  await loginPage.submitLogin(username, password);
  await expect(page).toHaveURL(/inventory.html/);
});

// * CLICKING ON THE 'X' of ERROR MESSAGE DISMISSES THE ERROR
test("DISMISS MESSAGE", async ({ page }) => {
  const { username, password } = loginData[3]; // Using wrong credentials to trigger the error
  const loginPage = new LoginPage(page);

  // 1. Trigger the error message
  await loginPage.submitLogin(username, password, true);

  // 2. Identify the dismiss button locator
  const dismissButton = page.getByRole("button", { name: "Dismiss error" });

  // 3. Assert it is initially visible, then click it
  await expect(dismissButton).toBeVisible();
  await dismissButton.click();

  // Assert error no longer visible after clicking dismiss
  await expect(dismissButton).not.toBeVisible();
});

// *INVALID USERNAME
test("VERIFY INVALID USERNAME", async ({ page }) => {
  const { username, password } = loginData[4];
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin(username, password, true);

  await expect(
    page.getByText(
      "Epic sadface: Username and password do not match any user in this service",
    ),
  ).toBeVisible();
});

// *INVALID PASSWORD
test("VERIFY INVALID PASSWORD", async ({ page }) => {
  const { username, password } = loginData[3];
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin(username, password);

  await expect(
    page.getByText(
      "Epic sadface: Username and password do not match any user in this service",
    ),
  ).toBeVisible();
});

// *EMPTY USERNAME
test("VERIFY EMPTY USERNAME FIELD LOGIN", async ({ page }) => {
  const { password } = loginData[0];
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin("", password);

  await expect(
    page.getByText("Epic sadface: Username is required"),
  ).toBeVisible();
});

// *EMPTY PASSWORD
test("VERIFY EMPTY PASSWORD FIELD LOGIN", async ({ page }) => {
  const { username } = loginData[0];
  const loginPage = new LoginPage(page);
  await loginPage.submitLogin(username, "");

  await expect(
    page.getByText("Epic sadface: Password is required"),
  ).toBeVisible();
});
