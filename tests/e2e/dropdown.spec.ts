import { test, expect } from "../../fixtures/heroku.fixture";
import { test as qaDemoSiteTest, expect as qaDemoSiteExpect } from "../../fixtures/qaDemoSite.fixture";

test("verify select a option success", async ({ dropdownPage }) => {
  await dropdownPage.open();

  await dropdownPage.selectOptionByLabel("Option 1");
  await expect(dropdownPage.dropdown).toHaveValue("1");

  await dropdownPage.clearSelection();
});

qaDemoSiteTest("verify selecting multiple options success", async ({ demoDropdownPage }) => {
  await demoDropdownPage.open();

  await demoDropdownPage.selectMultipleOptions(["Java", "Go"]);

  await qaDemoSiteExpect(demoDropdownPage.multipleDropdown).toHaveValues(["java", "go"]);
});

qaDemoSiteTest('verify Custome Select', async ({ demoDropdownPage }) => {
  await demoDropdownPage.open();

  await demoDropdownPage.selectCustomOption('Option 1');

  await qaDemoSiteExpect(demoDropdownPage.customTrigger).toContainText('Option 1');
})

qaDemoSiteTest('verify disabled Option in Native Dropdown', async ({ demoDropdownPage }) => {
  await demoDropdownPage.open();

  await qaDemoSiteExpect(demoDropdownPage.nativeDisabledOption).toBeDisabled();
});
