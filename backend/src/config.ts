import dotenv from 'dotenv';
import path from 'path';
import { z } from 'zod';

// Load .env from workspace root (current working directory) or backend folder
dotenv.config({ path: path.resolve(process.cwd(), '.env') });
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const ConfigSchema = z.object({
  PORT: z.coerce.number().default(5000),
  DATABASE_URL: z.string().default('jobs.sqlite'),
  MAX_RETRIES: z.coerce.number().default(3),
  INITIAL_BACKOFF: z.coerce.number().default(1000),
  REQUEST_TIMEOUT: z.coerce.number().default(5000),
  CACHE_TTL: z.coerce.number().default(3600000), // 1 hour
  CIRCUIT_BREAKER_FAILURES: z.coerce.number().default(3),
  CIRCUIT_BREAKER_COOLDOWN: z.coerce.number().default(60000), // 1 minute
  INGESTION_DISABLED: z.preprocess(
    (val) => val === 'true' || val === true,
    z.boolean()
  ).default(false)
});

const parsed = ConfigSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const config = parsed.data;

// Resolve database path relative to workspace or keep absolute
export const getDatabasePath = () => {
  if (path.isAbsolute(config.DATABASE_URL)) {
    return config.DATABASE_URL;
  }
  return path.resolve(process.cwd(), config.DATABASE_URL);
};
