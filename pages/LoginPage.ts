import { Page, Locator } from "@playwright/test";

export class LoginPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;
  private readonly emailField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly warning: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.getByRole("heading", { name: "Returning Customer", level: 2 });
    this.emailField = page.getByRole("textbox", { name: "E-Mail Address", exact: true });
    this.passwordField = page.getByRole("textbox", { name: "Password", exact: true });
    this.loginButton = page.getByRole("button", { name: "Login", exact: true });
    this.warning = page.locator(".alert-danger");
  }

  /**
   * Checks whether the login page is displayed.
   * @returns Promise<boolean>
   */
  async isLoginPageExists(): Promise<boolean> {
    return await this.heading.isVisible();
  }

  /**
   * Logs in with the supplied credentials.
   * @param email - Login email
   * @param password - Login password
   * @returns Promise<void>
   */
  async login(email: string, password: string): Promise<void> {
    await this.emailField.fill(email);
    await this.passwordField.fill(password);
    await this.loginButton.click();
  }

  /**
   * Returns the login warning text.
   * @returns Promise<string>
   */
  async getWarningText(): Promise<string> {
    return await this.warning.textContent() ?? "";
  }
}
