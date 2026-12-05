/**
 * Test Case: OpenCart data-driven login tests
 *
 * Tags: @master @datadriven @regression @web
 */
import path from "node:path";
import { test, expect } from "../../fixtures/pageFixtures";
import { DataProvider } from "../../utils/DataReader";

type LoginDataRow = {
  testName?: string;
  TestName?: string;
  email: string;
  password: string;
  expected: "success" | "failure";
};

const loginData = DataProvider.readJson(
  path.join(process.cwd(), "testdata/opencart_logindata.json"),
) as LoginDataRow[];

for (const [index, row] of loginData.entries()) {
  const testName = row.testName ?? row.TestName ?? "Login";

  test(`TC-9 - ${testName} - ${row.email.trim() || "blank"} - row ${index + 1} @master @datadriven @regression @web`, async ({
    homePage,
    loginPage,
    accountPage,
  }) => {
    await test.step("1) Open the login page", async () => {
      await homePage.openLogin();
    });

    await test.step("2) Enter external test-data credentials", async () => {
      await loginPage.login(row.email.trim(), row.password.trim());
    });

    await test.step("3) Validate the expected login result", async () => {
      if (row.expected === "success") {
        expect(await accountPage.isMyAccountPageExists()).toBeTruthy();
      } else {
        const warning = await loginPage.getWarningText();
        expect(
          warning.includes("No match for E-Mail Address and/or Password") ||
          warning.includes("exceeded allowed number of login attempts"),
        ).toBeTruthy();
      }
    });

    console.log(`✅ Data-driven login case completed: ${testName}`);
  });
}
