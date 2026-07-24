import { By } from 'selenium-webdriver';
import { BasePage } from './BasePage.js';

export class LoginPage extends BasePage {
    private emailInput = By.css('input[type="email"]');
    private passwordInput = By.css('input[type="password"]');
    private loginButton = By.css('button[type="submit"]');
    private registerLink = By.css('a[href="/register"]');

    async login(email: string, pass: string) {
        await this.type(this.emailInput, email);
        await this.type(this.passwordInput, pass);
        await this.click(this.loginButton);
    }

    async goToRegister() {
        await this.click(this.registerLink);
    }
}
