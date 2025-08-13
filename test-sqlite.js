#!/usr/bin/env node

// Simple test for SQLite configuration
process.env.DB_TYPE = 'sqlite';
process.env.NODE_ENV = 'development';

console.log('Testing SQLite database configuration...');
console.log('DB_TYPE:', process.env.DB_TYPE);

import { spawn } from 'child_process';

// Test if the server can start with SQLite
const serverProcess = spawn('tsx', ['server/index.ts'], {
  env: { ...process.env, DB_TYPE: 'sqlite' },
  stdio: 'pipe'
});

let output = '';
let hasStarted = false;

serverProcess.stdout.on('data', (data) => {
  const text = data.toString();
  output += text;
  console.log(text.trim());
  
  if (text.includes('Connected to SQLite database') || text.includes('serving on port')) {
    hasStarted = true;
    console.log('\n✅ SQLite configuration test passed!');
    serverProcess.kill();
    process.exit(0);
  }
});

serverProcess.stderr.on('data', (data) => {
  const text = data.toString();
  console.error('Error:', text.trim());
});

serverProcess.on('close', (code) => {
  if (!hasStarted && code !== 0) {
    console.error('\n❌ SQLite configuration test failed');
    console.error('Exit code:', code);
    process.exit(1);
  }
});

// Timeout after 30 seconds
setTimeout(() => {
  if (!hasStarted) {
    console.error('\n⏰ Test timeout - SQLite configuration may have issues');
    serverProcess.kill();
    process.exit(1);
  }
}, 30000);