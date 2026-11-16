import type { Locator, Page } from "@playwright/test";

export class ProductDetailsPage {
  readonly detailName: Locator;
  readonly detailPrice: Locator;
  readonly detailAddToCartButton: Locator;
  readonly detailRemoveFromCartButton: Locator;
  readonly detailBackToProductsButton: Locator;

  constructor(page: Page) {
    this.detailName = page.locator(".inventory_details_name");
    this.detailPrice = page.locator(".inventory_details_price");
    this.detailAddToCartButton = page.getByRole("button", {
      name: "Add to cart",
    });
    this.detailRemoveFromCartButton = page.getByRole("button", {
      name: "Remove",
    });
    this.detailBackToProductsButton = page.getByRole("button", {
      name: "Back to products",
    });
  }
}
