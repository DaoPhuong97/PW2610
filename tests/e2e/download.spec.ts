import { test, expect } from '../../fixtures/heroku.fixture';
import { existsSync } from 'node:fs';

test("verify able to download a file", async ({ downloadPage }) => {
    await downloadPage.open();

    const { suggestedFilename, filePath } = await downloadPage.downloadFile('sample.json', 'downloads');

    expect(suggestedFilename).toBe('sample.json');
    expect(existsSync(filePath)).toBeTruthy();
})
