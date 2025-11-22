import express, {
  Application,
  Router,
  Request,
  Response,
  NextFunction
} from 'express';

import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import compression from 'compression';
import security_middleware from '../utils/tools/security.js';
import cors_config from '../config/cors/cors-config.js';
import { connect_default_database } from '../config/db/db-manager.js';
import { env_config } from '../config/settings/env.js';
import mongoose from 'mongoose';

// Environment flags
const { is_dev_mode, is_prod_mode, is_test_mode } = env_config;

// Route Type
type AppRoute = {
  path: string;
  router: Router;
};

// Global Base URL for all APIs
const BASE_URL = '/api/v1';

// Express App Instance
const app: Application = express();

// SECURITY MIDDLEWARES (MUST COME FIRST)
app.use(security_middleware);
app.use(cors_config);
app.use(compression());

// REQUEST LOGGING
if (is_dev_mode) {
  app.use(morgan('dev'));
}

// BODY PARSERS
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// SERVER HEALTH ENDPOINT
app.get(`${BASE_URL}/server_health`, (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    statusCode: 200,
    message: 'Server is alive 🩵',
    data: []
  });
});

// DATABASE CONNECTION (Default / Master DB)
connect_default_database()
  .then(() => {
    console.log('✅ Connected to the default database');
  })
  .catch((err: unknown) => {
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(`❌ Failed to connect to default database: ${errorMessage}`);
    process.exit(1);
  });

// ROOT ROUTE
app.get('/', (_req: Request, res: Response) => {
  res.status(200).send('🟢 PiCliq Backend is running');
});

// APPLICATION ROUTES (DEFAULT)
const defaultAppRoutes: AppRoute[] = [
  // { path: API_ROUTES.APP_SETTINGS_FULL, router: applicationSettingsRouter }
];

// Attach default routes
defaultAppRoutes.forEach(({ path, router }) => {
  app.use(path, router);
});

// DB CONNECTION STATE MONITORING
const db_state_interval = is_prod_mode ? 10 * 60 * 1000 : 60 * 1000;

setInterval(() => {
  console.debug('[DB Connections]', {
    total: mongoose.connections.length,
    states: mongoose.connections.map(c => ({
      name: c?.name || c?.db?.databaseName || 'unknown',
      host: c.host,
      readyState: c.readyState
    }))
  });
}, db_state_interval);

// EXPORT APP
export default app;
