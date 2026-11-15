import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/login.page";
import { ProductPage } from "../../pages/product.page";
import loginData from "../../test-data/login.json";
import productsData from "../../test-data/products.json";

test.beforeEach(async ({ page }) => {
  const loginPage = new LoginPage(page);
  const { username, password } = loginData[0]; 
  await page.goto("");
  await loginPage.submitLogin(username, password); 
  
});

test("displays six products after login", async ({ page }) => {
  const productPage = new ProductPage(page);

  await expect(productPage.products).toHaveCount(6);
});

test("displays the expected price for each product", async ({ page }) => {
  const productPage = new ProductPage(page);
  const expectedProducts = productsData;

  await expect(productPage.products).toHaveCount(expectedProducts.length);

  for (const [index, product] of expectedProducts.entries()) {
    await expect(productPage.products.nth(index)).toContainText(product.name);
    await expect(productPage.price.nth(index)).toHaveText(product.price);
  }
});