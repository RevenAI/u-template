import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import { randomBytes } from 'crypto';
import { Request, Response, NextFunction } from 'express';
import { env_config as config } from '../../config/settings/env.js';

const { is_dev_mode, is_prod_mode } = config;

// Type definition for CSP directives
type csp_directives = {
  'default-src': string[];
  'script-src': string[];
  'style-src': string[];
  'img-src': string[];
  'media-src': string[];
  'connect-src': string[];
  'font-src': string[];
  'frame-src': string[];
  'object-src': string[];
  'worker-src': string[];
  'form-action': string[];
  'base-uri': string[];
  'report-uri'?: string[]; // Optional property
  'report-to'?: string[];  // Optional property
};

// Conditional CSP directives generator
const getSecurityDirectives = (): csp_directives => {
  const base_directives: csp_directives = {
    ...helmet.contentSecurityPolicy.getDefaultDirectives(),
    'default-src': ["'self'"],
    'script-src': [
      "'self'",
      'cdn.example.com',
      'res.cloudinary.com',
      ...(is_prod_mode ? [] : ["'unsafe-inline'", "'unsafe-eval'"])
    ],
    'style-src': [
      "'self'",
      'fonts.googleapis.com',
      ...(is_prod_mode ? [] : ["'unsafe-inline'"])
    ],
    'img-src': [
      "'self'",
      'data:',
      'res.cloudinary.com',
      'cdn.example.com'
    ],
    'media-src': [
      "'self'",
      'data:',
      'res.cloudinary.com'
    ],
    'connect-src': [
      "'self'",
      'api.example.com',
      'res.cloudinary.com'
    ],
    'font-src': [
      "'self'",
      'fonts.gstatic.com'
    ],
    'frame-src': ["'none'"],
    'object-src': ["'none'"],
    'worker-src': ["'self'"],
    'form-action': ["'self'"],
    'base-uri': ["'self'"]
  };

  // Production-specific enhancements
  if (is_prod_mode) {
    // Remove any unsafe directives that might have been added by getDefaultDirectives
    base_directives['script-src'] = base_directives['script-src'].filter(
      (src: string) => !["'unsafe-inline'", "'unsafe-eval'"].includes(src)
    );
    base_directives['style-src'] = base_directives['style-src'].filter(
      (src: string) => src !== "'unsafe-inline'"
    );

    // Add reporting endpoint for CSP violations if configured
    // if (config.csp.cspReportUri) {
    //   base_directives['report-uri'] = [config.csp.cspReportUri];
    //   // Modern browsers support report-to (optional)
    //   if (config.csp.cspReportGroup) {
    //     base_directives['report-to'] = [config.csp.cspReportGroup];
    //   }
    // }

  }

  return base_directives;
};

// Enhanced security headers with environment-aware CSP
const security_headers = helmet({
  contentSecurityPolicy: {
    directives: getSecurityDirectives(),
    reportOnly: false // Set to true initially to monitor violations
  },
  crossOriginEmbedderPolicy: true,
  crossOriginOpenerPolicy: { policy: 'same-origin' },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  dnsPrefetchControl: { allow: false },
  frameguard: { action: 'deny' },
  hidePoweredBy: true,
  hsts: { 
    maxAge: 63072000, // 2 years
    includeSubDomains: true, 
    preload: true 
  },
  ieNoOpen: true,
  noSniff: true,
  originAgentCluster: true,
  permittedCrossDomainPolicies: { permittedPolicies: 'none' },
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  xssFilter: true
});

// Rate limiting with enhanced options
const api_limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: is_prod_mode ? 100 : 1000, // Stricter limits in production
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    status: 'error',
    message: 'Too many requests from this IP, please try again later',
  },
  skip: (req: Request) => {
    return req.path === config.healthCheck?.healthCheckPath;
  },
});

// Nonce middleware for production (optional)
const nonce_middleware = (req: Request, res: Response, next: NextFunction) => {
  if (is_prod_mode) {
    res.locals.cspNonce = randomBytes(16).toString('base64');
  }
  next();
};

// Combine all security middleware
const security_middleware = [
  nonce_middleware,
  security_headers, 
  api_limiter
];

export default security_middleware;