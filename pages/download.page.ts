import {Page} from '@playwright/test';

type DownloadResult = {
    suggestedFilename: string;
    filePath: string;
}

export class DownloadPage {
    constructor(private page: Page) {
        this.page = page;
    }

    async open(): Promise<void> {
        await this.page.goto('https://the-internet.herokuapp.com/download');
    }

    async downloadFile(fileName: string, targetDir: string): Promise<DownloadResult> {
        const [download] = await Promise.all([
            this.page.waitForEvent('download'),
            this.page.getByRole('link', { name: fileName }).click(),
        ]);

        const suggestedFilename = download.suggestedFilename();
        const filePath = `${targetDir}/${suggestedFilename}`;
        await download.saveAs(filePath);

        return { suggestedFilename, filePath };
    }
}
