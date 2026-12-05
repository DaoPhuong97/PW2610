import {test as base} from '@playwright/test';
import {DatePickerPage} from '../pages/datePicker.page';
import {DemoDropdownPage} from '../pages/demoDropdown.page';

type QaDemoSiteFixtures = {
    datePickerPage: DatePickerPage,
    demoDropdownPage: DemoDropdownPage
};

export const test = base.extend<QaDemoSiteFixtures>({
    datePickerPage: async ({ page }, use) => {
        await use(new DatePickerPage(page));
    },
    demoDropdownPage: async ({ page }, use) => {
        await use(new DemoDropdownPage(page));
    }
});

export {expect} from '@playwright/test';
