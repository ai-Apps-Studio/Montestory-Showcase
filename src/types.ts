/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Timestamp } from 'firebase/firestore';

// Core Data Structures
export interface Project {
  id: string;
  title: string;
  description: string;
  status: 'draft' | 'published';
  ownerId: string;
  workspaceId: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;
  categoryId?: string;
  tagIds?: string[];
}

export interface Template {
  id: string;
  name: string;
  slug: string;
  description: string;
  // other template fields...
}

export interface TaxonomyItem {
  id: string;
  name:string;
  slug?: string;
  prompt?: string;
  isDefault?: boolean;
}

// User and Workspace
export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
}

export interface UserWorkspace {
  id: string;
  name: string;
  ownerId: string;
}


// Application State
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

export interface AppSettings {
  theme: 'light' | 'dark';
}

// This is a placeholder, it will be used by other components later.
export interface UserSettings {
  // User-specific settings will go here
}