import { Page } from '@playwright/test';
export class HorizontalSliderPage {
    constructor(private page: Page) {
        this.page = page;
    }

    async open(): Promise<void> {
        await this.page.goto('https://the-internet.herokuapp.com/horizontal_slider');
    }

    async setSliderValue(range: number): Promise<void> {
        const slider = this.page.locator('.sliderContainer input');

    var sliderValue = await this.getSliderValue();
    while (sliderValue < range) {
        await slider.press('ArrowRight');
        sliderValue = await this.getSliderValue();
        console.log("Press ArrowRight")
    }
    }

    async getSliderValue(): Promise<number> {
        return Number(await this.page.locator('#range').innerText());
    }

}
