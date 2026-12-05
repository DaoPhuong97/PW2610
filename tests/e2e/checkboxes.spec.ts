import { test, expect } from "../../fixtures/heroku.fixture";

test("checkboxes", async ({ checkboxesPage }) => {
  await checkboxesPage.open();
  await checkboxesPage.checkAll();

  await expect(checkboxesPage.checkbox1).toBeChecked();
  await expect(checkboxesPage.checkbox2).toBeChecked();
});


