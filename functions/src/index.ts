/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Export functions from their respective files.
export * from "./generators"; // This file now contains all callable and HTTP functions.

// Note: The previous implementation with a single Express app has been refactored
// into separate, dedicated Cloud Functions in `config.ts` for better clarity and management.
// This file now serves as the main entry point for exporting all functions.
