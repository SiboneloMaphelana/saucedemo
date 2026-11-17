import type { Locator, Page } from "@playwright/test";

export class CheckoutPage {
  readonly title: Locator;
  readonly firstName: Locator;
  readonly lastName: Locator;
  readonly postalCode: Locator;
  readonly errorMessage: Locator;
  readonly items: Locator;
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemQuantities: Locator;
  readonly itemSubtotal: Locator;
  readonly finalTotal: Locator;
  readonly continueButton: Locator;
  readonly cancelButton: Locator;
  readonly checkoutButton: Locator;
  readonly finishButton: Locator;

  constructor(page: Page) {
    this.title = page.locator(".title");
    this.firstName = page.getByPlaceholder("First Name");
    this.lastName = page.getByPlaceholder("Last Name");
    this.postalCode = page.getByPlaceholder("Zip/Postal Code");
    this.errorMessage = page.locator('[data-test="error"]');
    this.items = page.locator(".cart_item");
    this.itemNames = this.items.locator(".inventory_item_name");
    this.itemPrices = this.items.locator(".inventory_item_price");
    this.itemQuantities = this.items.locator(".cart_quantity");
    this.itemSubtotal = page.locator(".summary_subtotal_label");
    this.finalTotal = page.locator(".summary_total_label");
    this.continueButton = page.getByRole("button", { name: "Continue" });
    this.cancelButton = page.getByRole("button", { name: "Cancel" });
    this.checkoutButton = page.getByRole("button", { name: "Checkout" });
    this.finishButton = page.getByRole("button", { name: "Finish" });
  }

  async submitInformation(
    firstName: string,
    lastName: string,
    postalCode: string,
  ): Promise<void> {
    await this.firstName.fill(firstName);
    await this.lastName.fill(lastName);
    await this.postalCode.fill(postalCode);
    await this.continueButton.click();
  }
}