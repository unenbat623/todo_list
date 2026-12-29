declare module "cloudflare:workers" {
  import type { D1Database, RateLimit } from "@cloudflare/workers-types";
  export const env: { DB: D1Database; AUTH_LIMIT: RateLimit };
}
