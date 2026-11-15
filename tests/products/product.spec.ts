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
