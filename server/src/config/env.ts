import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.string().transform((val) => parseInt(val, 10)).default('5000'),
  CLIENT_URL: z.string().url().default('http://localhost:5173'),
  
  MONGODB_URI: z.string().default('mongodb://localhost:27017/recruitai'),
  REDIS_URL: z.string().optional(),

  JWT_ACCESS_SECRET: z.string().min(8),
  JWT_REFRESH_SECRET: z.string().min(8),
  JWT_ACCESS_EXPIRY: z.string().default('15m'),
  JWT_REFRESH_EXPIRY: z.string().default('7d'),
  JWT_INVITATION_PRIVATE_KEY: z.string().default('mock-private-key'),
  JWT_INVITATION_PUBLIC_KEY: z.string().default('mock-public-key'),

  AES_ENCRYPTION_KEY: z.string().length(32, { message: 'AES_ENCRYPTION_KEY must be exactly 32 hex characters' }),
  AES_ENCRYPTION_IV: z.string().length(16, { message: 'AES_ENCRYPTION_IV must be exactly 16 hex characters' }),

  OPENAI_API_KEY: z.string().default('mock-key'),
  OPENAI_MODEL: z.string().default('gpt-4o'),

  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.string().transform((val) => val ? parseInt(val, 10) : 587).default('587'),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  FROM_EMAIL: z.string().email().default('noreply@recruitai.com'),
  FROM_NAME: z.string().default('Recruit AI'),

  FONOSTER_PROJECT_ID: z.string().optional(),
  FONOSTER_ACCESS_KEY_ID: z.string().optional(),
  FONOSTER_ACCESS_KEY_SECRET: z.string().optional(),
  FONOSTER_API_ENDPOINT: z.string().optional(),

  CHATTERBOX_HF_SPACE: z.string().default('ResembleAI/Chatterbox'),
  CHATTERBOX_EXAGGERATION: z.string().default('0.5'),
  CHATTERBOX_TEMPERATURE: z.string().default('0.8'),
  CHATTERBOX_CFGW: z.string().default('0.5'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.format());
  process.exit(1);
}

export const env = parsed.data;
export type EnvType = z.infer<typeof envSchema>;
