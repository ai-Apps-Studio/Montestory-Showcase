/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Timestamp } from "firebase/firestore";

// --- Core Types ---
export interface UserProfile {
  id: string; // Firebase UID
  email: string | null;
  displayName: string | null;
  createdAt: Timestamp;
  plan: 'free' | 'premium' | 'creator'; // Added 'creator'
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripeConnectAccountId?: string; // Added for marketplace creators
  aiGenerationsCount: number;
  lastResetAiGenerations: Timestamp;
  isAdmin?: boolean;
}

export interface UserWorkspace {
  id: string;
  workspace_name: string;
  owner_user_id: string;
  user_email?: string;
  created_at?: Timestamp;
  member_uids?: string[]; // Kept for potential direct queries, but workspace_members is primary for access list
}

export interface UserWorkspaceMembership {
  id: string; // Firestore document ID of the membership itself
  workspaceId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt?: Timestamp;
}

export interface WorkshopCategory {
  id:string;
  name: string;
  slug: string; // Base slug, unique version will be generated
  isDefault?: boolean;
  createdAt?: Timestamp;
}

export interface WorkshopTag {
  id: string;
  name: string;
  slug: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}

export interface WorkshopComponent {
  id: string;
  type: string;
  name: string;
  config?: Record<string, any>;
}

export interface EtsyListingImage {
  storagePath: string; // e.g., 'projects/proj_123/etsy_images/image1.jpg'
  url: string;
  altText?: string;
}

export interface EtsyListing {
  etsyTitle?: string; // Overrides project.title if needed
  etsyDescription?: string;
  etsyTags?: string[];
  price?: number;
  category?: string; // e.g., 'Crafts & Hobbies > Papercraft'
  images?: EtsyListingImage[];
  videoUrl?: string;
  listingUrl?: string; // The final URL on the Etsy platform
}


export interface Project {
  id: string;
  title: string;
  creationDate: Timestamp | string;
  updatedDate: Timestamp | string;
  status: 'draft' | 'published' | 'archived';
  productType: string;
  configData: Record<string, any>;
  generatedData?: Record<string, any>;
  categoryIds: string[];
  tagIds: string[];
  previewImageUrl?: string;
  visualStyleId?: string;
  components?: WorkshopComponent[];
  etsyListing?: EtsyListing;
  videoScriptPrompt?: string;
  userId: string;
  workspaceId: string;
  // Marketplace fields
  marketplaceStatus?: 'private' | 'pending_review' | 'live' | 'rejected';
  marketplaceData?: {
    publicDescription: string;
    price: number;
    coverImageUrl: string;
  };
}

export interface VisualStyle {
  id: string;
  name: string;
  prompt: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}
