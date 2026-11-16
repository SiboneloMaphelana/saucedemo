import { test, expect } from "@playwright/test";
import { CartPage } from "../../pages/cart.page";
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
  console.log(`[TAF] Logged in as ${username}`);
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

test.describe("OPENING CART TESTS", () => {
  test("opens cart with no products", async ({ page }) => {
    const cartPage = new CartPage(page);
    const productPage = new ProductPage(page);

    await productPage.cartLink.click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.title).toHaveText("Your Cart");
    await expect(cartPage.items).toHaveCount(0);
  });

  test("opens cart with one product", async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const product = productsData[0];

    await productPage.addToCartButton(product.name).click();
    await productPage.cartLink.click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText([product.name]);
    await expect(cartPage.itemPrices).toHaveText([product.price]);
  });

  test("opens cart with multiple products", async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
    }
    await productPage.cartLink.click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.items).toHaveCount(selectedProducts.length);
    await expect(cartPage.itemNames).toHaveText(
      selectedProducts.map((product) => product.name),
    );
    await expect(cartPage.itemPrices).toHaveText(
      selectedProducts.map((product) => product.price),
    );
  });
});

test.describe("REMOVING ITEMS FROM CART", () => {
  test("removes a product from the cart", async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
    }
    await productPage.cartLink.click();

    const productToRemove = selectedProducts[0];
    await cartPage.removeButton(productToRemove.name).click();

    const remainingProducts = selectedProducts.slice(1);
    await expect(cartPage.items).toHaveCount(remainingProducts.length);
    await expect(cartPage.itemNames).toHaveText(
      remainingProducts.map((product) => product.name),
    );
    await expect(productPage.cartBadge).toHaveText(
      String(remainingProducts.length),
    );
  });

  test("removes all products from the cart", async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
    }
    await productPage.cartLink.click();

    for (const product of selectedProducts) {
      await cartPage.removeButton(product.name).click();
    }

    await expect(cartPage.items).toHaveCount(0);
    await expect(productPage.cartBadge).toBeHidden();
  });

  test("removes a product and returns to inventory", async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const product = productsData[0];

    await productPage.addToCartButton(product.name).click();
    await productPage.cartLink.click();
    await cartPage.removeButton(product.name).click();
    await cartPage.continueShoppingButton.click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(productPage.products).toHaveCount(productsData.length);
    await expect(productPage.cartBadge).toBeHidden();
  });

  test("cancels checkout and returns to the cart", async ({ page }) => {
    const product = productsData[0];
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);

    await productPage.addToCartButton(product.name).click();
    await productPage.cartLink.click();
    await cartPage.checkoutButton.click();

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await cartPage.cancelCheckoutButton.click();

    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText([product.name]);
  });
});