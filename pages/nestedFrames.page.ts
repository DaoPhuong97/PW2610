import {Page, Locator} from '@playwright/test';

export class NestedFramesPage {
    readonly leftFrameBody: Locator;
    readonly middleFrameBody: Locator;
    readonly rightFrameBody: Locator;
    readonly bottomFrameBody: Locator;

    constructor(private page: Page) {
        this.page = page;
        const topFrame = page.frameLocator("[name='frame-top']");
        this.leftFrameBody = topFrame.frameLocator("[name='frame-left']").locator('body');
        this.middleFrameBody = topFrame.frameLocator("[name='frame-middle']").locator('body');
        this.rightFrameBody = topFrame.frameLocator("[name='frame-right']").locator('body');
        this.bottomFrameBody = page.frameLocator("[name='frame-bottom']").locator('body');
    }

    async open(): Promise<void> {
        await this.page.goto('https://the-internet.herokuapp.com/nested_frames');
    }
}
