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

test.describe("PRODUCT DETAIL PAGE TESTS", () => {
  test("product link opens details before the product is added to the cart", async ({
    page,
  }) => {
    const productPage = new ProductPage(page);
    const product = productsData[0];

    await productPage.productLink(product.name).click();

    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
    await expect(productPage.detailName).toHaveText(product.name);
    await expect(productPage.detailPrice).toHaveText(product.price);
    await expect(productPage.detailAddToCartButton).toBeVisible();
    await expect(productPage.detailRemoveFromCartButton).toBeHidden();
    await expect(productPage.cartBadge).toBeHidden();
  });

  test("product link opens the correct detail page and preserves cart state", async ({
    page,
  }) => {
    const productPage = new ProductPage(page);
    const product = productsData[0];

    await productPage.addToCartButton(product.name).click();
    await productPage.productLink(product.name).click();

    await expect(page).toHaveURL(/inventory-item\.html\?id=\d+/);
    await expect(productPage.detailName).toHaveText(product.name);
    await expect(productPage.detailPrice).toHaveText(product.price);
    await expect(productPage.detailRemoveFromCartButton).toBeVisible();
    await expect(productPage.cartBadge).toHaveText("1");
  });

  test("adds a product from the detail page", async ({ page }) => {
    const productPage = new ProductPage(page);
    const product = productsData[0];

    await productPage.productLink(product.name).click();
    await productPage.detailAddToCartButton.click();

    await expect(productPage.detailRemoveFromCartButton).toBeVisible();
    await expect(productPage.cartBadge).toHaveText("1");
  });

  test("removes a product from the detail page", async ({ page }) => {
    const productPage = new ProductPage(page);
    const product = productsData[0];

    await productPage.addToCartButton(product.name).click();
    await productPage.productLink(product.name).click();
    await productPage.detailRemoveFromCartButton.click();

    await expect(productPage.detailAddToCartButton).toBeVisible();
    await expect(productPage.cartBadge).toBeHidden();
  });

  test("returns to the inventory from the detail page", async ({ page }) => {
    const productPage = new ProductPage(page);
    const product = productsData[0];

    await productPage.productLink(product.name).click();
    await productPage.detailBackToProductsButton.click();

    await expect(page).toHaveURL(/inventory\.html$/);
    await expect(productPage.products).toHaveCount(productsData.length);
  });
});
