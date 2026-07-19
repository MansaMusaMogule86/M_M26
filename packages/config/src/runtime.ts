import { z } from 'zod';

export const runtimeEnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  MOGULS_PUBLIC_URL: z.url().default('http://localhost:3000'),
  MOGULS_API_URL: z.url().default('http://localhost:4000'),
  INTERNAL_SERVICE_TOKEN: z.string().min(32),
  MCP_BEARER_TOKEN: z.string().min(32),
});

export type RuntimeEnv = z.infer<typeof runtimeEnvSchema>;
export function loadRuntimeEnv(source: NodeJS.ProcessEnv = process.env): RuntimeEnv {
  return runtimeEnvSchema.parse(source);
}
