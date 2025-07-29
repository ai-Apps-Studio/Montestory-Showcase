/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// This file is the entrypoint for the 'sparky-tuner' Firebase Functions codebase.
// It exports all the functions that should be deployed under this group.

// AI-related functions
export { generateProjectFromPrompt } from './ai';

// Admin-related functions
export { grantAdminRole, revokeAdminRole } from './admin';

// Database seeding functions
export { seedGoldenExamples } from './seed';