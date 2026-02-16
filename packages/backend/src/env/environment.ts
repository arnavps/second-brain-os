import { z } from 'zod';

const EnvSchema = z.object({
    NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
    PORT: z.coerce.number().default(3000),
    SUPABASE_URL: z.string().url(),
    SUPABASE_ANON_KEY: z.string(),
    DB_HOST: z.string().default('localhost'),
    DB_PORT: z.coerce.number().default(5432),
    DB_NAME: z.string().default('second_brain_os'),
    DB_USER: z.string().default('postgres'),
    DB_PASSWORD: z.string().default(''),
    JWT_SECRET: z.string().min(32, 'JWT secret must be at least 32 characters'),
});

export type Environment = z.infer<typeof EnvSchema>;

let environment: Environment;

try {
    environment = EnvSchema.parse(process.env);
} catch (error) {
    if (error instanceof z.ZodError) {
        console.error('❌ Invalid environment variables:');
        error.errors.forEach((issue) => {
            console.error(`  - ${issue.path.join('.')}: ${issue.message}`);
        });
        process.exit(1);
    }
    throw error;
}

export default environment;