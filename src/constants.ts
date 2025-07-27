/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Free plan limits
export const MAX_FREE_PROJECTS = 3;
export const MAX_FREE_AI_GENERATIONS_PER_MONTH = 10;

// Stripe Keys - REPLACE WITH ACTUAL VALUES
// This is a public test key from Stripe.
// Replace it with your actual public key (live or test).
export const STRIPE_PUBLISHABLE_KEY = 'pk_test_51...'; // Example, replace!

// The price ID for the Premium plan from your Stripe Dashboard.
// Ensure this corresponds to a recurring price (e.g., monthly).
export const STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER = 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE'; // Replace!

// Component Types
// This is a basic list. In a real app, this might be more complex
// or even fetched from a configuration service.
export const AVAILABLE_COMPONENT_TYPES = [
  { id: 'TextSection', name: 'Text Section' },
  { id: 'Image', name: 'Image' },
  { id: 'Quiz', name: 'Quiz' },
];
