// Environment & Config
import 'dotenv/config';
import http from 'http';
import app from './app/app.js';
import { env_config } from './config/settings/env.js';
import { app_error } from './utils/tools/error.js';
import { graceful_shutdown } from './middleware/server/shutdown.js';
import { NODE_ENV_STATUS } from './lib/constant/d-constant.js';

// PORT + ENV VALIDATION
const environment = env_config.current_env ?? NODE_ENV_STATUS.DEV;
const rawPort = env_config.port;
const FALLBACK_PORT = 4001;

const PORT = Number(rawPort) || FALLBACK_PORT;

// Validate PORT is numeric
if (!Number.isInteger(PORT)) {
  throw app_error.internal_server_error('PORT must be a valid integer.');
}

// Validate allowed port range (1024+ for non-root)
if (PORT < 1024 || PORT > 65535) {
  throw app_error.internal_server_error('PORT must be between 1024 and 65535.');
}

if (!rawPort) {
  console.warn(
    `⚠️  No PORT found in .env. Using fallback port ${FALLBACK_PORT}`
  );
}

// Set Name For Process Manager Visibility
process.title = `U-KNOW_${environment}`.toUpperCase();

// GLOBAL ERROR HANDLERS
// Fatal error → crash (this is correct)
process.on('uncaughtException', (err: Error) => {
  console.error({
    event: 'UNCAUGHT_EXCEPTION',
    message: err.message,
    stack: err.stack,
    severity: 'CRITICAL',
  });

  console.error('❌ Uncaught Exception → Exiting process...');
  process.exit(1);
});

// Unhandled promise rejection → log but do NOT crash
process.on('unhandledRejection', (reason: unknown, promise) => {
  console.error({
    event: 'UNHANDLED_REJECTION',
    reason: reason instanceof Error ? reason.message : String(reason),
    stack: reason instanceof Error ? reason.stack : null,
    severity: 'HIGH',
    promise,
  });

  console.error('⚠️ Unhandled Rejection:', reason);
});

// CREATE HTTP SERVER
const server = http.createServer(app);

// START SERVER
export const start_server = async (): Promise<void> => {
  try {
    server.listen(PORT, '0.0.0.0', () => {
      const startupMessage = `🚀 Server (PID: ${process.pid}) is live → http://localhost:${PORT}`;

      const infoPayload = {
        event: 'SERVER_START',
        message: startupMessage,
        pid: process.pid,
        environment,
        host: process.env.HOST || '0.0.0.0',
        port: PORT,
      };

      console.info(infoPayload);
      console.log(startupMessage);
    });
  } catch (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
};

// SERVER TIMEOUT CONFIG
server.keepAliveTimeout = 65_000; // prevents load balancer disconnects
server.headersTimeout = 66_000;   // must be > keepAliveTimeout

// GRACEFUL SHUTDOWN SIGNALS
['SIGINT', 'SIGTERM'].forEach((signal) => {
  process.on(signal, () => graceful_shutdown(signal as NodeJS.Signals, server));
});

// BOOTSTRAP APPLICATION
start_server();
