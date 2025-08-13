import { Pool, neonConfig } from '@neondatabase/serverless';
import { drizzle as drizzleNeon } from 'drizzle-orm/neon-serverless';
import { drizzle as drizzleSQLite } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import ws from "ws";
import * as schema from "@shared/schema";
import path from 'path';
import fs from 'fs';

// Determine database type from environment
const DB_TYPE = process.env.DB_TYPE || 'postgresql';

let db: ReturnType<typeof drizzleNeon> | ReturnType<typeof drizzleSQLite>;
let pool: Pool | undefined;

if (DB_TYPE === 'sqlite' || DB_TYPE === 'h2') {
  // Use SQLite for local development (simulating H2)
  const dbPath = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'taskflow.db');
  
  // Ensure data directory exists
  const dbDir = path.dirname(dbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
  
  const sqlite = new Database(dbPath);
  sqlite.pragma('journal_mode = WAL'); // Better performance for concurrent access
  
  db = drizzleSQLite(sqlite, { schema });
  console.log(`Connected to SQLite database at: ${dbPath}`);
  
} else {
  // Use PostgreSQL (default)
  neonConfig.webSocketConstructor = ws;
  
  if (!process.env.DATABASE_URL) {
    throw new Error(
      "DATABASE_URL must be set for PostgreSQL. Did you forget to provision a database?",
    );
  }
  
  pool = new Pool({ connectionString: process.env.DATABASE_URL });
  db = drizzleNeon({ client: pool, schema });
  console.log('Connected to PostgreSQL database');
}

export { db, pool };