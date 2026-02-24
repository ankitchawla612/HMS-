const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    console.log("Navigating to dashboard...");
    await page.goto('http://localhost:3000/en/dashboard');

    // Wait for dashboard Navigation
    console.log("Waiting for dashboard to stabilize...");
    await page.waitForTimeout(3000);

    // Navigate to Settings
    console.log("Navigating to settings...");
    await page.goto('http://localhost:3000/en/settings');
    await page.waitForTimeout(3000);

    // Click the Branding tab
    console.log("Clicking Branding tab...");
    await page.getByText('Branding & Appearance').click();
    await page.waitForTimeout(1000);

    // Capture screenshot
    console.log("Taking screenshot...");
    await page.screenshot({ path: '/Users/ankitchawla/.gemini/antigravity/brain/36d197bb-6462-464d-ad2e-0ad6503fe613/branding_settings_1771676800.png' });

    console.log("Done.");
    await browser.close();
})();
