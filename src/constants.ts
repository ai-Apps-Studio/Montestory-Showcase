/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// This file is now simplified to only export constants.
// The ComponentTypeDefinition type has been moved to types.ts
// and the React-based renderConfigEditor has been removed as it was part of an older design.

export const AVAILABLE_COMPONENT_TYPES = [
  { id: 'TextSection', name: 'Text Section' },
  { id: 'Image', name: 'Image' },
  { id: 'Quiz', name: 'Quiz' },
];

export const MAX_FREE_PROJECTS = 3;
export const MAX_FREE_AI_GENERATIONS_PER_MONTH = 10;

export const STRIPE_PUBLISHABLE_KEY = 'pk_live_UedMu6sSCe4NRmJrYsPW275L';
export const STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER = 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE';
