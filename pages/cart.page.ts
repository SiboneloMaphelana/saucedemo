import type { Locator, Page } from "@playwright/test";

export class CartPage {
  readonly title: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly checkoutButton: Locator;
  readonly continueShoppingButton: Locator;
  readonly cancelCheckoutButton: Locator;

  constructor(page: Page) {
    this.title = page.locator(".title");
    this.items = page.locator(".cart_item");
    this.itemNames = page.locator(".cart_item .inventory_item_name");
    this.itemPrices = page.locator(".cart_item .inventory_item_price");
    this.checkoutButton = page.getByRole("button", { name: "Checkout" });
    this.continueShoppingButton = page.getByRole("button", {
      name: "Continue Shopping",
    });
    this.cancelCheckoutButton = page.getByRole("button", { name: "Cancel" });
  }

  removeButton(productName: string): Locator {
    return this.items
      .filter({ hasText: productName })
      .getByRole("button", { name: "Remove" });
  }
}