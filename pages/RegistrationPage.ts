import { Page, Locator } from "@playwright/test";

export class RegistrationPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;
  private readonly firstNameField: Locator;
  private readonly lastNameField: Locator;
  private readonly emailField: Locator;
  private readonly telephoneField: Locator;
  private readonly passwordField: Locator;
  private readonly passwordConfirmField: Locator;
  private readonly privacyPolicyCheckbox: Locator;
  private readonly continueButton: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.getByRole("heading", { name: "Register Account", level: 1 });
    this.firstNameField = page.getByRole("textbox", { name: /First Name/i });
    this.lastNameField = page.getByRole("textbox", { name: /Last Name/i });
    this.emailField = page.getByRole("textbox", { name: /E-Mail/i });
    this.telephoneField = page.getByRole("textbox", { name: /Telephone/i });
    this.passwordField = page.locator('input[name="password"]');
    this.passwordConfirmField = page.locator('input[name="confirm"]');
    this.privacyPolicyCheckbox = page.locator('input[name="agree"]');
    this.continueButton = page.getByRole("button", { name: "Continue", exact: true });
  }

  /**
   * Checks whether the registration page is displayed.
   * @returns Promise<boolean>
   */
  async isRegistrationPageExists(): Promise<boolean> {
    return await this.heading.isVisible();
  }

  /**
   * Registers a customer.
   * @param firstName - Customer first name
   * @param lastName - Customer last name
   * @param email - Customer email
   * @param telephone - Customer telephone
   * @param password - Customer password
   * @returns Promise<void>
   */
  async register(firstName: string, lastName: string, email: string, telephone: string, password: string): Promise<void> {
    await this.firstNameField.fill(firstName);
    await this.lastNameField.fill(lastName);
    await this.emailField.fill(email);
    await this.telephoneField.fill(telephone);
    await this.passwordField.fill(password);
    await this.passwordConfirmField.fill(password);
    await this.privacyPolicyCheckbox.check();
    await this.continueButton.click();
  }
}
