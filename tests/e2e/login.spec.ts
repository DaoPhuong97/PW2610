import { test, expect } from "../../fixtures/heroku.fixture";
import { LoginPage } from "../../pages/login.page";


test("login successfully with valid credentials", async ({ loginPage }) => {
  await loginPage.open();
  await loginPage.login("tomsmith", "SuperSecretPassword!");

  await expect(loginPage.successHeading).toBeVisible();
});

test("waits for the success heading to become visible", async ({ page, loginPage }) => {
  await page.setContent('<h4 hidden>Welcome to the Secure Area. When you are done click logout below.</h4>');
  await expect(loginPage.successHeading).toBeHidden();
  await page.evaluate(() => {
    window.setTimeout(() => {
      document.querySelector('h4')!.hidden = false;
    }, 250);
  });

  await expect(loginPage.successHeading).toBeVisible();
});


[
    { username: 'tomsmit', password: 'SuperSecretPassword!', expectedErrorMessage: 'Your username is invalid!\n×' },
    { username: '', password: 'SuperSecretPassword!', expectedErrorMessage: 'Your username is invalid!\n×' },
    { username: '', password: '', expectedErrorMessage: 'Your username is invalid!\n×' },
    { username: 'tomsmith', password: 'wrongpassword', expectedErrorMessage: 'Your password is invalid!\n×' },
    { username: 'tomsmith', password: '', expectedErrorMessage: 'Your password is invalid!\n×' },
].forEach(({ username, password, expectedErrorMessage }) => {
    test(`login fail with invalid ${username} and ${password}`, async ({ page }) => {
        const loginPage = new LoginPage(page);
        await loginPage.open();
        await loginPage.login(username, password);

        await expect(loginPage.errorMessage).toContainText(expectedErrorMessage);
    })
})
