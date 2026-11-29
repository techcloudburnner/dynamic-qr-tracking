
import "dotenv/config";
import { defineConfig } from "drizzle-kit";

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: {
    url: postgresql://neondb_owner:npg_1CTiIn7lhkVH@ep-wandering-morning-be9869rz-pooler.c-9.us-east-2.aws.neon.tech/neondb?sslmode=require&channel_binding=require,
  },
  strict: true,
  verbose: true,
});
