// @ts-check
import { test, expect } from '@playwright/test';

test.beforeEach( async ({ page }) => {
  await page.goto('');
});


test('VERIFY VALID CREDENTIALS', async ({ page }) => {
  
  await page.getByRole("textbox", { name: "username" }).fill("standard_user");
  await page.getByRole("textbox", { name: "password" }).fill("secret_sauce");
  await page.getByRole("button", { name: "Login" }).click();

  await expect(page).toHaveURL(/.inventory.html/);

});

test("VERIFY INVALID PASSWORD", async ({ page }) => {
  await page.getByRole("textbox", { name: "username" }).fill("standard_user");
  await page.getByRole("textbox", { name: "password"}).fill("invalid_password");
  await page.getByRole("button", { name: "Login"}).click();

  await expect(page.getByText("Epic sadface: Username and password do not match any user in this service")).toBeVisible();
});



