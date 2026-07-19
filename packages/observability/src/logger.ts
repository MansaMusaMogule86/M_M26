import pino from 'pino';

export function createLogger(service: string) {
  return pino({
    name: service,
    level: process.env.LOG_LEVEL ?? 'info',
    base: { service, environment: process.env.MOGULS_ENV ?? process.env.NODE_ENV ?? 'development' },
    redact: {
      paths: ['req.headers.authorization', '*.apiKey', '*.token', '*.secret', '*.password'],
      censor: '[REDACTED]',
    },
  });
}
