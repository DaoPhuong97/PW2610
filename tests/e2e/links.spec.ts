import { test, expect } from '../../fixtures/heroku.fixture';

test('verify hyperlink success', async ({ page, statusCodesPage }) => {
  await statusCodesPage.open();

  await statusCodesPage.openStatusCode('200');
  await expect(page).toHaveURL('https://the-internet.herokuapp.com/status_codes/200');

  await statusCodesPage.goBack();
})
