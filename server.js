// server.js
import { config } from "dotenv";
import winston from 'winston';
import app from './bootstrap/app.js';
import 'reflect-metadata';

config({ quiet: true });
// Load env vars
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '0.0.0.0';
const NODE_ENV = process.env.NODE_ENV || 'development';

// Winston logger
const logger = winston.createLogger({
  level: NODE_ENV === 'production' ? 'info' : 'debug',
  format: winston.format.combine(
    winston.format.timestamp(),
    winston.format.json()
  ),
  transports: [new winston.transports.Console()],
});

// Start server
app.listen(PORT, HOST, () => {
  logger.info(`🚀 Server running at http://${HOST}:${PORT} in ${NODE_ENV} mode`);
});
