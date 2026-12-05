# OpenCart Frontend Store – Web Test Scenarios

**Application URL:** `http://localhost/opencart/upload/`

Implement these scenarios following the framework conventions defined in `playwright-mcp-context.md`.

---

# TC-1. User Registration Flow

Validate successful customer registration in the OpenCart frontend.

1. Open the application.
2. Navigate to **My Account → Register**.
3. Verify that the registration page is displayed.
4. Generate a unique customer email.
5. Enter valid values for:
   - First Name
   - Last Name
   - Email Address
   - Telephone
   - Password
   - Password Confirmation
6. Accept the Privacy Policy.
7. Submit the registration form.
8. Verify that registration succeeds.
9. Verify the account-created confirmation, such as **"Your Account Has Been Created!"**.
10. Verify that the newly created account is available through the expected account navigation.

## Expected Result

The registration completes successfully and the confirmation message is displayed.

---

# TC-2. Valid Login Flow

Validate successful customer login.

1. Open the application.
2. Navigate to **My Account → Login**.
3. Verify that the login page is displayed.
4. Enter valid customer credentials from the project's configured test data.
5. Submit the login form.
6. Verify successful authentication.
7. Verify that the user is redirected to the **My Account** section.
8. Verify that the account dashboard or appropriate authenticated account navigation is visible.

## Expected Result

Valid credentials are accepted and the customer reaches the authenticated My Account area.

---

# TC-3. Invalid Login Flow

Verify login failure with invalid customer credentials.

1. Open the application.
2. Navigate to **My Account → Login**.
3. Enter an invalid email and/or password.
4. Submit the form.
5. Verify that authentication fails.
6. Verify the appropriate warning/error message.
7. Verify that the customer is not authenticated.

Expected warning for the supplied application scenario:

`Warning: No match for E-Mail Address and/or Password.`

## Expected Result

The invalid login is rejected and the expected warning is displayed.

---

# TC-4. Logout Flow

Validate customer logout.

1. Open the application.
2. Log in using valid customer credentials.
3. Verify that authentication succeeds.
4. Navigate to the account logout option.
5. Click **Logout**.
6. Verify that the logout confirmation page is displayed.
7. Click **Continue**.
8. Verify the expected redirect, such as the homepage.
9. Verify that authenticated account options are no longer available.

## Expected Result

The customer is logged out successfully and can no longer access authenticated account options.

---

# TC-5. Product Search Flow

Validate product search.

1. Open the application.
2. Locate the main product search field.
3. Enter a valid known product name.
4. Submit the search.
5. Verify that the search results page is displayed.
6. Verify that the expected product appears in the results.
7. Verify that the displayed product name matches the search criteria.

## Expected Result

The search returns the expected product and the product name is displayed correctly.

---

# TC-6. Add Product to Cart

Validate adding a product to the shopping cart.

1. Open the application.
2. Search for a valid known product.
3. Open the product details page.
4. Verify that the product details are displayed.
5. Set the required quantity when the product supports quantity selection.
6. Click **Add to Cart**.
7. Verify the product-added success/confirmation message.
8. Open the shopping cart.
9. Verify that the selected product is present.
10. Verify the displayed quantity matches the requested quantity.

## Expected Result

The selected product is successfully added to the cart with the expected quantity.

---

# TC-7. End-to-End Shopping Flow

Covers the complete customer shopping journey.

1. Open the application.
2. Register a new customer using dynamically generated unique data.
3. Verify successful registration.
4. Log out.
5. Log in again using the newly created credentials.
6. Verify successful authentication.
7. Search for a known product.
8. Open the product details page.
9. Add the product to the cart.
10. Open the shopping cart.
11. Verify the correct product.
12. Verify the quantity.
13. Verify the product price.
14. Verify the applicable cart total.
15. Verify that the complete journey finishes without errors.

## Expected Result

Registration, re-login, product search, cart addition, and cart validation all succeed in one continuous customer journey.

---

# TC-8. Authenticated Checkout End-to-End Flow

Validate the complete OpenCart customer journey from login through order confirmation.

## Test Data and Safety

- Register a unique test customer for this scenario, then log in with that customer's valid credentials. This isolates the cart and avoids shared-account state. Do not clear or submit products belonging to another account.
- Use a known, available shippable product from the existing scenarios or configured test data (such as `iPhone`) and a quantity of `1`.
- Enter clearly synthetic billing and delivery address details in checkout; do not use real personal or payment information.
- Inspect the running OpenCart checkout and existing Page Objects before implementation. Checkout steps and available shipping/payment methods vary by store configuration; use only options actually shown by the application.
- Submit the final order only when the application is configured with a safe test, sandbox, or offline payment method. Never use real payment details or trigger a real charge. If the available payment flow could charge a real payment method, stop before final confirmation and report the limitation.

## Test Flow

1. Open the application.
2. Register a unique test customer, log out, and log in with the new valid credentials.
3. Verify that login succeeds and the authenticated account area is available, then confirm the isolated cart is empty.
4. Search for a known, available product and open its details.
5. Verify the product details, set the requested quantity, and add the product to the cart.
6. Verify the product-added confirmation.
7. Open the cart and verify the product name, quantity, unit price, and cart total.
8. Continue from the cart to checkout.
9. Enter synthetic billing address details and continue.
10. Enter synthetic delivery address details when requested, then continue.
11. Select an available delivery/shipping method and continue.
12. Select an available payment method. Accept any required terms and conditions when presented.
13. Review the order summary and verify the product, quantity, addresses, shipping charge, payment method, and final total.
14. Confirm the order only when the payment safety requirements above are satisfied.
15. Verify the order confirmation/success page and confirm that it reflects the placed order.

## Validation

- At each checkout step, verify the application advances successfully and displays the expected section or confirmation.
- Verify that the selected product and quantity remain correct in the final order summary.
- Derive price and total expectations from the product/cart/order summary; do not assume a fixed price or shipping charge.
- If checkout cannot proceed because required configuration, an address, shipping, or a safe payment option is unavailable, fail with a clear explanation rather than bypassing validation or assuming success.

## Expected Result

The authenticated customer completes checkout using valid application-configured address, shipping, and safe payment options, and sees a successful order confirmation with the expected order summary.

---

# TC-9. Login Flow (Data Driven using External File)

Validate OpenCart customer login using test data loaded from an external file, with one independent test generated per data row.

## Test Data

Load rows from an external data file — one of:

- `testdata/opencart_logindata.csv`
- `testdata/opencart_logindata.xlsx`
- `testdata/opencart_logindata.json`

Each row contains:

- `testName` or `TestName` — scenario name
- `email` — login email
- `password` — login password
- `expected` — `success` or `failure`

Do not hard-code test data in the spec.

## Test Flow

For each data row:

1. Open the OpenCart login page: `http://localhost/opencart/upload/`.
2. Enter the email and password.
3. If a value is blank/whitespace, leave that field empty.
4. Submit the login form.
5. Validate the result based on `expected`.

## Validation

**For `expected: success`:**

- Verify login is successful.
- Verify the **My Account** page is displayed.

**For `expected: failure`:**

- Verify login is unsuccessful.
- Verify the appropriate OpenCart warning/error message, such as:
  `Warning: No match for E-Mail Address and/or Password.`

**For blank email/password:**

- Verify the application's actual validation/error behavior.
- Do not replace blank values with dummy data.

## Expected Result

Loading the external test data produces one independent test per row, and the actual OpenCart login result matches each row's `expected` value.
