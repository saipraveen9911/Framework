import { Page, Locator } from "@playwright/test";

type AddressType = "payment" | "shipping";

export class CheckoutPage {
  private readonly page: Page;
  private readonly checkoutHeading: Locator;
  private readonly flatShippingRate: Locator;
  private readonly cashOnDelivery: Locator;
  private readonly termsCheckbox: Locator;
  private readonly confirmOrderButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.checkoutHeading = page.getByRole("heading", { name: "Checkout", exact: true });
    this.flatShippingRate = page.getByRole("radio", { name: /Flat Shipping Rate/ });
    this.cashOnDelivery = page.getByRole("radio", { name: "Cash On Delivery", exact: true });
    this.termsCheckbox = page.locator("#collapse-payment-method input[type='checkbox']");
    this.confirmOrderButton = page.getByRole("button", { name: "Confirm Order", exact: true });
  }

  async isCheckoutPageVisible(): Promise<boolean> {
    return this.page.url().includes("route=checkout/checkout") &&
      await this.checkoutHeading.isVisible();
  }

  async isExistingAddressSelected(): Promise<boolean> {
    return await this.page
      .getByRole("radio", { name: "I want to use an existing address", exact: true })
      .isChecked();
  }

  private async fillAddress(type: AddressType, firstName: string, lastName: string): Promise<void> {
    await this.page.locator(`#input-${type}-firstname`).fill(firstName);
    await this.page.locator(`#input-${type}-lastname`).fill(lastName);
    await this.page.locator(`#input-${type}-address-1`).fill("123 Test Street");
    await this.page.locator(`#input-${type}-city`).fill("Testville");
    await this.page.locator(`#input-${type}-postcode`).fill("AB10 1AB");
    const country = this.page.locator(`#input-${type}-country`);
    const countryOption = country.locator("option").filter({ hasText: /^United Kingdom$/ });
    const countryValue = await countryOption.getAttribute("value");
    if (!countryValue) {
      throw new Error("United Kingdom is not available in the checkout country list.");
    }

    if ((await country.inputValue()) !== countryValue) {
      const zonesLoaded = this.page.waitForResponse((response) => {
        const url = new URL(response.url());
        return url.searchParams.get("route") === "localisation/country" &&
          url.searchParams.get("country_id") === countryValue;
      });
      await country.selectOption(countryValue);
      await zonesLoaded;
    }

    const zone = this.page.locator(`#input-${type}-zone`);
    await zone.getByRole("option", { name: "Aberdeen", exact: true }).waitFor({ state: "attached" });
    await zone.selectOption({ label: "Aberdeen" });
  }

  async completeBillingAddress(firstName: string, lastName: string): Promise<void> {
    const firstNameField = this.page.locator("#input-payment-firstname");
    if (!(await firstNameField.isVisible())) {
      await this.page.getByRole("link", { name: /Step 2: Billing Details/ }).click();
    }
    await firstNameField.waitFor({ state: "visible" });
    await this.fillAddress("payment", firstName, lastName);
    await this.page.locator("#button-payment-address").click();
  }

  async completeDeliveryAddress(firstName: string, lastName: string): Promise<void> {
    const firstNameField = this.page.locator("#input-shipping-firstname");
    if (!(await firstNameField.isVisible())) {
      await this.page.getByRole("link", { name: /Delivery Details/ }).click();
    }

    const newAddressOption = this.page.locator('input[name="shipping_address"][value="new"]');
    if (await newAddressOption.isVisible()) {
      await newAddressOption.check();
    }

    if (await firstNameField.isVisible()) {
      await this.fillAddress("shipping", firstName, lastName);
    }
    await this.page.locator("#button-shipping-address").click();
  }

  async selectFlatShippingRate(): Promise<void> {
    if (!(await this.flatShippingRate.isVisible())) {
      await this.page.getByRole("link", { name: /Delivery Method/ }).click();
    }
    await this.flatShippingRate.waitFor({ state: "visible" });
    await this.flatShippingRate.check();
  }

  async continueDeliveryMethod(): Promise<void> {
    await this.page.locator("#button-shipping-method").click();
  }

  async selectCashOnDelivery(): Promise<void> {
    if (!(await this.cashOnDelivery.isVisible())) {
      await this.page.getByRole("link", { name: /Payment Method/ }).click();
    }
    await this.cashOnDelivery.waitFor({ state: "visible" });
    await this.cashOnDelivery.check();
  }

  async acceptTermsAndContinue(): Promise<void> {
    await this.termsCheckbox.check();
    await this.page.locator("#button-payment-method").click();
  }

  async getOrderSummaryText(): Promise<string> {
    const confirmStep = this.page.locator("#collapse-checkout-confirm");
    if (!(await confirmStep.isVisible())) {
      await this.page.getByRole("link", { name: /Confirm Order/ }).click();
    }
    return await this.page.locator("#collapse-checkout-confirm").innerText();
  }

  async confirmOrder(): Promise<void> {
    await this.confirmOrderButton.click();
  }

  async isOrderConfirmationVisible(): Promise<boolean> {
    await this.page.waitForURL(/route=checkout\/success/);
    return await this.page
      .getByRole("heading", { name: "Your order has been placed!" })
      .isVisible();
  }
}
