import { test, expect } from "../../fixtures/pageFixtures";
import dotenv from "dotenv";
import { RandomDataUtil } from "../../utils/dataGenerator";
import { executeQuery } from "../../utils/dbClient";

dotenv.config();

type CustomerRecord = {
  customer_id: number;
  firstname: string;
  lastname: string;
  email: string;
  status: number;
  date_added: string;
};

test.describe("OpenCart Customer Registration E2E", () => {
  const WEB_APP_URL = process.env.WEB_APP_URL || "http://localhost/opencart/upload/";
  const ADMIN_URL = new URL("admin/index.php", WEB_APP_URL).toString();
  const ADMIN_USERNAME = process.env.ADMIN_USERNAME;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  test("Register customer and verify in Admin and MySQL @master @end-to-end @web @db", async ({
    homePage,
    registrationPage,
    accountPage,
    adminCustomerPage,
  }) => {
    if (!ADMIN_USERNAME?.trim() || !ADMIN_PASSWORD?.trim()) {
      throw new Error(
        "Admin credentials are required. Set ADMIN_USERNAME and ADMIN_PASSWORD in GitHub Actions secrets or in your local .env file.",
      );
    }

    const firstName = RandomDataUtil.getFirstName();
    const lastName = RandomDataUtil.getLastName();
    const email = RandomDataUtil.getEmail().replace("@", `.${Date.now()}@`);
    const telephone = RandomDataUtil.getPhoneNumber();
    const password = RandomDataUtil.getPassword(12);

    try {
      await test.step("1) Register a new customer through the frontend", async () => {
        await homePage.openRegistration();
        expect(await registrationPage.isRegistrationPageExists()).toBeTruthy();

        await registrationPage.register(firstName, lastName, email, telephone, password);

        expect(await accountPage.isAccountCreatedConfirmationVisible()).toBeTruthy();
      });

      await test.step("2) Find and verify the customer in Admin", async () => {
        await adminCustomerPage.login(
          ADMIN_URL,
          ADMIN_USERNAME.trim(),
          ADMIN_PASSWORD.trim(),
        );
        await adminCustomerPage.searchCustomer(email);

        expect(await adminCustomerPage.isCustomerListed(email)).toBeTruthy();
        const customerRow = await adminCustomerPage.getCustomerRowText(email);
        expect(customerRow).toContain(firstName);
        expect(customerRow).toContain(lastName);
        expect(customerRow).toContain(email);
        expect(customerRow).toContain("Enabled");

        await adminCustomerPage.openCustomerDetails(email);
        expect(await adminCustomerPage.getFirstName()).toBe(firstName);
        expect(await adminCustomerPage.getLastName()).toBe(lastName);
        expect(await adminCustomerPage.getEmail()).toBe(email);
      });

      await test.step("3) Verify the customer in MySQL", async () => {
        const [rows] = await executeQuery(
          "SELECT customer_id, firstname, lastname, email, status, date_added FROM oc_customer WHERE email = ?",
          [email],
        );
        const customers = rows as CustomerRecord[];

        expect(customers, "The database query should return exactly one customer").toHaveLength(1);
        expect(customers[0].firstname).toBe(firstName);
        expect(customers[0].lastname).toBe(lastName);
        expect(customers[0].email).toBe(email);
        expect(customers[0].status).toBe(1);
        expect(customers[0].date_added).toBeTruthy();
      });
    } finally {
      await executeQuery("DELETE FROM oc_customer WHERE email = ?", [email]);
    }

    console.log("✅ Customer registration, Admin, and MySQL verification completed!");
  });
});
