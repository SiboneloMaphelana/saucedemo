import { test, expect } from "@playwright/test";
import { LoginPage } from "../../pages/login.page";
import { ProductPage } from "../../pages/product.page";
import loginData from "../../test-data/login.json";
import productsData from "../../test-data/products.json";

test.beforeEach(async ({ page }, testInfo) => {
  console.log(`[TAF] START | ${testInfo.testId} | ${testInfo.title}`);
  const loginPage = new LoginPage(page);
  const { username, password } = loginData[0];
  await page.goto("");
  await loginPage.submitLogin(username, password);
});

test.afterEach(async ({}, testInfo) => {
  console.log(
    `[TAF] END | ${testInfo.testId} | ${testInfo.status ?? "unknown"} | ${testInfo.duration}ms`,
  );
});

test.describe("ADDING ITEMS TO CART TESTS", () => {
test("adds one product to the cart and remove button is displayed", async ({
  page,
}) => {
  const productPage = new ProductPage(page);
  const product = productsData[0];
  const addToCartButton = productPage.addToCartButton(product.name);

  await addToCartButton.click();

  await expect(productPage.removeFromCartButton(product.name)).toBeVisible();
  await expect(productPage.cartBadge).toHaveText("1");
});

test("adds multiple products to the cart and remove button is displayed for each product", async ({
  page,
}) => {
  const productPage = new ProductPage(page);
  const selectedProducts = productsData.slice(0, 3);

  for (const product of selectedProducts) {
    await productPage.addToCartButton(product.name).click();
    await expect(productPage.removeFromCartButton(product.name)).toBeVisible();
  }

  await expect(productPage.cartBadge).toHaveText(
    String(selectedProducts.length),
  );
  console.log(`Added ${selectedProducts.length} products to the cart.`);
});
});