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

test.describe("PRODUCT LISTING PAGE TESTS", () => {
  test("displays six products after login", async ({ page }) => {
    const productPage = new ProductPage(page);

    await expect(productPage.products).toHaveCount(6);
  });

  test("displays the expected name and price for each product", async ({
    page,
  }) => {
    const productPage = new ProductPage(page);
    const expectedProducts = productsData;

    await expect(productPage.products).toHaveCount(expectedProducts.length);

    for (const [index, product] of expectedProducts.entries()) {
      // * Verify that the product name and price are displayed correctly
      await expect(productPage.products.nth(index)).toContainText(product.name);
      await expect(productPage.price.nth(index)).toHaveText(product.price);
    }
  });
});

test.describe("SORTING TESTS", () => {
// ! SORTING TESTS TO BE UPDATED TO USE TEST DATA FROM JSON FILE INSTEAD OF HARDCODED VALUES
test("sorts products by name Z to A", async ({ page }) => {
  const productPage = new ProductPage(page);

  await productPage.sortProducts("za");

  await expect(productPage.productNames).toHaveText([
    "Test.allTheThings() T-Shirt (Red)",
    "Sauce Labs Onesie",
    "Sauce Labs Fleece Jacket",
    "Sauce Labs Bolt T-Shirt",
    "Sauce Labs Bike Light",
    "Sauce Labs Backpack",
  ]);
});

test("sorts products by price low to high", async ({ page }) => {
  const productPage = new ProductPage(page);

  await productPage.sortProducts("lohi");

  await expect(productPage.productNames).toHaveText([
    "Sauce Labs Onesie",
    "Sauce Labs Bike Light",
    "Sauce Labs Bolt T-Shirt",
    "Test.allTheThings() T-Shirt (Red)",
    "Sauce Labs Backpack",
    "Sauce Labs Fleece Jacket",
  ]);
});

test("sorts products by price high to low", async ({ page }) => {
  const productPage = new ProductPage(page);

  await productPage.sortProducts("hilo");

  await expect(productPage.productNames).toHaveText([
    "Sauce Labs Fleece Jacket",
    "Sauce Labs Backpack",
    "Sauce Labs Bolt T-Shirt",
    "Test.allTheThings() T-Shirt (Red)",
    "Sauce Labs Bike Light",
    "Sauce Labs Onesie",
  ]);
});
 });

test("reloads the product listing after a delayed response", async ({
  page,
}) => {
  const productPage = new ProductPage(page);

  await page.route("**/inventory.html**", async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 1000));
    await route.continue();
  });

  await page.reload({ waitUntil: "domcontentloaded" });

  await expect(productPage.products).toHaveCount(productsData.length);
  await expect(productPage.productNames).toHaveText(
    productsData.map((product) => product.name),
  );
  await expect(productPage.price).toHaveText(
    productsData.map((product) => product.price),
  );
});
