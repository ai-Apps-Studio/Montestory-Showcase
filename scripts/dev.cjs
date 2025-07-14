/**
 * This script acts as a wrapper for `firebase emulators:start`.
 * It's designed to be called by tools (like Firebase Studio) that might
 * incorrectly pass extra command-line arguments (like --port) that
 * `emulators:start` does not accept.
 *
 * This script simply executes `firebase emulators:start` and ignores
 * any arguments passed to it, preventing "unknown option" errors.
 */
const { spawn } = require('child_process');

console.log('Starting Firebase Emulators via wrapper script...');

// Execute the command, inheriting stdio to see the output in the console.
const child = spawn('firebase', ['emulators:start'], {
  stdio: 'inherit',
  shell: true, // Use shell to ensure 'firebase' is found in the path
});