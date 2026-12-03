import { Page, Locator } from "@playwright/test";

export class ProductPage {
  private readonly page: Page;

  // Locators
  private readonly productHeading: Locator;
  private readonly quantityField: Locator;
  private readonly addToCartButton: Locator;
  private readonly successAlert: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.productHeading = page.locator("#content h1");
    this.quantityField = page.getByRole("textbox", { name: "Qty", exact: true });
    this.addToCartButton = page.getByRole("button", { name: "Add to Cart", exact: true });
    this.successAlert = page.locator(".alert-success");
  }

  /**
   * Checks whether the product details are displayed.
   * @returns Promise<boolean>
   */
  async isProductDetailsVisible(): Promise<boolean> {
    return await this.productHeading.isVisible();
  }

  /**
   * Sets the product quantity.
   * @param quantity - Quantity to add
   * @returns Promise<void>
   */
  async setQuantity(quantity: string): Promise<void> {
    await this.quantityField.fill(quantity);
  }

  /**
   * Adds the product to the shopping cart.
   * @returns Promise<void>
   */
  async addToCart(): Promise<void> {
    await this.addToCartButton.click();
  }

  /**
   * Checks whether the product-added confirmation is displayed.
   * @param productName - Added product name
   * @returns Promise<boolean>
   */
  async isProductAddedConfirmationVisible(productName: string): Promise<boolean> {
    const alertText = await this.successAlert.textContent();
    return await this.successAlert.isVisible() &&
      (alertText?.includes("Success:") ?? false) &&
      (alertText?.includes(productName) ?? false);
  }

  /**
   * Opens the shopping cart from the success alert.
   * @returns Promise<void>
   */
  async openShoppingCart(): Promise<void> {
    await this.successAlert.getByRole("link", { name: "shopping cart", exact: true }).click();
  }
}
