// @ts-check
import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/login.page';

test.beforeEach( async ({ page }) => {
  await page.goto('');
});


test('VERIFY VALID CREDENTIALS', async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.validLogin("standard_user", "secret_sauce");
  // await page.getByRole("textbox", { name: "username" }).fill("standard_user");
  // await page.getByRole("textbox", { name: "password" }).fill("secret_sauce");
  // await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/.inventory.html/);

});

test("VERIFY INVALID USERNAME", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.validLogin("invalid_user", "secret_sauce");

  await expect(page.getByText("Epic sadface: Username and password do not match any user in this service")).toBeVisible();  
});

test("VERIFY INVALID PASSWORD", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.validLogin("standard_user", "invalid_password");

  await expect(page.getByText("Epic sadface: Username and password do not match any user in this service")).toBeVisible();
});

test("VERIFY EMPTY USERNAME FIELD LOGIN", async ({ page }) => {
  const loginPage = new LoginPage(page);
  await loginPage.validLogin("", "secret_sauce");

  await expect(page.getByText("Epic sadface: Username is required")).toBeVisible();
});

test("VERIFY EMPTY PASSWORD FIELD LOGIN", async ({ page}) => {
  const loginPage = new LoginPage(page);
  await loginPage.validLogin("standard_user", "");

  await expect(page.getByText("Epic sadface: Password is required")).toBeVisible();
})


