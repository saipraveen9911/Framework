import { Page, Locator } from "@playwright/test";

export class CartPage {
  private readonly page: Page;

  // Locators
  private readonly cartTable: Locator;
  private readonly totalsTable: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.cartTable = page.locator("#content form table");
    this.totalsTable = page.locator("#content .table-responsive");
  }

  /**
   * Opens the shopping cart from the store navigation.
   * @returns Promise<void>
   */
  async openCart(): Promise<void> {
    await this.page.locator("#top-links").getByRole("link", { name: /Shopping Cart/i }).click();
  }

  async openCheckout(): Promise<void> {
    await this.page.locator("#top-links").getByRole("link", { name: /Checkout/i }).click();
  }

  /**
   * Checks whether the cart has no product table.
   * @returns Promise<boolean>
   */
  async isCartEmpty(): Promise<boolean> {
    return (await this.cartTable.count()) === 0;
  }

  /**
   * Checks whether a product is present in the cart.
   * @param productName - Product name
   * @returns Promise<boolean>
   */
  async isProductInCart(productName: string): Promise<boolean> {
    return await this.cartTable.getByRole("link", { name: productName, exact: true }).first().isVisible();
  }

  /**
   * Returns the cart quantity for the product.
   * @returns Promise<string>
   */
  async getQuantity(): Promise<string> {
    return await this.cartTable.getByRole("textbox").inputValue();
  }

  /**
   * Returns the unit price from the cart row.
   * @returns Promise<string>
   */
  async getUnitPrice(): Promise<string> {
    const priceCell = this.cartTable.locator("tbody tr td").nth(4);
    return (await priceCell.textContent()) ?? "";
  }

  /**
   * Returns the cart total.
   * @returns Promise<string>
   */
  async getCartTotal(): Promise<string> {
    const totalRow = this.page.locator("#content table.table-bordered tbody tr").filter({ hasText: "Total:" });
    return (await totalRow.locator("td").last().textContent()) ?? "";
  }
}
