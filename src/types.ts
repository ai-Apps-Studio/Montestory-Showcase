/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Timestamp } from 'firebase/firestore';

// The user object used throughout the app, combining auth and profile data.
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  isAdmin?: boolean; // The crucial flag for admin access
}

// The raw user profile data as stored in Firestore.
export interface UserProfile {
  id: string;
  displayName?: string;
  email?: string;
  plan?: 'free' | 'premium' | 'creator';
  isAdmin?: boolean;
  createdAt?: Timestamp;
}

export interface Project {
  id: string;
  ownerId?: string;
  title?: string;
  guideTitle?: string;
  guideTitle: string; // Made non-optional as it's key for identification
  guideIntroduction?: string;
  learningObjectives?: string[];
  originalPrompt?: string;
  order?: number;
  createdAt?: Timestamp;
}

export type ActiveView =
  | 'login'
  | 'signup'
  | 'studio'
  | 'create-project'
  | 'workshop-editor'
  | 'admin'
  | 'showcase' // Added for the community hub
  | 'account'; // Added for user account management

// Represents a template available in the community Showcase.
export interface Template extends Omit<Project, 'ownerId'> {
  creatorId: string;
  creatorName: string;
  numberOfUses: number;
  averageRating: number;
  price: number; // 0 for free templates
  status: 'pending_review' | 'approved' | 'rejected';
  originalProjectId?: string;
}