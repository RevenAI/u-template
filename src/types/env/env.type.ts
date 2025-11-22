// -----------------------------------------
// ENVIRONMENT MODE TYPE
// -----------------------------------------

import { NODE_ENV_STATUS } from "../../lib/constant/d-constant.js"

//export type EnvironmentMode = "development" | "production" | "test"
export type EnvironmentMode = typeof NODE_ENV_STATUS[keyof typeof NODE_ENV_STATUS];

// -----------------------------------------
// INTERFACES
// -----------------------------------------

export interface IEnvModeKey {
  dev: string
  prod: string
  test: string
}

export interface IServer {
    shutdown_timeout: number

}

export interface IClientConfig {
  frontend_url: string
}

export interface IDatabaseConnectionConfig {
  max_pool_size: number
  min_pool_size: number

  connect_timeout_ms: number
  server_selection_timeout_ms: number
  socket_timeout_ms: number
  max_idle_time_ms: number

  retry_attempts: number
  initial_retry_delay: number
  max_retry_delay: number

  heartbeat_frequency_ms: number

  app_name: string
  logo_url: string

  max_uses: number
  max_lifetime: number
  cleanup_interval: number

  system_db_uri?: string
  system_db_uri_driver_config?: string
  system_db_name?: string

  model_cache_ttl: number
  db_conn_retry_delay: number
  model_max_cache_size_in_memory: number
}

export interface IHealthCheck {
    interval: number
    timeout: number
    healthCheckPath: string
    statusCheckPath: string
    threshold: number
}

export interface IAppEnvConfig {
  node_env: EnvironmentMode
  port: number
  host: string

  env_mode_key: IEnvModeKey
  client: IClientConfig
  db_connection: IDatabaseConnectionConfig

  is_dev_mode: boolean
  is_prod_mode: boolean
  is_test_mode: boolean

  current_env: EnvironmentMode
}
