
import winston from 'winston';
import { config } from '../config/env.js';

const { combine, timestamp, json, colorize, printf } = winston.format;

const logFormat = printf(({ level, message, timestamp, ...metadata }) => {
    return `${timestamp} [${level}]: ${message} ${Object.keys(metadata).length ? JSON.stringify(metadata) : ''}`;
});

export const logger = winston.createLogger({
    level: config.NODE_ENV === 'development' ? 'debug' : 'info',
    format: combine(
        timestamp(),
        config.NODE_ENV === 'development' ? combine(colorize(), logFormat) : json()
    ),
    transports: [
        new winston.transports.Console(),
        // Add file transports here if needed later
    ],
});
