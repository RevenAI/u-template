import mongoose, { Connection, ConnectOptions } from 'mongoose';
import { env_config as config } from '../settings/env.js';

const { db_connection, is_dev_mode, is_prod_mode } = config;

// Constants
const SYSTEM_DB_URI: string | undefined = db_connection.system_db_uri;
const SYSTEM_DB: string | undefined = db_connection.system_db_name;
const SYSTEM_DB_URI_DRIVER_CONFIG: string | undefined = db_connection.system_db_uri_driver_config

// Validate environment
const missing: string[] = [];
if (!SYSTEM_DB_URI) missing.push('SYSTEM_DB_URI');
if (!SYSTEM_DB) missing.push('SYSTEM_DB');
//if (!SYSTEM_DB_URI_DRIVER_CONFIG) missing.push('SYSTEM_DB_URI_DRIVER_CONFIG');

if (missing.length) {
  console.error(`❌ Missing required config(s): ${missing.join(', ')}. Please check your environment variables or config file.`);
  process.exit(1);
}

// Utility: Get ISO timestamp
const get_timestamp = (): string => new Date().toISOString();
const separator: string = '................................';

type LogLevel = 'INFO' | 'ERROR' | 'WARN' | 'SUCCESS';

// Unified Logger
const log_db_event = (message: string, level: LogLevel = 'INFO', error: Error | null = null): void => {
  const timestamp: string = get_timestamp();
  const dbName: string = SYSTEM_DB || 'unknown';
  const logMessage: string = `\n${separator}\n[${timestamp}] [${level}] [Database: ${dbName}] ${message}\n${separator}\n`;

  const colors: Record<LogLevel, string> = {
    INFO: '\x1b[36m',    // Cyan
    ERROR: '\x1b[31m',   // Red
    WARN: '\x1b[33m',    // Yellow
    SUCCESS: '\x1b[32m'  // Green
  };

  const fullMessage: string = error
    ? `${logMessage}\nStack trace: ${error.stack}\n${separator}\n`
    : logMessage;
};

// Connection Event Hooks
const setup_connection_events = (connection: Connection): void => {
  connection.on('connected', () => {
    log_db_event('MongoDB connection successfully established.', 'SUCCESS');
  });

  connection.on('error', (err: Error) => {
    log_db_event(`MongoDB connection error: ${err.message}`, 'ERROR', err);
  });

  connection.on('disconnected', () => {
    log_db_event('MongoDB connection lost.', 'WARN');
  });

  connection.on('reconnected', () => {
    log_db_event('Reconnected to MongoDB successfully.', 'SUCCESS');
  });

  connection.on('close', () => {
    log_db_event('MongoDB connection closed.', 'INFO');
  });
};

// Connect to Default DB
export const connect_default_database = async (): Promise<typeof mongoose> => {
  try {
    const full_uri: string = SYSTEM_DB_URI_DRIVER_CONFIG ?
                   `${SYSTEM_DB_URI}/${SYSTEM_DB}?${SYSTEM_DB_URI_DRIVER_CONFIG}`
                   : `${SYSTEM_DB_URI}/${SYSTEM_DB}`

      //logging
  console.log('[DEFAULT DB URL - connect_default_database]', full_uri);
    
    const options: ConnectOptions = {
      maxPoolSize: db_connection.max_pool_size,
      minPoolSize: db_connection.min_pool_size,
      socketTimeoutMS: db_connection.socket_timeout_ms,
      connectTimeoutMS: db_connection.connect_timeout_ms,
      serverSelectionTimeoutMS: db_connection.server_selection_timeout_ms,
      heartbeatFrequencyMS: db_connection.heartbeat_frequency_ms,
      retryWrites: true,
      retryReads: true,
      appName: db_connection.app_name,
      autoIndex: config.is_prod_mode
    };

    const connection: typeof mongoose = await mongoose.connect(full_uri, options);

    log_db_event(
      `Connected to MongoDB${config.is_dev_mode ? ` at ${full_uri}` : ''}`,
      'SUCCESS'
    );
    
    setup_connection_events(mongoose.connection);
    return connection;
  } catch (err) {
    const error = err as Error;
    log_db_event(`Error connecting to MongoDB: ${error.message}`, 'ERROR', error);
    process.exit(1);
  }
};

// Graceful Shutdown
process.on('SIGINT', async () => {
  try {
    await mongoose.connection.close();
    log_db_event('MongoDB default connection closed due to application termination.', 'INFO');
    process.exit(0);
  } catch (err) {
    const error = err as Error;
    log_db_event('Error closing MongoDB default connection', 'ERROR', error);
    process.exit(1);
  }
});

export const get_default_database = (): Connection => mongoose.connection;

export const disconnect = async (): Promise<void> => {
  await mongoose.connection.close();
};
