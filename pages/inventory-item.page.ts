import type { Locator, Page } from "@playwright/test";

export class ProductDetailsPage {
  readonly detailsContainer: Locator;
  readonly detailName: Locator;
  readonly detailPrice: Locator;
  readonly detailAddToCartButton: Locator;
  readonly detailRemoveFromCartButton: Locator;
  readonly detailBackToProductsButton: Locator;

  constructor(page: Page) {
    this.detailsContainer = page.locator(".inventory_details_container");
    this.detailName = this.detailsContainer.locator(".inventory_details_name");
    this.detailPrice = this.detailsContainer.locator(".inventory_details_price");
    this.detailAddToCartButton = this.detailsContainer.getByRole("button", {
      name: "Add to cart",
    });
    this.detailRemoveFromCartButton = this.detailsContainer.getByRole("button", {
      name: "Remove",
    });
    this.detailBackToProductsButton = page.getByRole("button", {
      name: "Back to products",
    });
  }
}
