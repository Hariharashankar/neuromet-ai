import { WebDriver, By, until, WebElement } from 'selenium-webdriver';
import { config } from '../config/config.js';

export class BasePage {
    constructor(protected driver: WebDriver) {}

    async navigateTo(path: string = '') {
        await this.driver.get(`${config.baseUrl}${path}`);
    }

    async findElement(locator: By, timeout: number = config.timeout): Promise<WebElement> {
        await this.driver.wait(until.elementLocated(locator), timeout);
        const element = await this.driver.findElement(locator);
        await this.driver.wait(until.elementIsVisible(element), timeout);
        return element;
    }

    async click(locator: By) {
        const element = await this.findElement(locator);
        await element.click();
    }

    async type(locator: By, text: string) {
        const element = await this.findElement(locator);
        await element.clear();
        await element.sendKeys(text);
    }

    async getText(locator: By): Promise<string> {
        const element = await this.findElement(locator);
        return await element.getText();
    }

    async isElementDisplayed(locator: By): Promise<boolean> {
        try {
            const element = await this.driver.findElement(locator);
            return await element.isDisplayed();
        } catch {
            return false;
        }
    }
}
