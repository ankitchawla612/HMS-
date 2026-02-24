const { chromium } = require('playwright');

(async () => {
    const browser = await chromium.launch();
    // Simulate mobile viewport for this or a cool split screen
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    console.log("Navigating to onboarding...");
    await page.goto('http://localhost:3000/en/onboarding');
    await page.waitForTimeout(2000);

    // Step 1: Welcome
    console.log("Taking screenshot of Welcome Step...");
    await page.screenshot({ path: '/Users/ankitchawla/.gemini/antigravity/brain/36d197bb-6462-464d-ad2e-0ad6503fe613/onboarding_step1_welcome.png' });

    // Click Next
    await page.getByText('Begin Security Provisioning').click();
    await page.waitForTimeout(1000);

    // Step 2: Security
    console.log("Taking screenshot of Security Step...");
    await page.screenshot({ path: '/Users/ankitchawla/.gemini/antigravity/brain/36d197bb-6462-464d-ad2e-0ad6503fe613/onboarding_step2_security.png' });

    // We can't easily auto-advance through the biometric simulator and webcam in playwright without more complex waits,
    // so taking the first two screens is perfect for the walkthrough.

    console.log("Done.");
    await browser.close();
})();
