import {test as base} from '@playwright/test';
import {LoginPage} from '../pages/login.page';
import { TablePage } from '../pages/table.page';
import { HorizontalSliderPage } from '../pages/horizontalSlider.page';
import { CheckboxesPage } from '../pages/checkboxes.page';
import { DownloadPage } from '../pages/download.page';
import { DropdownPage } from '../pages/dropdown.page';
import { NestedFramesPage } from '../pages/nestedFrames.page';
import { StatusCodesPage } from '../pages/statusCodes.page';

type HerokuFixtures = {
    loginPage: LoginPage,
    tablePage: TablePage,
    horizontalSliderPage: HorizontalSliderPage,
    checkboxesPage: CheckboxesPage,
    downloadPage: DownloadPage,
    dropdownPage: DropdownPage,
    nestedFramesPage: NestedFramesPage,
    statusCodesPage: StatusCodesPage
};

export const test = base.extend<HerokuFixtures>({
    loginPage: async ({ page }, use) => {
        await use(new LoginPage(page));
    },
    tablePage: async ({ page }, use) => {
        await use(new TablePage(page));
    },
    horizontalSliderPage: async ({ page }, use) => {
        await use(new HorizontalSliderPage(page));
    },
    checkboxesPage: async ({ page }, use) => {
        await use(new CheckboxesPage(page));
    },
    downloadPage: async ({ page }, use) => {
        await use(new DownloadPage(page));
    },
    dropdownPage: async ({ page }, use) => {
        await use(new DropdownPage(page));
    },
    nestedFramesPage: async ({ page }, use) => {
        await use(new NestedFramesPage(page));
    },
    statusCodesPage: async ({ page }, use) => {
        await use(new StatusCodesPage(page));
    }
});

export {expect} from '@playwright/test';
