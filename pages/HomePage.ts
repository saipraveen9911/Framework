import { Page, Locator } from "@playwright/test";

export class HomePage {
  private readonly page: Page;

  // Locators
  private readonly myAccountLink: Locator;
  private readonly registerLink: Locator;
  private readonly loginLink: Locator;
  private readonly logoutLink: Locator;
  private readonly searchField: Locator;
  private readonly searchButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.myAccountLink = page.locator("#top-links").getByRole("link", { name: /My Account/i });
    this.registerLink = page.locator("#top-links").getByRole("link", { name: "Register", exact: true });
    this.loginLink = page.locator("#top-links").getByRole("link", { name: "Login", exact: true });
    this.logoutLink = page.locator("#top-links").getByRole("link", { name: "Logout", exact: true });
    this.searchField = page.getByRole("textbox", { name: "Search", exact: true });
    this.searchButton = page.getByRole("button", { name: "" });
  }

  /**
   * Opens the registration page.
   * @returns Promise<void>
   */
  async openRegistration(): Promise<void> {
    await this.myAccountLink.click();
    await this.registerLink.click();
  }

  /**
   * Opens the login page.
   * @returns Promise<void>
   */
  async openLogin(): Promise<void> {
    await this.myAccountLink.click();
    await this.loginLink.click();
  }

  /**
   * Logs out from the account menu.
   * @returns Promise<void>
   */
  async logout(): Promise<void> {
    await this.myAccountLink.click();
    await this.logoutLink.click();
  }

  /**
   * Searches for a product.
   * @param productName - Product name to search for
   * @returns Promise<void>
   */
  async searchProduct(productName: string): Promise<void> {
    await this.searchField.fill(productName);
    await this.searchButton.click();
  }

  /**
   * Checks whether an authenticated account option is visible.
   * @returns Promise<boolean>
   */
  async isAuthenticatedAccountOptionVisible(): Promise<boolean> {
    await this.myAccountLink.click();
    return await this.logoutLink.isVisible();
  }
}
