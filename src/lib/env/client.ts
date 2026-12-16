import { z } from "zod";

/**
 * Browser-visible environment. Only `NEXT_PUBLIC_*` variables belong here.
 * Values are read as literal `process.env.NAME` references so Next can inline
 * them into the client bundle.
 */
const optionalUrl = z.preprocess(
  (value) => (value === "" ? undefined : value),
  z.url().optional(),
);

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: optionalUrl,
});

const parsed = clientSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!parsed.success) {
  const details = parsed.error.issues
    .map((issue) => `${issue.path.join(".") || "environment"}: ${issue.message}`)
    .join("\n");
  throw new Error(`Invalid public environment variables:\n${details}`);
}

export const clientEnv = parsed.data;
