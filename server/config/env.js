const scanQueueEnabled = process.env.SCAN_QUEUE_ENABLED !== 'false';

const requiredEnvVars = ['MONGO_URI', 'JWT_SECRET'];
if (scanQueueEnabled) {
  requiredEnvVars.push('SCANNER_WORKER_URL', 'SCANNER_WORKER_TOKEN');
}

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

const parsePositiveInt = (value, fallback) => {
  if (value === undefined || value === '') return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : fallback;
};

const parseTrustProxy = (value) => {
  if (value === undefined || value === '' || value === 'false') return false;
  if (value === 'true') return 1;
  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : false;
};

const nodeEnv = process.env.NODE_ENV || 'development';
const cookieSecure =
  process.env.COOKIE_SECURE === 'true'
    ? true
    : process.env.COOKIE_SECURE === 'false'
      ? false
      : nodeEnv === 'production';

module.exports = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  SCAN_QUEUE_ENABLED: scanQueueEnabled,
  SCANNER_WORKER_URL: process.env.SCANNER_WORKER_URL || '',
  SCANNER_WORKER_TOKEN: process.env.SCANNER_WORKER_TOKEN || '',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  NODE_ENV: nodeEnv,
  COOKIE_SECURE: cookieSecure,
  JSON_BODY_LIMIT: process.env.JSON_BODY_LIMIT || '100kb',
  TRUST_PROXY: parseTrustProxy(process.env.TRUST_PROXY),
  RATE_LIMIT_WINDOW_MS: parsePositiveInt(
    process.env.RATE_LIMIT_WINDOW_MS,
    15 * 60 * 1000
  ),
  LOGIN_RATE_LIMIT_MAX: parsePositiveInt(process.env.LOGIN_RATE_LIMIT_MAX, 10),
  REGISTER_RATE_LIMIT_MAX: parsePositiveInt(
    process.env.REGISTER_RATE_LIMIT_MAX,
    5
  ),
  SCAN_RATE_LIMIT_MAX: parsePositiveInt(process.env.SCAN_RATE_LIMIT_MAX, 10),
};
