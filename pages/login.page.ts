import { expect, type Locator, type Page } from "@playwright/test";

export class LoginPage {
  readonly page: Page;
  readonly username: Locator;
  readonly password: Locator;
  readonly login: Locator;

  constructor(page: Page) {
    this.page = page;
    this.username = page.getByRole("textbox", { name: "username" });
    this.password = page.getByRole("textbox", { name: "password" });
    this.login = page.getByRole("button", { name: "Login" });
  };

  // ? for all types of logins, valid, invalid, retries
  async submitLogin(
    username: string,
    password: string,
    useEnterKey: boolean = false,
  ) {
    await this.username.fill(username);
    await this.password.fill(password);

    if (useEnterKey) {
      await this.page.keyboard.press("Enter");
    } else {
      await this.login.click();
    }
  };
}
