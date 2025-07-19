/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { Timestamp } from 'firebase/firestore';
import type { User } from 'firebase/auth';

// --- App & User ---

export interface AppSettings {
  apiKey: string;
  brandName: string;
  defaultLanguage: string;
  theme: 'light' | 'dark';
}

export interface UserProfile {
  id: string; // Firebase UID
  email: string | null;
  displayName: string | null;
  createdAt: Timestamp;
  plan: 'free' | 'premium' | 'creator';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripeConnectAccountId?: string;
  aiGenerationsCount: number;
  lastResetAiGenerations: Timestamp;
  isAdmin?: boolean;
}

export interface UserWorkspace {
  id: string;
  name: string;
  ownerId: string;
  createdAt?: Timestamp;
}

export interface UserWorkspaceMembership {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt?: Timestamp;
}

export type ActiveView = 
  | 'dashboard' 
  | 'create-project' 
  | 'workshop-editor' 
  | 'project-preview' 
  | 'showcase' 
  | 'template-detail' 
  | 'settings' 
  | 'taxonomies' 
  | 'workspaces' 
  | 'login' 
  | 'signup';

// --- Content & Project ---

export interface Category {
  id: string;
  name: string;
  slug: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}

export interface VisualStyle {
  id: string;
  name: string;
  prompt: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}

export interface QuizOption {
  id: string;
  text: string;
}

export interface QuizQuestion {
  id: string;
  questionText: string;
  options: QuizOption[];
  correctOptionId: string | null;
}

export interface QuizContent {
  questions: QuizQuestion[];
}

export interface WorkshopComponent {
  id: string;
  type: string;
  title: string;
  content: string | QuizContent | null;
}

export interface Project {
  id: string;
  title: string;
  description: string;
  coverImageUrl?: string;
  components: WorkshopComponent[];
  status: 'draft' | 'published';
  ownerId: string;
  workspaceId: string;
  createdDate: Timestamp;
  updatedDate: Timestamp;
  categoryId: string;
  tagIds?: string[];
  visualStyleId?: string;
}

export interface Template extends Omit<Project, 'ownerId' | 'status' | 'workspaceId'> {
  creatorId: string;
  creatorName: string;
  originalProjectId: string;
  status: 'pending_review' | 'approved' | 'rejected';
  createdAt: Timestamp;
  numberOfUses: number;
  averageRating: number;
  price: number;
}
