/**
 * Test Case: OpenCart frontend web flows
 *
 * Tags: @master @sanity @regression @web
 */
import { test, expect } from "../../fixtures/pageFixtures";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { Helper } from "../../utils/helper";

test("TC-1 - User registration flow @master @sanity @regression @web", async ({
  homePage,
  registrationPage,
  accountPage,
}) => {
  const firstName = RandomDataUtil.getFirstName();
  const lastName = RandomDataUtil.getLastName();
  const email = `opencart.${Date.now()}@example.com`;
  const telephone = "1234567890";
  const password = RandomDataUtil.getPassword(12);

  await test.step("1) Open the registration page", async () => {
    await homePage.openRegistration();
  });

  await test.step("2) Verify the registration page", async () => {
    expect(await registrationPage.isRegistrationPageExists()).toBeTruthy();
  });

  await test.step("3) Register a unique customer", async () => {
    await registrationPage.register(firstName, lastName, email, telephone, password);
  });

  await test.step("4) Verify account creation", async () => {
    expect(await accountPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
  });

  await test.step("5) Verify the account dashboard is available", async () => {
    expect(await accountPage.isAccountNavigationAvailable()).toBeTruthy();
  });

  console.log("✅ Registration flow completed successfully!");
});

test("TC-2 - Valid login flow @master @sanity @regression @web", async ({
  homePage,
  registrationPage,
  loginPage,
  accountPage,
}) => {
  const { email, password } = Helper.getLoginDetails();

  await test.step("1) Register fixed valid login credentials", async () => {
    await homePage.openRegistration();
    await registrationPage.register("Pavan", "Ol", email, "1234567890", password);
  });

  await test.step("2) Open the login page", async () => {
    await homePage.openLogin();
    expect(await loginPage.isLoginPageExists()).toBeTruthy();
  });

  await test.step("3) Submit valid credentials", async () => {
    await loginPage.login(email, password);
  });

  await test.step("4) Verify successful authentication", async () => {
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });

  console.log("✅ Valid login flow completed successfully!");
});

test("TC-3 - Invalid login flow @master @sanity @regression @web", async ({
  homePage,
  loginPage,
}) => {
  const invalidEmail = `invalid.${Date.now()}@example.com`;

  await test.step("1) Open the login page", async () => {
    await homePage.openLogin();
  });

  await test.step("2) Submit invalid credentials", async () => {
    await loginPage.login(invalidEmail, "abcxyx");
  });

  await test.step("3) Verify the warning and failed authentication", async () => {
    expect(await loginPage.getWarningText()).toContain(
      "Warning: No match for E-Mail Address and/or Password.",
    );
  });

  console.log("✅ Invalid login flow completed successfully!");
});

test("TC-4 - Logout flow @master @sanity @regression @web", async ({
  homePage,
  registrationPage,
  accountPage,
}) => {
  const email = `logout.${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);

  await test.step("1) Register and authenticate a customer", async () => {
    await homePage.openRegistration();
    await registrationPage.register(
      RandomDataUtil.getFirstName(),
      RandomDataUtil.getLastName(),
      email,
      "1234567890",
      password,
    );
  });

  await test.step("2) Log out from the account menu", async () => {
    await homePage.logout();
  });

  await test.step("3) Verify the logout confirmation", async () => {
    expect(await accountPage.isLogoutConfirmationVisible()).toBeTruthy();
  });

  await test.step("4) Continue to the homepage", async () => {
    await accountPage.continueFromLogout();
  });

  await test.step("5) Verify authenticated account options are unavailable", async () => {
    expect(await homePage.isAuthenticatedAccountOptionVisible()).toBeFalsy();
  });

  console.log("✅ Logout flow completed successfully!");
});

test("TC-5 - Product search flow @master @sanity @regression @web", async ({
  homePage,
  searchResultsPage,
}) => {
  const productName = "MacBook";

  await test.step("1) Search for the product", async () => {
    await homePage.searchProduct(productName);
  });

  await test.step("2) Verify the search results page", async () => {
    expect(await searchResultsPage.isSearchResultsPageExists()).toBeTruthy();
  });

  await test.step("3) Verify the product appears in the results", async () => {
    expect(await searchResultsPage.isProductInResults(productName)).toBeTruthy();
  });

  console.log("✅ Product search flow completed successfully!");
});

test("TC-6 - Add product to cart @master @sanity @regression @web", async ({
  homePage,
  searchResultsPage,
  productPage,
  cartPage,
}) => {
  const productName = "MacBook";
  const quantity = "1";

  await test.step("1) Search and open the product", async () => {
    await homePage.searchProduct(productName);
    await searchResultsPage.openProduct(productName);
  });

  await test.step("2) Verify product details", async () => {
    expect(await productPage.isProductDetailsVisible()).toBeTruthy();
  });

  await test.step("3) Set quantity and add to cart", async () => {
    await productPage.setQuantity(quantity);
    await productPage.addToCart();
  });

  await test.step("4) Verify the product-added confirmation", async () => {
    expect(await productPage.isProductAddedConfirmationVisible(productName)).toBeTruthy();
  });

  await test.step("5) Open and verify the shopping cart", async () => {
    await productPage.openShoppingCart();
    expect(await cartPage.isProductInCart(productName)).toBeTruthy();
    expect(await cartPage.getQuantity()).toBe(quantity);
  });

  console.log("✅ Add-to-cart flow completed successfully!");
});

test("TC-7 - End-to-end shopping journey @master @end-to-end @regression @web", async ({
  homePage,
  registrationPage,
  loginPage,
  accountPage,
  searchResultsPage,
  productPage,
  cartPage,
}) => {
  const firstName = RandomDataUtil.getFirstName();
  const lastName = RandomDataUtil.getLastName();
  const email = `e2e.${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);
  const productName = "MacBook";
  const quantity = "1";

  await test.step("1) Register a new customer", async () => {
    await homePage.openRegistration();
    await registrationPage.register(firstName, lastName, email, "1234567890", password);
    expect(await accountPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
  });

  await test.step("2) Log out", async () => {
    await homePage.logout();
    expect(await accountPage.isLogoutConfirmationVisible()).toBeTruthy();
    await accountPage.continueFromLogout();
  });

  await test.step("3) Log in with the new credentials", async () => {
    await homePage.openLogin();
    await loginPage.login(email, password);
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step("4) Search and open the product", async () => {
    await homePage.searchProduct(productName);
    await searchResultsPage.openProduct(productName);
  });

  await test.step("5) Add the product to cart", async () => {
    await productPage.setQuantity(quantity);
    await productPage.addToCart();
    expect(await productPage.isProductAddedConfirmationVisible(productName)).toBeTruthy();
  });

  await test.step("6) Validate cart product, quantity, price, and total", async () => {
    await productPage.openShoppingCart();
    expect(await cartPage.isProductInCart(productName)).toBeTruthy();
    expect(await cartPage.getQuantity()).toBe(quantity);
    expect(await cartPage.getUnitPrice()).toBe("$602.00");
    expect(await cartPage.getCartTotal()).toContain("$602.00");
  });

  console.log("✅ End-to-end shopping journey completed successfully!");
});

test("TC-8 - Authenticated checkout end-to-end @master @end-to-end @regression @web", async ({
  homePage,
  registrationPage,
  loginPage,
  accountPage,
  searchResultsPage,
  productPage,
  cartPage,
  checkoutPage,
}) => {
  const firstName = RandomDataUtil.getFirstName();
  const lastName = RandomDataUtil.getLastName();
  const email = `checkout.${Date.now()}@example.com`;
  const password = RandomDataUtil.getPassword(12);
  const productName = "iPhone";
  const productQuantity = "1";

  await test.step("1) Create an isolated checkout account", async () => {
    await homePage.openRegistration();
    await registrationPage.register(firstName, lastName, email, "1234567890", password);
    expect(await accountPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
    await homePage.logout();
    await accountPage.continueFromLogout();
  });

  await test.step("2) Log in with the new valid account", async () => {
    await homePage.openLogin();
    await loginPage.login(email, password);
    expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
  });

  await test.step("3) Confirm the isolated account cart is empty", async () => {
    await cartPage.openCart();
    expect(
      await cartPage.isCartEmpty(),
      "A newly registered checkout account should have an empty cart.",
    ).toBeTruthy();
  });

  await test.step("4) Search for the product and add it to the cart", async () => {
    await homePage.searchProduct(productName);
    expect(await searchResultsPage.isProductInResults(productName)).toBeTruthy();
    await searchResultsPage.openProduct(productName);
    expect(await productPage.isProductDetailsVisible()).toBeTruthy();
    await productPage.setQuantity(productQuantity);
    await productPage.addToCart();
    expect(await productPage.isProductAddedConfirmationVisible(productName)).toBeTruthy();
  });

  await test.step("5) Verify the cart and open checkout", async () => {
    await productPage.openShoppingCart();
    expect(await cartPage.isProductInCart(productName)).toBeTruthy();
    expect(await cartPage.getQuantity()).toBe(productQuantity);
    await cartPage.openCheckout();
    expect(await checkoutPage.isCheckoutPageVisible()).toBeTruthy();
  });

  await test.step("6) Add billing and delivery addresses", async () => {
    await checkoutPage.completeBillingAddress(firstName, lastName);
    await checkoutPage.completeDeliveryAddress(firstName, lastName);
  });

  await test.step("7) Select delivery and safe payment methods", async () => {
    await checkoutPage.selectFlatShippingRate();
    await checkoutPage.continueDeliveryMethod();
    await checkoutPage.selectCashOnDelivery();
    await checkoutPage.acceptTermsAndContinue();
  });

  await test.step("8) Review and confirm the order", async () => {
    const orderSummary = await checkoutPage.getOrderSummaryText();
    expect(orderSummary).toContain(productName);
    expect(orderSummary).toContain(productQuantity);
    await checkoutPage.confirmOrder();
    expect(await checkoutPage.isOrderConfirmationVisible()).toBeTruthy();
  });

  console.log("✅ TC-8 authenticated checkout completed successfully!");
});
