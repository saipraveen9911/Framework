import { Page, Locator } from "@playwright/test";

export class SearchResultsPage {
  private readonly page: Page;

  // Locators
  private readonly heading: Locator;

  constructor(page: Page) {
    this.page = page;

    // Initialize locators with CSS selectors
    this.heading = page.locator("#content");
  }

  /**
   * Checks whether the search results page is displayed.
   * @returns Promise<boolean>
   */
  async isSearchResultsPageExists(): Promise<boolean> {
    return await this.page.getByRole("heading", { name: /Search -/ }).isVisible();
  }

  /**
   * Checks whether a product name appears in the results.
   * @param productName - Product name to find
   * @returns Promise<boolean>
   */
  async isProductInResults(productName: string): Promise<boolean> {
    return await this.heading.getByRole("link", { name: productName, exact: true }).first().isVisible();
  }

  /**
   * Opens a product from the search results.
   * @param productName - Product name to open
   * @returns Promise<void>
   */
  async openProduct(productName: string): Promise<void> {
    await this.heading.getByRole("link", { name: productName, exact: true }).first().click();
  }
}
