import {Page, Locator} from '@playwright/test';

export class CheckboxesPage {
    readonly checkbox1: Locator;
    readonly checkbox2: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.checkbox1 = page.getByRole('checkbox').first();
        this.checkbox2 = page.getByRole('checkbox').nth(1);
    }

    async open(): Promise<void> {
        await this.page.goto('https://the-internet.herokuapp.com/checkboxes');
    }

    async checkAll(): Promise<void> {
        await this.checkbox1.check();
        await this.checkbox2.check();
    }
}
