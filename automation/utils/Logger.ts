import fs from 'fs';
import path from 'path';
import { config } from '../config/config.js';

export class Logger {
    private static logFile = path.join(config.logDir, `execution_${new Date().toISOString().replace(/:/g, '-')}.log`);

    static init() {
        if (!fs.existsSync(config.logDir)) {
            fs.mkdirSync(config.logDir, { recursive: true });
        }
    }

    static info(message: string) {
        this.log('INFO', message);
    }

    static error(message: string, stack?: string) {
        this.log('ERROR', `${message}${stack ? `\n${stack}` : ''}`);
    }

    private static log(level: string, message: string) {
        const timestamp = new Date().toISOString();
        const logMessage = `[${timestamp}] [${level}] ${message}\n`;
        console.log(logMessage.trim());
        fs.appendFileSync(this.logFile, logMessage);
    }
}
