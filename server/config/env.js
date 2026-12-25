
const requiredEnvVars = [
  'MONGO_URI',
  'JWT_SECRET',
  'SCANNER_WORKER_URL',
  'SCANNER_WORKER_TOKEN',
];

for (const key of requiredEnvVars) {
  if (!process.env[key]) {
    throw new Error(`Missing required environment variable: ${key}`);
  }
}

module.exports = {
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  SCANNER_WORKER_URL: process.env.SCANNER_WORKER_URL,
  SCANNER_WORKER_TOKEN: process.env.SCANNER_WORKER_TOKEN,
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:3000',
  NODE_ENV: process.env.NODE_ENV || 'development',
  COOKIE_SECURE: process.env.COOKIE_SECURE === 'true' ? true : process.env.COOKIE_SECURE === 'false' ? false : (process.env.NODE_ENV || 'development') === 'production',
};
