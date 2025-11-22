import { Request, Response, NextFunction } from "express";
import allowed_origins from "./allowed-origins.js"; 
import { env_config as config } from "../settings/env.js"; 

const { is_prod_mode } = config

interface Cors_config {
  ALLOW_METHODS: string;
  ALLOW_HEADERS: string;
  PREFLIGHT_OPTION: string;
  TRUE: string;
  FALSE: string;
  CACHE_TIMEOUT: string;
  PROD_OPTIONS: {
    ALLOW_METHODS: string;
    CACHE_TIMEOUT: string;
  };
}

const CONFIG: Cors_config = {
  ALLOW_METHODS: "GET, POST, PUT, PATCH, DELETE, OPTIONS",
  ALLOW_HEADERS: [
    "Content-Type",
    "Authorization",
    "X-Business-Id",
    "X-Slug-Key",
    "x-user-role",
    "x-file-quota-enabled",
    "x-file-quota-maxfiles",
    "x-file-quota-maxstoragemb",
  ].join(", "),
  PREFLIGHT_OPTION: "OPTIONS",
  TRUE: "true",
  FALSE: "false",
  CACHE_TIMEOUT: "3600",
  PROD_OPTIONS: {
    ALLOW_METHODS: "GET, POST, OPTIONS",
    CACHE_TIMEOUT: "1800",
  },
};

const cors_config = (req: Request, res: Response, next: NextFunction): void => {
  const origin = req.headers.origin;

  const methods = is_prod_mode
    ? CONFIG.PROD_OPTIONS.ALLOW_METHODS
    : CONFIG.ALLOW_METHODS;
  const maxAge = is_prod_mode
    ? CONFIG.PROD_OPTIONS.CACHE_TIMEOUT
    : CONFIG.CACHE_TIMEOUT;

  // Core CORS headers
  res.setHeader("Access-Control-Allow-Credentials", CONFIG.TRUE);
  res.setHeader("Access-Control-Allow-Methods", methods);
  res.setHeader("Access-Control-Allow-Headers", CONFIG.ALLOW_HEADERS);
  res.setHeader("Access-Control-Max-Age", maxAge);

  // Exposed headers (visible to frontend JS)
  const exposedHeaders = [
    "X-Authenticated-User",
    "X-Auth-Model",
    "X-Token-Expiry",
    "X-Business-Id",
    "X-Slug-Key",
    "X-User-Role",
    "X-File-Quota-Enabled",
    "X-File-Quota-MaxFiles",
    "X-File-Quota-MaxStorageMB",
    "Retry-After",
    "X-RateLimit-Limit",
    "X-RateLimit-Remaining",
    "X-RateLimit-Reset",
  ];

  if (!is_prod_mode) {
    exposedHeaders.push("X-Debug-Info", "X-Request-ID");
  }

  res.setHeader("Access-Control-Expose-Headers", exposedHeaders.join(", "));

  // Origin validation
  if (origin && allowed_origins.includes(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  } else if (origin && !is_prod_mode) {
    console.warn("⚠️ Allowing non-whitelisted origin in dev:", origin);
    res.setHeader("Access-Control-Allow-Origin", origin);
  } else if (origin) {
    // In production, we can log invalid origin attempts
    // to a monitoring system
    console.warn("🚫 Blocked invalid CORS origin:", origin);
  }

   // Handle preflight requests
  if (req.method === CONFIG.PREFLIGHT_OPTION) {
    res.status(204).end();
    return; // Explicit return to ensure we don't call next()
  }

  next();
};

export default cors_config;
