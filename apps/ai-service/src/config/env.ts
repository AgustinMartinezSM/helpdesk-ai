import { baseEnvSchema, z } from '@helpdesk-ai/configuration';

export const SERVICE_NAME = 'ai-service';

/** Injection token for the validated, typed environment. */
export const APP_ENV = Symbol('AI_SERVICE_ENV');

/**
 * Model providers this build can select (ADR 0010).
 *
 * `local` is a deterministic keyword-and-template provider: no network, no
 * spend, same input -> same output. It is a real implementation of the
 * provider port, not a mock, and it is labeled as itself everywhere its
 * output appears.
 *
 * Connecting a paid provider adds its id here and its credentials below —
 * required only when that provider is the selected one, so an unused
 * credential never becomes a mandatory variable.
 */
export const AI_PROVIDERS = ['local', 'gemini', 'anthropic'] as const;
export type AiProviderId = (typeof AI_PROVIDERS)[number];

/** Default Gemini model: free of charge on the free tier per
 * https://ai.google.dev/gemini-api/docs/pricing (checked 2026-07-30), and the
 * cheapest stable option for four short structured outputs. */
const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';

/** The cheapest current Claude model, enough for four short answers:
 * https://platform.claude.com/docs/en/about-claude/pricing (checked
 * 2026-12-30). Unlike Gemini, Anthropic has no free tier. */
const DEFAULT_ANTHROPIC_MODEL = 'claude-haiku-5-5';

/** Optional, and blank counts as absent: .env.example ships the names empty,
 * and copying it has to leave a service that starts. */
const optionalKey = z
  .string()
  .optional()
  .transform((value) => value?.trim() || undefined);

/** The credential each remote provider cannot work without. */
const REQUIRED_KEYS = {
  gemini: 'GEMINI_API_KEY',
  anthropic: 'ANTHROPIC_API_KEY',
} as const;

export const aiServiceEnvSchema = baseEnvSchema
  .extend({
    PORT: z.coerce.number().int().min(1).max(65535).default(3009),
    DATABASE_URL: z
      .string()
      .min(1)
      .refine(
        (value) =>
          value.startsWith('postgresql://') || value.startsWith('postgres://'),
        { message: 'must be a PostgreSQL connection URL' },
      ),
    RABBITMQ_URL: z
      .string()
      .min(1)
      .refine(
        (value) => value.startsWith('amqp://') || value.startsWith('amqps://'),
        { message: 'must be an AMQP connection URL' },
      ),
    // Counts AI uses (ADR 0027).
    REDIS_URL: z
      .string()
      .min(1)
      .refine(
        (value) =>
          value.startsWith('redis://') || value.startsWith('rediss://'),
        { message: 'must be a Redis connection URL' },
      ),
    // Reading a whole ticket takes four uses, one per task.
    AI_LIMIT_PER_PERSON_HOUR: z.coerce.number().int().min(1).default(40),
    AI_LIMIT_PER_ORGANIZATION_DAY: z.coerce.number().int().min(1).default(200),
    // Must match auth-service's signing secret: this service only VERIFIES
    // access tokens, it never mints them.
    JWT_ACCESS_SECRET: z.string().min(32, 'must be at least 32 characters'),
    // Ticket content is read from tickets-service with the caller's own token
    // (ADR 0011); there is deliberately no service credential to configure.
    TICKETS_SERVICE_URL: z
      .string()
      .url()
      .default('http://localhost:3004')
      .transform((value) => value.replace(/\/+$/, '')),
    AI_PROVIDER: z.enum(AI_PROVIDERS).default('local'),
    // Each key is required by the superRefine below for its own provider only.
    GEMINI_API_KEY: optionalKey,
    GEMINI_MODEL: z.string().min(1).default(DEFAULT_GEMINI_MODEL),
    ANTHROPIC_API_KEY: optionalKey,
    ANTHROPIC_MODEL: z.string().min(1).default(DEFAULT_ANTHROPIC_MODEL),
  })
  .superRefine((env, ctx) => {
    if (env.AI_PROVIDER === 'local') {
      return;
    }
    const key = REQUIRED_KEYS[env.AI_PROVIDER];
    if (!env[key]) {
      ctx.addIssue({
        code: 'custom',
        path: [key],
        message: `is required when AI_PROVIDER is "${env.AI_PROVIDER}"`,
      });
    }
  });

export type AiServiceEnv = z.infer<typeof aiServiceEnvSchema>;
