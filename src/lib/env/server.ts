import "server-only";
import { z } from "zod";

/**
 * Server-only environment. Nothing here may be imported by a Client Component.
 * Import this module from server code so an invalid value fails the build.
 */
const optionalUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.url().optional(),
);

const optionalSecret = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.string().min(1).optional(),
);

const serverSchema = z.object({
  COMMERCE_API_URL: optionalUrl,
  COMMERCE_API_TOKEN: optionalSecret,
});

const parsed = serverSchema.safeParse({
  COMMERCE_API_URL: process.env.COMMERCE_API_URL,
  COMMERCE_API_TOKEN: process.env.COMMERCE_API_TOKEN,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid server environment variables:\n${details}`);
}

export const serverEnv = parsed.data;
