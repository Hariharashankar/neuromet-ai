import { WebDriver } from 'selenium-webdriver';
import fs from 'fs';
import path from 'path';
import { config } from '../config/config.js';

export class ScreenshotUtil {
    static async takeScreenshot(driver: WebDriver, testName: string): Promise<string> {
        if (!fs.existsSync(config.screenshotDir)) {
            fs.mkdirSync(config.screenshotDir, { recursive: true });
        }
        const fileName = `${testName.replace(/\s+/g, '_')}_${Date.now()}.png`;
        const filePath = path.join(config.screenshotDir, fileName);
        const screenshot = await driver.takeScreenshot();
        fs.writeFileSync(filePath, screenshot, 'base64');
        return filePath;
    }
}
