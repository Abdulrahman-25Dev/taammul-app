import { defineConfig } from "drizzle-kit";

export default defineConfig({
  schema: "./src/lib/db/schema.ts",
  out: "./src/lib/db/migrations/generated",
  dialect: "sqlite",
  driver: "expo",
});
