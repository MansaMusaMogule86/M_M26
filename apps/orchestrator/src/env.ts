import { z } from 'zod';
const schema = z.object({
  PORT: z.coerce.number().default(4000),
  HOST: z.string().default('0.0.0.0'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  MISSION_QUEUE_NAME: z.string().default('moguls-missions'),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
});
export const env = schema.parse(process.env);
