import {Page, Locator} from '@playwright/test';

export class DemoDropdownPage {
    readonly multipleDropdown: Locator;
    readonly customTrigger: Locator;
    readonly nativeDisabledOption: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.multipleDropdown = page.getByTestId('dropdown-multiple');
        this.customTrigger = page.getByTestId('dropdown-custom-trigger');
        this.nativeDisabledOption = page
            .getByTestId('dropdown-native')
            .getByRole('option')
            .filter({ hasText: 'Remix (disabled)' });
    }

    async open(): Promise<void> {
        await this.page.goto('https://qa-demo-site-ten.vercel.app/elements/dropdown');
    }

    async selectMultipleOptions(labels: string[]): Promise<void> {
        await this.multipleDropdown.selectOption(labels);
    }

    async selectCustomOption(optionText: string): Promise<void> {
        await this.customTrigger.click();
        await this.page.getByText(optionText, { exact: true }).click();
    }
}
