import { defineConfig } from "drizzle-kit";
import path from "path";

const dbPath = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'taskflow.db');

export default defineConfig({
  out: "./migrations",
  schema: "./shared/schema.ts",
  dialect: "sqlite",
  dbCredentials: {
    url: dbPath,
  },
});