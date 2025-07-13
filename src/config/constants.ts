
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { WorkshopCategory, VisualStyle, PersonalizationData } from '../types';
import { eventConfiguration } from './events';

export const MAX_FREE_PROJECTS = 3;
export const MAX_FREE_AI_GENERATIONS_PER_MONTH = 10;

// IMPORTANT: User must replace this placeholder with their actual Stripe Price ID.
export const STRIPE_PUBLISHABLE_KEY = 'pk_live_UedMu6sSCe4NRmJrYsPW275L'; // This is a public key, safe to be here.
export const STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER = 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE';

export const initialPersonalizationData: PersonalizationData = {
  recipient_name: "",
  recipient_age: "",
  event: eventConfiguration.length > 0 && eventConfiguration[0].options.length > 0 ? eventConfiguration[0].options[0].value : "Birthday",
  gift_message: "",
  gifter_name: "",
  photo_main_url: undefined,
  photo_list_urls: [],
};

export const initialWorkshopCategoriesGlobal: Omit<WorkshopCategory, 'id' | 'createdAt' >[] = [
  { name: 'Project Kits', slug: 'project-kits', isDefault: true },
  { name: 'Story Books', slug: 'story-books', isDefault: true },
  { name: 'Party Games & Planners', slug: 'party-games-planners', isDefault: true },
  // Add other default categories as needed
];

export const initialVisualStylesGlobal: Omit<VisualStyle, 'id' | 'createdAt'>[] = [
  { name: 'Boho Watercolor', prompt: 'Style: Soft, earthy boho watercolor illustrations...', isDefault: true },
  { name: 'Retro Cartoon', prompt: 'Style: Vibrant retro cartoon style...', isDefault: true },
  { name: 'Minimalist Scandinavian', prompt: 'Style: Clean, minimalist Scandinavian design...', isDefault: true },
];
