
import "dotenv/config";
import { z } from "zod";

// Define the required environment variables
const envSchema = z.object({
  PORT: z.coerce.number().default(5000),

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

    ////////////// DB URL for postgrase permanat storage
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),

    //////////////////// Redis host url for temp storage 
  REDIS_HOST: z.string().min(1, "REDIS_HOST is required"),

  REDIS_PORT: z.coerce.number().default(6379),
});

// Validate environment variables
const result = envSchema.safeParse(process.env);

// Stop the application if validation fails
if (!result.success) {
  console.error("Invalid environment variables:");

  console.error(z.prettifyError(result.error));

  process.exit(1);
}

// Export validated configuration
export const env = result.data;
