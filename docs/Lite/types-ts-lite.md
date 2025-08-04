
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { GoogleGenAI } from "@google/genai";
import React from 'react';
import { Timestamp } from "firebase/firestore";

// --- Core Types ---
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
  workspace_name: string;
  owner_user_id: string;
  user_email?: string;
  created_at?: Timestamp;
  member_uids?: string[];
}

export interface UserWorkspaceMembership {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt?: Timestamp;
}

export interface WorkshopCategory {
  id: string;
  name: string;
  slug: string;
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
  categoryIds: string[];
  tagIds: string[];
  previewImageUrl?: string;
  visualStyleId?: string;
  components?: WorkshopComponent[];
  marketingContent?: EtsyMarketingContent;
  videoScriptPrompt?: string;
  userId: string;
  workspaceId: string;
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

export interface AppSettings {
  apiKey: string;
  brandName: string;
  defaultLanguage: string;
}

export interface FileItem {
  filename: string;
  data: Blob | string | ArrayBuffer;
}

export interface PersonalizationData {
  recipient_name: string;
  recipient_age: string;
  event: string;
  gift_message: string;
  gifter_name: string;
  photo_main_url?: string;
  photo_list_urls?: string[];
}

export interface ComponentTypeDefinition {
  id: string;
  name: string;
  renderConfigEditor?: (
    currentConfig: Record<string, any>,
    onConfigChange: (field: string, value: any) => void
  ) => React.ReactNode;
}

// --- Module-specific Config and Blueprint types ---

export interface WorkshopKitConfig {
  theme: string;
  targetAge: string;
  includeColoringPages?: boolean; 
  includeCertificate?: boolean;  
}

export interface WorkshopKitBlueprint {
  guideTitle: string;
  guideIntroduction: string;
  learningObjectives: string[];
  componentInstructions: Array<{ componentName: string; instructions: string; }>;
  suggested_component_list?: Array<{ name: string; type: string; config?: Record<string, any> }>;
}

export interface StorySparkConfig {
  characterDescription: string;
  storyTheme: string;
  moralOfTheStory: string;
}

export interface StorySparkBlueprint {
  storyTitle: string;
  plotOutline: Array<{ step: number; plot_point: string; }>;
  fullStoryPages: Array<{
    pageNumber: number;
    pageText: string;
    imagePrompt: string;
  }>;
}

export interface UltimatePartyPlannerConfig {
  theme: string;
  honoreeName: string;
  honoreeAge: string;
  eventDate?: string;
  eventLocation?: string;
  decorBanner?: boolean;
  decorToppers?: boolean;
  gameMain?: 'escapeRoom' | 'treasureHunt' | '';
  gameMime?: boolean;
  gameBingo?: boolean;
  generateVideoInvitation?: boolean;
}

export interface UltimatePartyPlannerBlueprint {
  planning_guide?: {
    timeline_checklist?: {
      "4_weeks_before"?: string[];
      "1_week_before"?: string[];
      party_day?: string[];
    };
    themed_food_ideas?: string[];
    decor_suggestions?: string[];
  };
  game_instructions?: Array<{
    game_name: string;
    setup_instructions: string;
    rules_for_kids: string;
  }>;
  printable_content?: {
    invitation_text?: string;
    thank_you_card_text?: string;
  };
}

export interface BoardGameConfig {
  gameTheme: string;
  playerCount: string;
  gameObjective: string;
}

export interface BoardGameBlueprint {
  gameTitle: string;
  gameRules: string;
  boardDesignPrompt: string;
}

export interface MarketingContentEngineConfig {
    selectedProjectId: string | null;
}

export interface MarketingContentEngineBlueprint {
    tptTitle: string;
    tptDescription: string;
    etsyTitle: string;
    etsyDescription: string;
    tags: string[];
    suggested_holiday: string | null;
    suggested_occasion: string | null;
}

// --- Main Workshop Module Interface ---
export interface WorkshopModule<ConfigType extends Record<string, any>, BlueprintType extends Record<string, any>> {
  moduleId: string;
  displayName: string;
  categorySuggestion?: string; 
  icon: React.ElementType;
  isPremium?: boolean;
  renderConfigForm: ( 
    currentConfig: Partial<ConfigType>, 
    onConfigChange: (newConfig: Partial<ConfigType>) => void, 
    isGiftModeActive: boolean, 
    personalizationData: PersonalizationData, 
    aiRef: React.MutableRefObject<GoogleGenAI | null>,
    allProjects?: Project[] 
  ) => React.ReactNode;
  generateBlueprint: ( 
    config: ConfigType, 
    isGiftModeActive: boolean, 
    personalizationData: PersonalizationData, 
    aiRef: React.MutableRefObject<GoogleGenAI | null>, 
    userDefinedComponents?: WorkshopComponent[], 
    projectTitle?: string, 
    visualStylePrompt?: string,
    allProjects?: Project[],
    availableVisualStyles?: VisualStyle[]
  ) => Promise<BlueprintType>;
  generateFinalAssets: ( 
    config: ConfigType, 
    blueprint: BlueprintType, 
    projectComponents: WorkshopComponent[], 
    projectTitle: string, 
    aiRef: React.MutableRefObject<GoogleGenAI | null>, 
    visualStylePrompt: string | undefined, 
    brandName: string | undefined, 
    defaultLanguage: string | undefined, 
    userPlan: UserProfile['plan'] | undefined,
    checkAiUsageCallback: () => Promise<boolean> 
  ) => Promise<FileItem[]>;
}

export type ActiveView = 'dashboard' | 'createProject' | 'editProject' | 'globalSettings' | 'categories' | 'tags' | 'visualStyles' | 'adminPanel' | 'upgradeToPremium' | 'clientEditPage' | 'productPipeline' | 'login' | 'signup' | 'workspaces' | 'liteColoringPage' | 'liteMemoryGame' | 'pricing';
export type UpgradeReason = 'ai_limit' | 'project_limit' | 'premium_module' | null;
