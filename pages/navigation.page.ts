import type { Locator, Page } from "@playwright/test";

export class NavigationPage {
  readonly menuButton: Locator;
  readonly logoutLink: Locator;
  readonly resetAppStateLink: Locator;
  readonly cartIcon: Locator;

  constructor(page: Page) {
    this.menuButton = page.getByRole("button", { name: "Open Menu" });
    this.logoutLink = page.getByRole("button", { name: "Logout" });
    this.resetAppStateLink = page.getByRole("button", {
      name: "Reset App State",
    });
    this.cartIcon = page.locator(".shopping_cart_link");
  }
}