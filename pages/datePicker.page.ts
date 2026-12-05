import {Page, Locator} from '@playwright/test';

export class DatePickerPage {
    readonly trigger: Locator;

    constructor(private page: Page) {
        this.page = page;
        this.trigger = page.getByTestId('date-custom-trigger');
    }

    async open(): Promise<void> {
        await this.page.goto('https://qa-demo-site-ten.vercel.app/elements/date-picker');
    }

    async selectDateDaysFromToday(daysFromToday: number): Promise<string> {
        await this.trigger.click();

        const date = new Date();
        date.setDate(date.getDate() + daysFromToday);
        const day = date.getDate();
        const weekday = date.toLocaleString('en-US', { weekday: 'long' });
        const month = date.toLocaleString('en-US', { month: 'long' });
        const year = date.getFullYear();
        const ordinalSuffixes: Record<string, string> = {
            one: 'st',
            two: 'nd',
            few: 'rd',
            other: 'th',
        };
        const suffix = ordinalSuffixes[new Intl.PluralRules('en-US', { type: 'ordinal' }).select(day)];
        const dateButtonName = `${weekday}, ${month} ${day}${suffix},`;
        const formattedDate = `${month} ${day}${suffix}, ${year}`;

        await this.page.getByRole('button', { name: dateButtonName }).click();

        return formattedDate;
    }
}
