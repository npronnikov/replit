#!/usr/bin/env node

// SQLite database management script
import { execSync } from 'child_process';
import path from 'path';

// Set environment for SQLite
process.env.DB_TYPE = 'sqlite';
process.env.SQLITE_DB_PATH = process.env.SQLITE_DB_PATH || path.join(process.cwd(), 'data', 'taskflow.db');

const command = process.argv[2];

if (!command) {
  console.log('Usage: node scripts/db-sqlite.js [push|generate|studio]');
  process.exit(1);
}

try {
  switch (command) {
    case 'push':
      console.log('Pushing SQLite schema...');
      execSync('drizzle-kit push', { stdio: 'inherit' });
      break;
    case 'generate':
      console.log('Generating SQLite migrations...');
      execSync('drizzle-kit generate', { stdio: 'inherit' });
      break;
    case 'studio':
      console.log('Starting Drizzle Studio for SQLite...');
      execSync('drizzle-kit studio', { stdio: 'inherit' });
      break;
    default:
      console.log('Unknown command:', command);
      console.log('Available commands: push, generate, studio');
      process.exit(1);
  }
} catch (error) {
  console.error('Error:', error.message);
  process.exit(1);
}