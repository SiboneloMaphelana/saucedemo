import { test, expect } from "@playwright/test";
import { CartPage } from "../../pages/cart.page";
import { CheckoutPage } from "../../pages/checkout.page";
import { LoginPage } from "../../pages/login.page";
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

// * To update this test case to also assert the prodcut images are displayed correctly, we need to add a new locator for the product images in the ProductPage class. 
// * Then, we can use that locator in the test case to assert that the images are visible and have the correct source attribute.
test.describe("problem user", () => {
test.beforeEach(async ({ page }) => {
  const { username, password } = loginData[5];
  await new LoginPage(page).submitLogin(username, password);
});

test("problem user can log in", async ({ page }) => {
    const productPage = new ProductPage(page);
  await expect(page).toHaveURL(/inventory\.html/);
  await expect(new ProductPage(page).products).toHaveCount(
    productsData.length,
  );

  await expect(productPage.productNames).toHaveText(
    productsData.map((product) => product.name),
  );
  await expect(productPage.price).toHaveText(
    productsData.map((product) => product.price),
  );
});

test("problem user can add one product to the cart", async ({ page }) => {
  const productPage = new ProductPage(page);
  const product = productsData[0];

  await productPage.addToCartButton(product.name).click();

  await expect(productPage.removeFromCartButton(product.name)).toBeVisible();
  await expect(productPage.cartBadge).toHaveText("1");
});


// ! Defect in the SUT, not the TAF
test.fail("problem user can add multiple products to the cart", async ({
  page,
}) => {
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const selectedProducts = productsData.slice(0, 3);

  for (const product of selectedProducts) {
    await productPage.addToCartButton(product.name).click();
    await expect(productPage.removeFromCartButton(product.name)).toBeVisible();
  }
  await expect(productPage.cartBadge).toHaveText(
    String(selectedProducts.length),
  );

  await productPage.cartLink.click();
  await expect(page).toHaveURL(/cart\.html/);
  await expect(cartPage.items).toHaveCount(selectedProducts.length);
  await expect(cartPage.itemNames).toHaveText(
    selectedProducts.map((product) => product.name),
  );
});

// ! Failing test due to defect in the SUT, not the TAF
test.fail("problem user can complete checkout", async ({ page }) => {
  const productPage = new ProductPage(page);
  const cartPage = new CartPage(page);
  const checkoutPage = new CheckoutPage(page);
  const selectedProducts = productsData.slice(0, 3);

  for (const product of selectedProducts) {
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
});


test.describe("performance glitch user", () => {
  test.beforeEach(async ({ page }) => {
    const performanceUser = loginData.find(
      (user) => user.username === "performance_glitch_user",
    );
    if (!performanceUser) {
      throw new Error(
        "performance_glitch_user credentials are missing from login test data",
      );
    }

    await new LoginPage(page).submitLogin(
      performanceUser.username,
      performanceUser.password,
    );
  });

  test("performance glitch user can log in", async ({ page }) => {
    test.slow();
    const productPage = new ProductPage(page);
    await expect(page).toHaveURL(/inventory\.html/);
    await expect(productPage.products).toHaveCount(productsData.length);
    await expect(productPage.productNames).toHaveText(
      productsData.map((product) => product.name),
    );
    await expect(productPage.price).toHaveText(
      productsData.map((product) => product.price),
    );

  });

  test("performance glitch user can open inventory", async ({ page }) => {
    const productPage = new ProductPage(page);

    await expect(productPage.products).toHaveCount(productsData.length);
    await expect(productPage.productNames).toHaveText(
      productsData.map((product) => product.name),
    );
    await expect(productPage.price).toHaveText(
      productsData.map((product) => product.price),
    );
  });

  test("performance glitch user can add products to the cart", async ({
    page,
  }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
      await expect(productPage.removeFromCartButton(product.name)).toBeVisible();
    }
    await expect(productPage.cartBadge).toHaveText(
      String(selectedProducts.length),
    );

    await productPage.cartLink.click();
    await expect(page).toHaveURL(/cart\.html/);
    await expect(cartPage.items).toHaveCount(selectedProducts.length);
    await expect(cartPage.itemNames).toHaveText(
      selectedProducts.map((product) => product.name),
    );
  });

  test("performance glitch user can complete checkout", async ({ page }) => {
    const productPage = new ProductPage(page);
    const cartPage = new CartPage(page);
    const checkoutPage = new CheckoutPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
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
    await expect(page).toHaveURL(/checkout-step-two\.html/);
    await expect(checkoutPage.itemNames).toHaveText(
      selectedProducts.map((product) => product.name),
    );

    const { subtotal, total } = Helpers.getPriceSummary(selectedProducts);
    await expect(checkoutPage.itemSubtotal).toHaveText(
      `Item total: ${subtotal}`,
    );
    await expect(checkoutPage.finalTotal).toHaveText(`Total: ${total}`);

    await checkoutPage.finishButton.click();
    await expect(page).toHaveURL(/checkout-complete\.html/);
    await expect(checkoutPage.title).toHaveText("Checkout: Complete!");
    await expect(page.getByText("Thank you for your order!")).toBeVisible();
    await expect(productPage.cartBadge).toBeHidden();
  });
});

test.describe("error user", () => {
  test.beforeEach(async ({ page }) => {
    const errorUser = loginData.find((user) => user.username === "error_user");
    if (!errorUser) {
      throw new Error("error_user credentials are missing from login test data");
    }

    await new LoginPage(page).submitLogin(
      errorUser.username,
      errorUser.password,
    );
  });

  test("error user can browse inventory", async ({ page }) => {
    const productPage = new ProductPage(page);

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(productPage.products).toHaveCount(productsData.length);
    await expect(productPage.productNames).toHaveText(
      productsData.map((product) => product.name),
    );
    await expect(productPage.price).toHaveText(
      productsData.map((product) => product.price),
    );
  });

  // ! Test fails due to defect in the SUT, not the TAF
  // ! The third product cannot be added to cart
  test.fail("error user can add products to the cart", async ({ page }) => {
    const productPage = new ProductPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
      await expect(productPage.removeFromCartButton(product.name)).toBeVisible();
    }

    await expect(productPage.cartBadge).toHaveText(
      String(selectedProducts.length),
    );
  });

  // ! Test fails due to defect in the SUT, not the TAF
  // ! Products cannot be removed from cart successfully
  test.fail("error user can remove products from the cart", async ({ page }) => {
    const productPage = new ProductPage(page);
    const selectedProducts = productsData.slice(0, 3);

    for (const product of selectedProducts) {
      await productPage.addToCartButton(product.name).click();
    }
    await expect(productPage.cartBadge).toHaveText(
      String(selectedProducts.length),
    );

    for (const product of selectedProducts) {
      await productPage.removeFromCartButton(product.name).click();
      await expect(productPage.addToCartButton(product.name)).toBeVisible();
    }

    await expect(productPage.cartBadge).toBeHidden();
  });
});
