/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * This service module handles all communication with Firebase Callable Functions.
 * It uses the recommended `https-callable` method to ensure security and proper protocol handling.
 */

import { getFunctions, httpsCallable, Functions, HttpsCallableResult } from "firebase/functions";
import { app as firebaseApp } from './firebase'; // Ensure you have this export from your firebase config
import { Template, UserCreation, Gift, UserCreationWithTemplate, EtsySyncInfo, NewProductWizardData, GenerationLogEntry, MockupImage, DeliverableAsset } from './DbModels';

// Initialize Firebase Functions once and reuse the instance.
const functions: Functions = getFunctions(firebaseApp);

// --- Define references to your callable functions ---
// The string argument must match the name you export in your backend's index.ts.
const getAIProductIdeaCallable = httpsCallable(functions, 'getAIProductIdea');
const generateAIMarketingContentCallable = httpsCallable(functions, 'generateAIMarketingContent');
const createAndOrchestrateProductCallable = httpsCallable(functions, 'createAndOrchestrateProduct');
const getTemplatesCallable = httpsCallable(functions, 'getTemplates');
const createTemplateCallable = httpsCallable(functions, 'createTemplate');
const updateTemplateCallable = httpsCallable(functions, 'updateTemplate');
const archiveTemplateCallable = httpsCallable(functions, 'archiveTemplate');
const suggestEtsyTagsCallable = httpsCallable(functions, 'suggestEtsyTags');
const refineEtsyContentAICallable = httpsCallable(functions, 'refineEtsyContentAI');
const getAIMockupPromptsCallable = httpsCallable(functions, 'getAIMockupPrompts');
const suggestEtsyPriceCallable = httpsCallable(functions, 'suggestEtsyPrice');
const syncWithEtsyApiCallable = httpsCallable(functions, 'syncWithEtsyApi');
const getCreationByAccessKeyCallable = httpsCallable(functions, 'getCreationByAccessKey');
const saveUserCreationCallable = httpsCallable(functions, 'saveUserCreation');
const createGiftEntryCallable = httpsCallable(functions, 'createGiftEntry');

/**
 * A generic helper function to call a Firebase Callable Function and handle the response.
 * @param callable The HttpsCallable function reference.
 * @param data The data to send to the function.
 * @returns A promise that resolves with the data from the function's response.
 */
const callApi = async <T>(callable: (data?: any) => Promise<HttpsCallableResult<any>>, data?: any): Promise<T> => {
  try {
    const result = await callable(data);
    return result.data as T;
  } catch (error) {
    console.error(`Error calling function ${callable.name}:`, error);
    // You can add more specific error handling here if needed
    throw error;
  }
};


// --- ProductPipelineEngine Functions (Wizard) ---
export const getAIProductIdea = (): Promise<string> => callApi<string>(getAIProductIdeaCallable);

export const generateAIMarketingContent = (baseIdea: string): Promise<{ etsyTitle: string; etsyDescription: string; etsyTags: string[] }> => callApi(generateAIMarketingContentCallable, { idea: baseIdea });

export const createAndOrchestrateProduct = (productData: NewProductWizardData): Promise<{ success: boolean; newTemplateId: string; newTemplateName: string }> => callApi(createAndOrchestrateProductCallable, { productData });

// --- AdminPanel Functions ---
export const getTemplates = (): Promise<Template[]> => callApi<Template[]>(getTemplatesCallable);

export const createTemplate = (templateData: Omit<Template, 'templateId' | 'createdAt' | 'etsySyncInfo' | 'deliverableAsset'>): Promise<Template> => callApi(createTemplateCallable, { templateData });

export const updateTemplate = (templateId: string, updates: Partial<Template>): Promise<Template> => callApi(updateTemplateCallable, { templateId, updates });

export const archiveTemplate = (templateId: string): Promise<void> => callApi(archiveTemplateCallable, { templateId });

export const suggestEtsyTags = (title: string, description: string): Promise<string[]> => callApi(suggestEtsyTagsCallable, { title, description });

export const refineEtsyContentAI = (contentDetails: Partial<Template>): Promise<{ etsyTitle: string; etsyDescription: string; etsyTags: string[] }> => callApi(refineEtsyContentAICallable, { contentDetails });

export const getAIMockupPrompts = (contentDetails: Partial<Template>): Promise<string[]> => callApi(getAIMockupPromptsCallable, { contentDetails });

export const suggestEtsyPrice = (keywords: string[]): Promise<{ amount: number; currency: string; analysisDate: Date }> => callApi(suggestEtsyPriceCallable, { keywords });

// --- Etsy Sync & Client Page Functions ---
export const syncWithEtsyApi = (templateId: string): Promise<any> => callApi(syncWithEtsyApiCallable, { templateId });

export const getCreationByAccessKey = (accessKey: string): Promise<UserCreationWithTemplate | null> => callApi(getCreationByAccessKeyCallable, { accessKey });

export const saveUserCreation = (accessKey: string, personalizedData: Record<string, any>): Promise<void> => callApi(saveUserCreationCallable, { accessKey, personalizedData });

export const createGiftEntry = (creationId: string, giftDetails: { recipientEmail: string, senderMessage: string, deliveryDate: Date }): Promise<void> => callApi(createGiftEntryCallable, { creationId, giftDetails });
