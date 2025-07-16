/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * API Service Layer
 *
 * This file centralizes all interactions with Firebase Functions.
 * It imports the single, emulator-connected `functions` instance from `src/firebase.ts`
 * and exports wrapped, callable functions for the rest of the app to use.
 * This ensures all API calls in development mode correctly target the local emulators.
 */

import { httpsCallable } from "firebase/functions";
// This is the most important part: import the SHARED, EMULATOR-CONNECTED functions instance
import { functions } from './src/firebase';
import type { NewProductWizardData } from './DbModels'; // Assuming DbModels.ts exists and exports this type

// --- Define references to your callable functions ---
// The string argument MUST match the name exported from your backend's index.ts router.

// Functions from the error log (for health checks, etc.)
export const helloSparky = httpsCallable(functions, 'helloSparky');
export const generateInitialTrainingData = httpsCallable(functions, 'generate_initial_training_data');
export const runExportNow = httpsCallable(functions, 'runExportNow');

// Functions used in other components
export const getAIProductIdea = httpsCallable<void, string>(functions, 'getAIProductIdea');
export const generateAIMarketingContent = httpsCallable<{ baseIdea: string }, { etsyTitle: string; etsyDescription: string; etsyTags: string[] }>(functions, 'generateAIMarketingContent');
export const createAndOrchestrateProduct = httpsCallable<NewProductWizardData, { success: boolean; newTemplateId: string; newTemplateName: string }>(functions, 'createAndOrchestrateProduct');
export const generateTextContent = httpsCallable<{ prompt: string }, { text: string }>(functions, 'generateTextContent');
export const createCheckoutSession = httpsCallable<{ priceId: string }, { sessionId: string } | { error: { message:string } }>(functions, 'createCheckoutSession');