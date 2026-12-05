import { test, expect } from '../../fixtures/qaDemoSite.fixture';

test('verify able to select date from datepicker', async ({ datePickerPage }) => {
    await datePickerPage.open();

    const formattedDate = await datePickerPage.selectDateDaysFromToday(7);

    await expect(datePickerPage.trigger).toHaveText(formattedDate);
})
