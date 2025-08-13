#!/usr/bin/env node

// Start the application with SQLite database
process.env.DB_TYPE = 'sqlite';
process.env.NODE_ENV = process.env.NODE_ENV || 'development';

import { execSync } from 'child_process';

console.log('Starting TaskFlow Pro with SQLite database...');
console.log('Database type:', process.env.DB_TYPE);
console.log('Environment:', process.env.NODE_ENV);

try {
  execSync('tsx server/index.ts', { stdio: 'inherit' });
} catch (error) {
  console.error('Failed to start server:', error.message);
  process.exit(1);
}