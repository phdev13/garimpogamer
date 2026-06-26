import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import * as schema from './schema';
import path from 'path';

const sqlite = new Database(process.env.DATABASE_URL || 'sqlite.db');

// Enable WAL mode for better performance
sqlite.pragma('journal_mode = WAL');

// We use better-sqlite3 for local dev, but in production we'd use drizzle-orm/d1
export const db = drizzle(sqlite, { schema });

// Auto-run migrations in Node environment
try {
  const migrationsFolder = path.join(process.cwd(), 'src/db/migrations');
  migrate(db, { migrationsFolder });
  console.log('Database migrations completed.');
} catch (error) {
  console.error('Error running migrations on startup:', error);
}
