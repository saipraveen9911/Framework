import { Page, Locator } from "@playwright/test";

export class AdminCustomerPage {
  private readonly page: Page;

  // Locators
  private readonly usernameField: Locator;
  private readonly passwordField: Locator;
  private readonly loginButton: Locator;
  private readonly securityModal: Locator;
  private readonly customersMenu: Locator;
  private readonly customersLink: Locator;
  private readonly emailFilter: Locator;
  private readonly filterButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.usernameField = page.getByRole("textbox", { name: "Username", exact: true });
    this.passwordField = page.getByRole("textbox", { name: "Password", exact: true });
    this.loginButton = page.getByRole("button", { name: /Login/ });
    this.securityModal = page.locator("#modal-security");
    this.customersMenu = page.locator('a[href="#collapse5"]');
    this.customersLink = page.locator('a[href*="route=customer/customer&"]').first();
    this.emailFilter = page.getByPlaceholder("E-Mail", { exact: true });
    this.filterButton = page.locator("#button-filter");
  }

  /**
   * Opens the Admin Portal and logs in.
   * @param adminUrl - Admin Portal URL
   * @param username - Admin username
   * @param password - Admin password
   * @returns Promise<void>
   */
  async login(adminUrl: string, username: string, password: string): Promise<void> {
    await this.page.goto(adminUrl);
    await this.usernameField.fill(username);
    await this.passwordField.fill(password);
    await this.loginButton.click();

    const closeSecurityNotice = this.securityModal.locator("button.close");
    await closeSecurityNotice.waitFor({ state: "visible" });
    await closeSecurityNotice.click();
    await this.securityModal.waitFor({ state: "hidden" });
  }

  /**
   * Opens the customer management page and searches by email.
   * @param email - Customer email address
   * @returns Promise<void>
   */
  async searchCustomer(email: string): Promise<void> {
    await this.customersMenu.click();
    await this.customersLink.click();
    await this.emailFilter.fill(email);
    await this.filterButton.click();
  }

  /**
   * Checks whether a customer appears in the filtered list.
   * @param email - Customer email address
   * @returns Promise<boolean>
   */
  async isCustomerListed(email: string): Promise<boolean> {
    return await this.page.getByRole("row").filter({ hasText: email }).isVisible();
  }

  /**
   * Returns the filtered customer row text.
   * @param email - Customer email address
   * @returns Promise<string>
   */
  async getCustomerRowText(email: string): Promise<string> {
    return await this.page.getByRole("row").filter({ hasText: email }).innerText();
  }

  /**
   * Opens the customer's Admin details.
   * @param email - Customer email address
   * @returns Promise<void>
   */
  async openCustomerDetails(email: string): Promise<void> {
    const customerRow = this.page.getByRole("row").filter({ hasText: email });
    await customerRow.locator('a[href*="route=customer/customer/edit"]').click();
  }

  /**
   * Returns the customer's first name from the Admin details.
   * @returns Promise<string>
   */
  async getFirstName(): Promise<string> {
    return await this.page.locator('input[name="firstname"]').inputValue();
  }

  /**
   * Returns the customer's last name from the Admin details.
   * @returns Promise<string>
   */
  async getLastName(): Promise<string> {
    return await this.page.locator('input[name="lastname"]').inputValue();
  }

  /**
   * Returns the customer's email from the Admin details.
   * @returns Promise<string>
   */
  async getEmail(): Promise<string> {
    return await this.page.locator('input[name="email"]').inputValue();
  }
}
