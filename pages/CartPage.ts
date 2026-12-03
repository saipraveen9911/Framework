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
