/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Timestamp } from 'firebase/firestore';

export interface WorkshopComponent {
  id: string;
  type: string;
  name: string;
  config?: Record<string, any>;
}

export interface EtsyMarketingContent {
  etsyTitle?: string;
  etsyDescription?: string;
  etsyTags?: string[];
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
  components?: WorkshopComponent[];
  marketingContent?: EtsyMarketingContent;
  userId: string;
  workspaceId: string;
  // Future fields
  visualStyleId?: string;
  previewImageUrl?: string;
}

export interface Workspace {
  id: string;
  name: string;
  ownerId: string;
  memberIds: string[];
}

export interface UserWorkspaceMembership {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt: Timestamp;
}