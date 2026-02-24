const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch();
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    console.log("Navigating to login...");
    await page.goto('http://localhost:3000/en/auth/login');
    await page.fill('input[type="email"]', 'admin@kognith.com');
    await page.fill('input[type="password"]', 'admintest123');
    await page.click('button[type="submit"]');

    await page.waitForURL('**/dashboard');
    console.log("On dashboard.");
    await page.waitForTimeout(2000);

    // Look for the Chat FAB (it's the only large black circular button matching this class pattern)
    console.log("Clicking Chat Widget FAB...");
    await page.click('button.bg-\\[\\#2D2D2D\\].rounded-full.z-50');
    await page.waitForTimeout(1000);

    // Capture screenshot of the chat window open (showing thread list)
    console.log("Taking screenshot...");
    await page.screenshot({ path: '/Users/ankitchawla/.gemini/antigravity/brain/36d197bb-6462-464d-ad2e-0ad6503fe613/chat_widget_open_1771676000.png' });

    console.log("Done.");
    await browser.close();
})();
