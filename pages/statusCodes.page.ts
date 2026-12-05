import {Page} from '@playwright/test';

export class StatusCodesPage {
    constructor(private page: Page) {
        this.page = page;
    }

    async open(): Promise<void> {
        await this.page.goto('https://the-internet.herokuapp.com/status_codes');
    }

    async openStatusCode(code: string): Promise<void> {
        await this.page.getByRole('link', { name: code }).click();
    }

    async goBack(): Promise<void> {
        await this.page.goBack();
    }
}
