import { 
    IAppEnvConfig, 
    EnvironmentMode,
    IServer,
    IEnvModeKey,
    IClientConfig,
    IDatabaseConnectionConfig,
    IHealthCheck,
} from "../../types/env/env.type.js"
import { safe_parse_int } from "../../utils/parser/parse.helper.js"
import { NODE_ENV_STATUS as NS } from "../../lib/constant/d-constant.js"

// -----------------------------------------
// IMPLEMENTATION
// -----------------------------------------

class AppEnvConfig implements IAppEnvConfig {
  // ---------------------------------------
  // RAW ENVIRONMENT VALUES
  // ---------------------------------------
  readonly node_env: EnvironmentMode =
    (process.env.NODE_ENV as EnvironmentMode) || NS.DEV

  readonly port = safe_parse_int(process.env.PORT, 3501)
  readonly host = process.env.HOST || "localhost"

  //server
  readonly server: IServer = {
    shutdown_timeout: safe_parse_int(process.env.SHUTDOWN_TIMEOUT, 5000),
  }

  // ---------------------------------------
  // ENV MODE KEYS
  // ---------------------------------------
  readonly env_mode_key: IEnvModeKey = {
    dev: process.env.DEV_MODE_KEY ?? "",
    prod: process.env.PROD_MODE_KEY ?? "",
    test: process.env.TEST_MODE_KEY ?? "",
  }

  // ---------------------------------------
  // CLIENT CONFIG
  // ---------------------------------------
  readonly client: IClientConfig = {
    frontend_url: process.env.FRONTEND_URL ?? "http://localhost",
  }

  // ---------------------------------------
  // DATABASE CONFIG
  // ---------------------------------------
  readonly db_connection: IDatabaseConnectionConfig = {
    max_pool_size: safe_parse_int(process.env.DB_MAX_POOL_SIZE, 10),
    min_pool_size: safe_parse_int(process.env.DB_MIN_POOL_SIZE, 1),

    connect_timeout_ms: safe_parse_int(process.env.DB_CONNECT_TIMEOUT, 5000),
    server_selection_timeout_ms: safe_parse_int(
      process.env.DB_SERVER_TIMEOUT,
      5000
    ),
    socket_timeout_ms: safe_parse_int(process.env.DB_SOCKET_TIMEOUT, 30000),
    max_idle_time_ms: safe_parse_int(process.env.DB_MAX_IDLE_TIME, 30000),

    retry_attempts: safe_parse_int(process.env.DB_RETRY_ATTEMPTS, 3),
    initial_retry_delay: safe_parse_int(process.env.DB_INITIAL_RETRY_DELAY, 1000),
    max_retry_delay: safe_parse_int(process.env.DB_MAX_RETRY_DELAY, 8000),

    heartbeat_frequency_ms: safe_parse_int(process.env.DB_HEARTBEAT_FREQ, 10000),

    app_name: process.env.APP_NAME || "U-Template",
    logo_url: process.env.LOGO_URL || "",

    max_uses: safe_parse_int(process.env.MAX_USE, 100),
    max_lifetime: safe_parse_int(process.env.MAX_LIFE_TIME, 3600000), // 1 hour
    cleanup_interval: safe_parse_int(
      process.env.CONNECTION_CLEANUP_INTERVAL,
      300000
    ), // 5 minutes

    system_db_uri: process.env.SYSTEM_DB_URI || undefined,
    system_db_uri_driver_config:
      process.env.SYSTEM_DB_URI_DRIVER_CONFIG || undefined,
    system_db_name: process.env.SYSTEM_DB_NAME || undefined,

    model_cache_ttl: safe_parse_int(process.env.MODEL_CACHE_TTL, 86400),
    db_conn_retry_delay: safe_parse_int(
      process.env.DB_CONNECTION_RETRY_DELAY,
      100
    ),
    model_max_cache_size_in_memory: safe_parse_int(
      process.env.MAX_CACHE_SIZE,
      1000
    ),
  }

  readonly healthCheck: IHealthCheck = {
    interval: safe_parse_int(process.env.HEALTH_CHECK_INTERVAL, 60000),
    timeout: safe_parse_int(process.env.HEALTH_CHECK_TIMEOUT, 5000),
    healthCheckPath: process.env.HEALTH_CHECK_PATH || '/health',
    statusCheckPath: process.env.HEALTH_STATUS_PATH || '/status',
    threshold: safe_parse_int(process.env.HEALTH_CHECK_THRESHOLD, 3),
  }

  // ---------------------------------------
  // ENV MODE HELPERS
  // ---------------------------------------
  readonly is_dev_mode = this.node_env === NS.DEV
  readonly is_prod_mode = this.node_env === NS.PROD
  readonly is_test_mode = this.node_env === NS.TEST

  readonly current_env: EnvironmentMode = this.node_env
}

// Export singleton instance
export const env_config = new AppEnvConfig()
//export default new AppEnvConfig()
