import dotenv from 'dotenv';
dotenv.config();

export const config = {
    baseUrl: process.env.BASE_URL || 'http://localhost:5173',
    browser: process.env.BROWSER || 'chrome',
    headless: process.env.HEADLESS !== 'false',
    timeout: 30000,
    reportDir: './automation/reports',
    screenshotDir: './automation/screenshots',
    logDir: './automation/logs'
};
