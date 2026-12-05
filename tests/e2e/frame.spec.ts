import { test, expect } from '../../fixtures/heroku.fixture';

test('verify nested frames content', async ({ nestedFramesPage }) => {
  await nestedFramesPage.open();

  await expect(nestedFramesPage.leftFrameBody).toHaveText('LEFT');
  await expect(nestedFramesPage.middleFrameBody).toHaveText('MIDDLE');
  await expect(nestedFramesPage.rightFrameBody).toHaveText('RIGHT');
  await expect(nestedFramesPage.bottomFrameBody).toHaveText('BOTTOM');
})
