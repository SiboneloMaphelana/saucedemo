import { test, expect } from "@playwright/test";
import { CartPage } from "../../pages/cart.page";
import { CheckoutPage } from "../../pages/checkout.page";
import { LoginPage } from "../../pages/login.page";
import { NavigationPage } from "../../pages/navigation.page";
import { ProductPage } from "../../pages/product.page";
import { Helpers } from "../../helpers/helpers";
import checkoutData from "../../test-data/checkout.data.json";
import loginData from "../../test-data/login.json";
import productsData from "../../test-data/products.json";

test.beforeEach(async ({ page }, testInfo) => {
  console.log(`[TAF] START | ${testInfo.testId} | ${testInfo.title}`);
  await page.goto("");
});

test.afterEach(async ({}, testInfo) => {
  console.log(
    `[TAF] END | ${testInfo.testId} | ${testInfo.status ?? "unknown"} | ${testInfo.duration}ms`,
  );
});

test.describe("CORE END-TO-END JOURNEY", () => {
  test("standard user completes a purchase", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const { username, password } = loginData[0];
    const userInfo = checkoutData[0];
    const selectedProducts = productsData.slice(0, 3);

    await loginPage.submitLogin(username, password);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(productPage.products).toHaveCount(productsData.length);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
    }
    await expect(productPage.cartBadge).toHaveText(
      String(selectedProducts.length),
    );

    await productPage.cartLink.click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.itemNames).toHaveText(
      selectedProducts.map((product) => product.name),
    );

    await cartPage.checkoutButton.click();
    await checkoutPage.submitInformation(
      userInfo.firstName,
      userInfo.lastName,
      userInfo.postalCode,
    );

    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.itemNames).toHaveText(
      selectedProducts.map((product) => product.name),
    );

    const { subtotal, total } = Helpers.getPriceSummary(selectedProducts);
    await expect(checkoutPage.itemSubtotal).toHaveText(`Item total: ${subtotal}`);
    await expect(checkoutPage.finalTotal).toHaveText(`Total: ${total}`);

    await checkoutPage.finishButton.click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.title).toHaveText("Checkout: Complete!");
    await expect(page.getByText("Thank you for your order!")).toBeVisible();
    await expect(productPage.cartBadge).toBeHidden();
  });

  test("user removes a cart item and continues shopping", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const { username, password } = loginData[0];
    const selectedProducts = productsData.slice(0, 2);

    await loginPage.submitLogin(username, password);
    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
    }

    await productPage.cartLink.click();
    await cartPage.removeButton(selectedProducts[0].name).click();

    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemNames).toHaveText([selectedProducts[1].name]);
    await expect(productPage.cartBadge).toHaveText("1");

    await cartPage.continueShoppingButton.click();
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(productPage.addToCartButton(selectedProducts[0].name)).toBeVisible();
  });

  test("user logs out after browsing inventory", async ({ page }) => {
    const loginPage = new LoginPage(page);
    const navigationPage = new NavigationPage(page);
    const productPage = new ProductPage(page);
    const { username, password } = loginData[0];

    await loginPage.submitLogin(username, password);
    await expect(productPage.products).toHaveCount(productsData.length);

    await navigationPage.menuButton.click();
    await navigationPage.logoutLink.click();

    await expect(page).toHaveURL(/\/$/);
    await expect(loginPage.login).toBeVisible();
  });
});
