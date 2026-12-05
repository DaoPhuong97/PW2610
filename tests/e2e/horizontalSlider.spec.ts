import {test, expect} from '../../fixtures/heroku.fixture';

test('change range slider value', async ({ horizontalSliderPage }) => {
    // Go to the horizontal slider page
    await horizontalSliderPage.open();

    // Get the initial value of the slider
    await horizontalSliderPage.setSliderValue(3.5);
    const sliderValue = await horizontalSliderPage.getSliderValue();
    expect(sliderValue).toBe(3.5);
})
