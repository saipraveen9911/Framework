import { Page, Locator } from "@playwright/test";

export class AccountPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;
  private readonly successHeading: Locator;
  private readonly logoutHeading: Locator;
  private readonly continueLink: Locator;
  private readonly logoutLink: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.getByRole("heading", { name: "My Account", level: 1 });
    this.successHeading = page.getByRole("heading", { name: "Your Account Has Been Created!", level: 1 });
    this.logoutHeading = page.getByRole("heading", { name: "Account Logout", level: 1 });
    this.continueLink = page.getByRole("link", { name: "Continue", exact: true });
    this.logoutLink = page.locator("#top-links").getByRole("link", { name: "Logout", exact: true });
  }

  /**
   * Checks whether the account dashboard is displayed.
   * @returns Promise<boolean>
   */
  async isMyAccountPageExists(): Promise<boolean> {
    return this.page.url().includes("route=account/account");
  }

  /**
   * Checks whether authenticated account navigation is available.
   * @returns Promise<boolean>
   */
  async isAccountNavigationAvailable(): Promise<boolean> {
    return await this.page.locator("#column-right").getByRole("link", { name: "Logout", exact: true }).isVisible();
  }

  /**
   * Checks whether the account-created confirmation is displayed.
   * @returns Promise<boolean>
   */
  async isAccountCreatedConfirmationVisible(): Promise<boolean> {
    return await this.successHeading.isVisible();
  }

  /**
   * Checks whether the logout confirmation is displayed.
   * @returns Promise<boolean>
   */
  async isLogoutConfirmationVisible(): Promise<boolean> {
    return await this.logoutHeading.isVisible();
  }

  /**
   * Continues from the logout confirmation page.
   * @returns Promise<void>
   */
  async continueFromLogout(): Promise<void> {
    await this.continueLink.click();
  }
}
