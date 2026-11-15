import type { Locator, Page } from "@playwright/test";

export type ProductSortOption = "za" | "lohi" | "hilo";

export class ProductPage {
  readonly products: Locator;
  readonly productNames: Locator;
  readonly price: Locator;
  readonly cartBadge: Locator;
  readonly sortDropdown: Locator;
  readonly detailName: Locator;
  readonly detailPrice: Locator;
  readonly detailAddToCartButton: Locator;
  readonly detailRemoveFromCartButton: Locator;
  readonly detailBackToProductsButton: Locator;

  constructor(page: Page) {
    this.products = page.locator(".inventory_item");
    this.productNames = page.locator(".inventory_item_name");
    this.price = page.locator(".inventory_item_price");
    this.cartBadge = page.locator(".shopping_cart_badge");
    this.sortDropdown = page.getByRole("combobox", { name: "Sort products" });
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
  };

  productLink(productName: string): Locator {
    return this.products
      .filter({ hasText: productName })
      .locator(".inventory_item_name");
  };

  addToCartButton(productName: string): Locator {
    return this.products
      .filter({ hasText: productName })
      .getByRole("button", { name: "Add to cart" });
  };

  removeFromCartButton(productName: string): Locator {
    return this.products
      .filter({ hasText: productName })
      .getByRole("button", { name: "Remove" });
  };

  async sortProducts(option: ProductSortOption): Promise<void> {
    await this.sortDropdown.selectOption(option);
  };
}