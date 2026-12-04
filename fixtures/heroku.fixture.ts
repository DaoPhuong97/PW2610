import {test as base, expect} from '@playwright/test';
import {LoginPage} from '../pages/login.page';
import { TablePage } from '../pages/table.page';
import { HorizontalSliderPage } from '../pages/horizontalSlider.page';

type HerokuFixtures = {
    loginPage: LoginPage,
    tablePage: TablePage,
    horizontalSliderPage: HorizontalSliderPage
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
    }
});

export {expect} from '@playwright/test';
