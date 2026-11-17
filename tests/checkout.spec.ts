import { test, expect } from "@playwright/test";
import { CartPage } from "../pages/cart.page";
import { CheckoutPage } from "../pages/checkout.page";
import { LoginPage } from "../pages/login.page";
import { ProductPage } from "../pages/product.page";
import { Helpers } from "../helpers/helpers";
import loginData from "../test-data/login.json";
import productsData from "../test-data/products.json";
import checkoutData from "../test-data/checkout.data.json";

test.beforeEach(async ({ page }, testInfo) => {
  console.log(`[TAF] START | ${testInfo.testId} | ${testInfo.title}`);
  const loginPage = new LoginPage(page);
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const { username, password } = loginData[0];
  const product = productsData[0];

  await page.goto("");
  await loginPage.submitLogin(username, password);
  await productPage.addToCartButton(product.name).click();
  await productPage.cartLink.click();
  await cartPage.checkoutButton.click();
});

test.afterEach(async ({}, testInfo) => {
  console.log(
    `[TAF] END | ${testInfo.testId} | ${testInfo.status ?? "unknown"} | ${testInfo.duration}ms`,
  );
});

test.describe("CHECKOUT INFORMATION TESTS", () => {
  test("Open checkout information", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await expect(page).toHaveURL(/checkout-step-one\.html/);
    await expect(checkoutPage.title).toHaveText("Checkout: Your Information");
    await expect(checkoutPage.firstName).toBeVisible();
    await expect(checkoutPage.lastName).toBeVisible();
    await expect(checkoutPage.postalCode).toBeVisible();
    await expect(checkoutPage.continueButton).toBeVisible();
  });

  test("Submit valid information", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const userInfo = checkoutData[0];

    await checkoutPage.submitInformation(userInfo.firstName, userInfo.lastName, userInfo.postalCode);

    await expect(page).toHaveURL(/checkout-step-two\.html/);
  });

  test("Submit empty form", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.submitInformation("", "", "");

    await expect(checkoutPage.errorMessage).toHaveText(
      "Error: First Name is required",
    );
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test("Submit empty last name", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const userInfo = checkoutData[2];

    await checkoutPage.submitInformation(userInfo.firstName, userInfo.lastName, userInfo.postalCode);

    await expect(checkoutPage.errorMessage).toHaveText(
      "Error: Last Name is required",
    );
    await expect(page).toHaveURL(/checkout-step-one\.html/);
  });

  test("CANCEL CHECKOUT REDIRECTS TO CART PAGE", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await checkoutPage.cancelButton.click();

    await expect(page).toHaveURL(/cart\.html/);
  });
});

test.describe("CHECKOUT OVERVIEW TESTS", () => {
  test.beforeEach(async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const userInfo = checkoutData[0];

    await checkoutPage.submitInformation(
      userInfo.firstName,
      userInfo.lastName,
      userInfo.postalCode,
    );
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.title).toHaveText("Checkout: Overview");
  });

  test("Verify selected products", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await expect(checkoutPage.items).toHaveCount(1);
    await expect(checkoutPage.itemNames).toHaveText([productsData[0].name]);
  });

  test("Verify product names", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await expect(checkoutPage.itemNames).toHaveText([productsData[0].name]);
  });

  test("Verify product prices", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await expect(checkoutPage.itemPrices).toHaveText([productsData[0].price]);
  });

  test("Verify item quantities", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);

    await expect(checkoutPage.itemQuantities).toHaveText(["1"]);
  });

  test("Verify item subtotal", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const { subtotal } = Helpers.getPriceSummary(productsData.slice(0, 1));

    await expect(checkoutPage.itemSubtotal).toHaveText(`Item total: ${subtotal}`);
    console.log(`Subtotal: ${subtotal}`);
  });

  test("Verify final total", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const { total } = Helpers.getPriceSummary(productsData.slice(0, 1));

    await expect(checkoutPage.finalTotal).toHaveText(`Total: ${total}`);
  });

  test("Finish checkout", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const productPage = new ProductPage(page);

    await checkoutPage.finishButton.click();

    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.title).toHaveText("Checkout: Complete!");
    await expect(page.getByText("Thank you for your order!")).toBeVisible();
    await expect(productPage.cartBadge).not.toBeVisible();
  });

  test("Verify overview with multiple products", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const selectedProducts = productsData.slice(0, 3);

    await checkoutPage.cancelButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
    for (const product of selectedProducts.slice(1)) {
      await productPage.addToCartButton(product.name).click();
    }
    await productPage.cartLink.click();
    await cartPage.checkoutButton.click();

    const userInfo = checkoutData[0];
    await checkoutPage.submitInformation(
      userInfo.firstName,
      userInfo.lastName,
      userInfo.postalCode,
    );

    const { subtotal, total } = Helpers.getPriceSummary(selectedProducts);
    await expect(checkoutPage.items).toHaveCount(selectedProducts.length);
    await expect(checkoutPage.itemNames).toHaveText(
      selectedProducts.map((product) => product.name),
    );
    await expect(checkoutPage.itemPrices).toHaveText(
      selectedProducts.map((product) => product.price),
    );
    await expect(checkoutPage.itemQuantities).toHaveText(
      selectedProducts.map(() => "1"),
    );
    await expect(checkoutPage.itemSubtotal).toHaveText(`Item total: ${subtotal}`);
    await expect(checkoutPage.finalTotal).toHaveText(`Total: ${total}`);
    console.log(`Final Total: ${total}`);
  });

  test("Verify overview after returning from checkout", async ({ page }) => {
    const checkoutPage = new CheckoutPage(page);
    const productPage = new ProductPage(page);
    const product = productsData[0];

    await checkoutPage.cancelButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(productPage.cartBadge).toHaveText("1");
    await productPage.cartLink.click();

    const cartPage = new CartPage(page);
    await cartPage.checkoutButton.click();
    const userInfo = checkoutData[0];
    await checkoutPage.submitInformation(
      userInfo.firstName,
      userInfo.lastName,
      userInfo.postalCode,
    );

    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.items).toHaveCount(1);
    await expect(checkoutPage.itemNames).toHaveText([product.name]);
    await expect(checkoutPage.itemPrices).toHaveText([product.price]);
  });
});