import type { Locator, Page } from "@playwright/test";

export class ProductPage {
  readonly products: Locator;
  readonly price: Locator;

  constructor(page: Page) {
    this.products = page.locator(".inventory_item");
    this.price = page.locator(".inventory_item_price");
  };

  
}