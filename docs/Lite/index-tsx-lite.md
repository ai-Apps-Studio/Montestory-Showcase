/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import '@tailwindcss/browser';
import React, { useState, useEffect, useRef, useCallback, createContext, useContext, ReactNode, lazy, Suspense } from 'react'; // Added lazy, Suspense
import { createRoot } from 'react-dom/client';
import {
  Sparkles, LayoutDashboard, Type, Tags, Settings, Image as ImageIconLucide, PlusCircle, Edit3, Trash2, Eye, Package, Save, X, ChevronLeft, ChevronRight, LogOut, Users, Palette, CheckCircle, Info as InfoIcon, Lightbulb, Library, Home as HomeIconLucide, Drama, ShieldCheck, PartyPopper, Gift as GiftIcon, School, ToyBrick, NotebookText, CalendarCheck, Puzzle, Loader2, BookOpen, FileImage, ListPlus, Download, Edit2, Zap, Brain, Video, AlertTriangle, Paintbrush, LayoutGrid, Briefcase, ChevronDown, ExternalLink, Star, Crown, XCircle, Play as PlayIcon, ChevronsUpDown
} from 'lucide-react';
import { eventConfiguration } from './config/events';
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { jsPDF } from 'jspdf';
import { exportAsZip, FileItem } from './ExportEngine';
import { addPdfBrandingFooter } from './utils';
import { AuthProvider, useAuth } from './AuthContext';
import Login from './Login';
import SignUp from './SignUp';
import { db, app as firebaseApp } from './firebase'; // Import firebaseApp
import { getFunctions, httpsCallable } from 'firebase/functions'; // Import Firebase Functions

import {
  collection,
  doc,
  getDocs,
  writeBatch,
  query,
  where,
  orderBy,
  onSnapshot,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
  Timestamp,
  setDoc,
  getDoc,
  limit,
  increment,
  runTransaction
} from "firebase/firestore";
import { loadStripe, Stripe, StripeElementsOptions } from '@stripe/stripe-js';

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

interface UserWorkspace {
  id: string;
  workspace_name: string;
  owner_user_id: string;
  user_email?: string;
  created_at?: Timestamp;
  member_uids?: string[]; // Kept for potential direct queries, but workspace_members is primary for access list
}

interface UserWorkspaceMembership {
  id: string; // Firestore document ID of the membership itself
  workspaceId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt?: Timestamp;
}

interface WorkshopCategory {
  id: string;
  name: string;
  slug: string; // Base slug, unique version will be generated
  isDefault?: boolean;
  createdAt?: Timestamp;
}

interface WorkshopTag {
  id: string;
  name: string;
  slug: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}

interface WorkshopComponent {
  id: string;
  type: string;
  name: string;
  config?: Record<string, any>;
}

interface EtsyMarketingContent {
  etsyTitle?: string;
  etsyDescription?: string;
  etsyTags?: string[];
}

interface Project {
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
  marketingContent?: EtsyMarketingContent; // For Etsy/TPT
  videoScriptPrompt?: string; // For Veo/video generation
  animatedVideoUrl?: string; // NEW: URL to the final animated video
  youtubeSeoContent?: {
    title: string;
    description: string;
    tags: string[];
  };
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

interface VisualStyle {
  id: string;
  name: string;
  prompt: string;
  isDefault?: boolean;
  createdAt?: Timestamp;
}

interface AppSettings {
  apiKey: string;
  brandName: string;
  defaultLanguage: string;
}

interface WorkshopKitConfig {
  theme: string;
  targetAge: string;
  includeColoringPages?: boolean; 
  includeCertificate?: boolean;  
}

interface WorkshopKitBlueprint {
  guideTitle: string;
  guideIntroduction: string;
  learningObjectives: string[];
  componentInstructions: Array<{ componentName: string; instructions: string; }>;
  suggested_component_list?: Array<{ name: string; type: string; config?: Record<string, any> }>;
}

interface StorySparkConfig {
  characterDescription: string;
  storyTheme: string;
  moralOfTheStory: string;
  characterImageBase64?: string;
}

interface StorySparkBlueprint {
  storyTitle: string;
  plotOutline: Array<{ step: number; plot_point: string; }>;
  fullStoryPages: Array<{
    pageNumber: number;
    pageText: string;
    imagePrompt: string;
  }>;
}

interface UltimatePartyPlannerConfig {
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

interface UltimatePartyPlannerBlueprint {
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

interface BoardGameConfig {
  gameTheme: string;
  playerCount: string;
  gameObjective: string;
}

interface BoardGameBlueprint {
  gameTitle: string;
  gameRules: string;
  boardDesignPrompt: string;
}

interface MarketingContentEngineConfig {
    selectedProjectId: string | null;
}

interface MarketingContentEngineBlueprint {
    tptTitle: string;
    tptDescription: string;
    etsyTitle: string;
    etsyDescription: string;
    tags: string[];
    suggested_holiday: string | null;
    suggested_occasion: string | null;
}


const globalInitialAppSettings: AppSettings = { apiKey: '', brandName: 'AI Creative Studio', defaultLanguage: 'en', };

const useGlobalAppSettings = () => {
  const [storedValue, setStoredValue] = useState<AppSettings>(() => { try { const item = window.localStorage.getItem('appSettings_aiwp_v4_global'); return item ? JSON.parse(item) : globalInitialAppSettings; } catch (error) { return globalInitialAppSettings; } });
  const setValue = (value: AppSettings | ((val: AppSettings) => AppSettings)) => { try { const valueToStore = value instanceof Function ? value(storedValue) : value; setStoredValue(valueToStore); window.localStorage.setItem('appSettings_aiwp_v4_global', JSON.stringify(valueToStore)); } catch (error) { console.error('Error setting appSettings in localStorage:', error); } };
  return [storedValue, setValue] as const;
};

interface WorkshopModule<ConfigType extends Record<string, any>, BlueprintType extends Record<string, any>> {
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
    availableVisualStyles?: VisualStyle[] // Added for modules needing access to all visual styles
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
  // V50 ADDITION: An optional interactive editor for modules that support it.
  renderInteractiveEditor?: (
    project: Project,
    updateProject: (updatedData: Partial<Project>) => void,
    // This would also receive a function to call the backend, e.g., callGenerateOrEditScene
    // and other necessary state management props.
  ) => React.ReactNode;
}

export interface PersonalizationData {
  recipient_name: string; recipient_age: string; event: string; gift_message: string; gifter_name: string; photo_main_url?: string; photo_list_urls?: string[];
}

const initialPersonalizationData: PersonalizationData = { recipient_name: "", recipient_age: "", event: eventConfiguration.length > 0 && eventConfiguration[0].options.length > 0 ? eventConfiguration[0].options[0].value : "Birthday", gift_message: "", gifter_name: "", photo_main_url: undefined, photo_list_urls: [], };

const initialWorkshopCategoriesGlobal: Omit<WorkshopCategory, 'id' | 'createdAt' >[] = [
  { name: 'Project Kits', slug: 'project-kits', isDefault: true },
  { name: 'Story Books', slug: 'story-books', isDefault: true },
  { name: 'Personalized Posters', slug: 'personalized-posters', isDefault: true },
  { name: 'Educational Cards', slug: 'educational-cards', isDefault: true },
  { name: 'Thematic Decor', slug: 'thematic-decor', isDefault: true },
  { name: 'Party Games & Planners', slug: 'party-games-planners', isDefault: true },
];

const initialVisualStylesGlobal: Omit<VisualStyle, 'id' | 'createdAt'>[] = [
  { name: 'Boho Watercolor', prompt: 'Style: Soft, earthy boho watercolor illustrations with gentle lines and a dreamy, whimsical feel. Use a palette of muted terracotta, sage green, dusty rose, and cream. Characters should be cute and endearing with a hand-drawn quality.', isDefault: true },
  { name: 'Retro Cartoon', prompt: 'Style: Vibrant retro cartoon style reminiscent of 1950s animations. Bold outlines, limited but cheerful color palette (e.g., teal, mustard yellow, cherry red). Characters should have expressive, large eyes and simple, iconic shapes.', isDefault: true },
  { name: 'Minimalist Scandinavian', prompt: 'Style: Clean, minimalist Scandinavian design. Lots of white space, simple geometric shapes, and a very limited, muted color palette (e.g., light grey, pale wood tones, a single accent color like dusty blue). Illustrations should be abstract or very stylized.', isDefault: true },
];

const MAX_FREE_PROJECTS = 3;
const MAX_FREE_AI_GENERATIONS_PER_MONTH = 10;

const STRIPE_PUBLISHABLE_KEY = 'pk_live_UedMu6sSCe4NRmJrYsPW275L'; 
const STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER = 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE'; // User must replace this


const jsonFenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s; 

export const parseJsonFromAiResponse = (responseText: string): any => {
    let jsonStr = responseText.trim();
    const match = jsonStr.match(jsonFenceRegex);
    if (match && match[2]) {
        jsonStr = match[2].trim();
    }
    try {
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse JSON response:", e, "\nOriginal text:", responseText);
        throw new Error(`AI response was not valid JSON. ${ (e as Error).message }`);
    }
};

interface ComponentTypeDefinition {
  id: string;
  name: string;
  renderConfigEditor?: (
    currentConfig: Record<string, any>,
    onConfigChange: (field: string, value: any) => void
  ) => React.ReactNode;
}

export const AVAILABLE_COMPONENT_TYPES: ComponentTypeDefinition[] = [
  { 
    id: 'coloringPage', 
    name: 'Coloring Page',
    renderConfigEditor: (currentConfig, onConfigChange) => (
      <div>
        <label htmlFor="coloringPageSubject" className="block text-sm font-medium text-stone-700">Primary Subject/Theme for Image</label>
        <input
          type="text"
          id="coloringPageSubject"
          name="imageSubject"
          className="form-input mt-1"
          value={currentConfig.imageSubject || ""}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onConfigChange('imageSubject', e.target.value)}
          placeholder="e.g., Friendly Dragon, Space Adventure"
        />
        <p className="text-xs text-stone-500 mt-1">This subject will guide the AI image generation for this specific coloring page.</p>
      </div>
    )
  },
  { id: 'certificate', name: 'Certificate of Achievement' },
  { id: 'activitySheet', name: 'Activity Sheet' },
  { id: 'instructionGuide', name: 'Instruction Guide' },
  { id: 'storyPage', name: 'Story Page' },
  { 
    id: 'customText', 
    name: 'Custom Text Block',
    renderConfigEditor: (currentConfig, onConfigChange) => (
      <div>
        <label htmlFor="customTextContent" className="block text-sm font-medium text-stone-700">Text Content</label>
        <textarea
          id="customTextContent"
          name="textContent"
          rows={5}
          className="form-input mt-1"
          value={currentConfig.textContent || ""}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onConfigChange('textContent', e.target.value)}
          placeholder="Enter your custom text here..."
        />
      </div>
    )
  },
  { id: 'placeholder', name: 'Generic Placeholder' },
];


const WorkshopKitModule: WorkshopModule<WorkshopKitConfig, WorkshopKitBlueprint> = {
  moduleId: 'workshopKit', displayName: 'Project Kit', icon: Puzzle, categorySuggestion: 'project-kits', isPremium: false,
  renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData) => {
    const config = currentConfig as Partial<WorkshopKitConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { const { name, value, type } = e.target; const isCheckbox = type === 'checkbox'; onConfigChange({ ...config, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }); };
    return ( <div className="space-y-4"> <div> <label htmlFor="theme" className="block text-sm font-medium text-stone-700">Project Theme *</label> <input type="text" name="theme" id="theme" value={config.theme || ""} onChange={handleFormChange} className="form-input mt-1" required /> </div> <div> <label htmlFor="targetAge" className="block text-sm font-medium text-stone-700">Target Age </label> <select name="targetAge" id="targetAge" value={config.targetAge || "3-5 years"} onChange={handleFormChange} className="form-select mt-1 bg-white" disabled={isGiftModeActive && !!personalizationData.recipient_age}> {["3-5 years", "5-7 years", "7-9 years"].map(age => <option key={age} value={age}>{age}</option>)} {isGiftModeActive && personalizationData.recipient_age && !["3-5 years", "5-7 years", "7-9 years"].includes(personalizationData.recipient_age) && ( <option value={personalizationData.recipient_age} disabled>{personalizationData.recipient_age} (from Gift Mode)</option> )} </select> </div> <div className="flex items-center"> <input type="checkbox" name="includeColoringPages" id="includeColoringPages" checked={!!config.includeColoringPages} onChange={handleFormChange} className="form-checkbox" /> <label htmlFor="includeColoringPages" className="ml-2 text-sm text-stone-700">Auto-add Coloring Pages (AI may suggest more)</label> </div> <div className="flex items-center"> <input type="checkbox" name="includeCertificate" id="includeCertificate" checked={!!config.includeCertificate} onChange={handleFormChange} className="form-checkbox" /> <label htmlFor="includeCertificate" className="ml-2 text-sm text-stone-700">Auto-add Certificate (AI may suggest more)</label> </div> </div> );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const componentList = (userDefinedComponents || []).map(c => `- ${c.name} (Type: ${c.type})`).join('\n');
    const availableComponentTypeIdsAndNames = AVAILABLE_COMPONENT_TYPES.map(ct => `'${ct.id}' (representing '${ct.name}')`).join(', ');
    
    let prompt = `You are a creative director for a children's educational content company.
    Project Title: "${projectTitle}"
    Theme: "${config.theme}"
    Target Age: "${config.targetAge}"
    ${isGiftModeActive && personalizationData.recipient_name ? `Personalized for: ${personalizationData.recipient_name}. Occasion: ${personalizationData.event}.` : ''}
    The user has already defined the following components for this project:
    ${componentList || "No specific components defined by user yet."}

    Your task is to:
    1. Create a "guideTitle" (catchy and creative, possibly incorporating the project title: ${projectTitle}).
    2. Write a "guideIntroduction" (2 paragraphs, magical and engaging for the target age).
    3. List 3-4 "learningObjectives" (array of strings).
    4. Provide "componentInstructions": An array of objects, where each object has "componentName" (matching one of the user-defined components above) and "instructions" (a short paragraph on how to prepare/use that specific component in line with the theme). If no user components, this can be an empty array.
    5. Generate "suggested_component_list": An array of 2-3 NEW and DIFFERENT printable component objects that would complement the theme and user-defined components. Each object in the array MUST have:
        - "name": A string for the component's name (e.g., "Jungle Friends Coloring Page", "Star Explorer Certificate").
        - "type": A string that MUST be one of the following exact IDs: ${availableComponentTypeIdsAndNames}.
        Example for suggested_component_list: [ { "name": "Magical Forest Coloring Sheet", "type": "coloringPage" }, { "name": "Brave Knight's Certificate", "type": "certificate" } ]

    Output a single, valid JSON object containing all these fields.
    If 'componentInstructions' or 'suggested_component_list' are not applicable or cannot be generated, provide an empty array for them.`;

    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
    const parsedData = parseJsonFromAiResponse(response.text);
    
    let initialSuggestedComponents: Array<{ name: string; type: string; config?: Record<string, any> }> = parsedData.suggested_component_list || [];
    if (config.includeColoringPages && !initialSuggestedComponents.some(c => c.type === 'coloringPage')) {
      initialSuggestedComponents.unshift({ name: `${config.theme} Coloring Page`, type: 'coloringPage' });
    }
    if (config.includeCertificate && !initialSuggestedComponents.some(c => c.type === 'certificate')) {
      initialSuggestedComponents.unshift({ name: `${config.theme} Certificate`, type: 'certificate' });
    }
    
    return { 
        guideTitle: parsedData.guideTitle || `My ${config.theme} Project Kit`, 
        guideIntroduction: parsedData.guideIntroduction || `Welcome to the magical world of ${config.theme}! Get ready for an adventure.`, 
        learningObjectives: parsedData.learningObjectives || ['Learn new things', 'Have fun', 'Be creative'], 
        componentInstructions: parsedData.componentInstructions || [], 
        suggested_component_list: initialSuggestedComponents 
    };
  },
  generateFinalAssets: async (
    config: WorkshopKitConfig, 
    blueprint: WorkshopKitBlueprint, 
    projectComponents: WorkshopComponent[], 
    projectTitle: string, 
    aiRef: React.MutableRefObject<GoogleGenAI | null>, 
    visualStylePrompt?: string, 
    brandName?: string, 
    defaultLanguage?: string, 
    userPlan?: UserProfile['plan'],
    checkAiUsageCallback?: () => Promise<boolean>
  ): Promise<FileItem[]> => {
    const files: FileItem[] = []; 
    const mainDoc = new jsPDF(); 
    let yPos = 20; 
    const pageHeight = mainDoc.internal.pageSize.getHeight(); 
    const pageWidth = mainDoc.internal.pageSize.getWidth(); 
    const margin = 20;
    
    const addPageIfNeeded = (docInstance: jsPDF, currentY: number, spaceNeeded: number = 20): number => { 
      if (currentY + spaceNeeded > docInstance.internal.pageSize.getHeight() - margin - 10) { // 10 for footer
        addPdfBrandingFooter(docInstance, brandName, undefined, undefined, userPlan); 
        docInstance.addPage(); 
        return margin; 
      } 
      return currentY; 
    };

    mainDoc.setFontSize(22); 
    mainDoc.setFont('helvetica', 'bold'); 
    const titleLines = mainDoc.splitTextToSize(blueprint.guideTitle || projectTitle, pageWidth - margin * 2); 
    yPos = addPageIfNeeded(mainDoc, yPos, titleLines.length * 10 + 10);
    mainDoc.text(titleLines, Number(pageWidth / 2), Number(yPos), { align: 'center'}); 
    yPos += titleLines.length * 10 + 10; 
    
    mainDoc.setFontSize(12); 
    mainDoc.setFont('helvetica', 'normal'); 
    const introLines = mainDoc.splitTextToSize(blueprint.guideIntroduction || "Introduction placeholder.", pageWidth - margin * 2); 
    yPos = addPageIfNeeded(mainDoc, yPos, introLines.length * 7 + 10);
    mainDoc.text(introLines, Number(margin), Number(yPos)); 
    yPos += introLines.length * 7 + 10; 
    
    mainDoc.setFontSize(16); 
    mainDoc.setFont('helvetica', 'bold'); 
    yPos = addPageIfNeeded(mainDoc, yPos, 8);
    mainDoc.text("Learning Objectives:", Number(margin), Number(yPos)); 
    yPos += 8; 
    
    mainDoc.setFontSize(11); 
    mainDoc.setFont('helvetica', 'normal'); 
    (blueprint.learningObjectives || []).forEach(obj => { 
      const objLines = mainDoc.splitTextToSize(`• ${obj}`, pageWidth - (margin * 2 + 5)); 
      yPos = addPageIfNeeded(mainDoc, yPos, objLines.length * 6 + 2);
      mainDoc.text(objLines, Number(margin + 5), Number(yPos)); 
      yPos += objLines.length * 6 + 2; 
    }); 
    yPos += 5; 
    
    if (blueprint.componentInstructions && blueprint.componentInstructions.length > 0) { 
      mainDoc.setFontSize(16); 
      mainDoc.setFont('helvetica', 'bold'); 
      yPos = addPageIfNeeded(mainDoc, yPos, 8);
      mainDoc.text("Let's Get Started! (Component Guide):", Number(margin), Number(yPos)); 
      yPos += 8; 
      for (const instr of blueprint.componentInstructions) { 
        mainDoc.setFontSize(14); 
        mainDoc.setFont('helvetica', 'bold'); 
        yPos = addPageIfNeeded(mainDoc, yPos, 7);
        mainDoc.text(instr.componentName, Number(margin), Number(yPos)); 
        yPos += 7; 
        mainDoc.setFontSize(11); 
        mainDoc.setFont('helvetica', 'normal'); 
        const instructionLines = mainDoc.splitTextToSize(instr.instructions, pageWidth - (margin * 2 + 5)); 
        yPos = addPageIfNeeded(mainDoc, yPos, instructionLines.length * 6 + 10);
        mainDoc.text(instructionLines, Number(margin + 5), Number(yPos)); 
        yPos += instructionLines.length * 6 + 10; 
      } 
    }
    addPdfBrandingFooter(mainDoc, brandName, undefined, undefined, userPlan); 
    files.push({ filename: 'Project_Guide.pdf', data: mainDoc.output('blob') });
    
    for (const [index, component] of (projectComponents || []).entries()) { 
      const compDoc = new jsPDF(); 
      let compYPos = 20; 
      const compPageWidth = compDoc.internal.pageSize.getWidth();
      const compPageHeight = compDoc.internal.pageSize.getHeight(); 
      compDoc.setFontSize(18); 
      compDoc.setFont('helvetica', 'bold'); 
      compDoc.text(component.name, Number(margin), Number(compYPos)); 
      compYPos += 10; 
      compDoc.setFontSize(12); 
      compDoc.setFont('helvetica', 'normal'); 
      compDoc.text(`Component Type: ${AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === component.type)?.name || component.type}`, Number(margin), Number(compYPos)); 
      compYPos += 15; 
      
      if (component.type === 'coloringPage' && aiRef.current && checkAiUsageCallback) {
        if (!await checkAiUsageCallback()) {
             compDoc.setFontSize(10); compDoc.setTextColor(255,100,0);
             const skipText = "AI image generation for this page was skipped due to usage limits. Upgrade to premium for unlimited generations.";
             compDoc.text(skipText, margin, compYPos, {maxWidth: compPageWidth - margin * 2});
        } else {
            try {
                // Step 1: Generate a detailed, high-quality prompt for the image generator.
                const imageSubjectFromConfig = component.config?.imageSubject || config.theme;
                const imagePromptRequest = `
You are an expert prompt engineer for an AI image generator creating children's coloring pages.
Your task is to generate a single, highly effective image prompt for the AI model 'imagen-3.0-generate-002'.
The final image MUST be a black and white coloring page.

INPUTS:
- Theme: "${config.theme}"
- Specific Subject: "${imageSubjectFromConfig}"
- Desired Visual Style: "${visualStylePrompt || 'simple black and white line art, bold outlines, large areas for coloring'}"
- Target Audience: Children aged ${config.targetAge || '3-7 years'}.

PROMPT REQUIREMENTS:
- The prompt must explicitly state "black and white coloring page".
- It must describe the subject matter clearly and engagingly.
- It must incorporate the desired visual style, emphasizing "bold outlines" and "minimal to no shading".
- The scene should be simple, avoiding excessive background clutter unless it's part of the theme.
- Do NOT include any instructions or conversational text in your output.

OUTPUT:
A single string containing only the finished, detailed image prompt.`;

                const imagePromptGenResponse = await aiRef.current.models.generateContent({
                    model: 'gemini-2.5-flash-preview-04-17', 
                    contents: imagePromptRequest
                });
                const detailedImagePrompt = imagePromptGenResponse.text.trim();
                
                // Step 2: Use the generated prompt to create the image.
                const imageGenResponse = await aiRef.current.models.generateImages({
                    model: 'imagen-3.0-generate-002', 
                    prompt: detailedImagePrompt,
                    config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
                });
                const base64ImageBytes = imageGenResponse.generatedImages[0]?.image.imageBytes;

                if (base64ImageBytes) {
                    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                    const imgWidth = compPageWidth - margin * 2; 
                    const imgHeight = (compPageHeight - compYPos - margin - 15); // Adjust for footer
                    
                    compDoc.addImage(imageUrl, 'JPEG', margin, compYPos, imgWidth, Math.min(imgHeight, imgWidth) ); // Keep it square-ish
                } else {
                    throw new Error("No image data received from Imagen model.");
                }
            } catch (imageError) {
                console.error("Error during coloring page asset generation:", component.name, imageError);
                compDoc.setFontSize(10); compDoc.setTextColor(255, 0, 0);
                const errorText = `Failed to generate AI image. Details: ${(imageError as Error).message}.`;
                compDoc.text(errorText, margin, compYPos, { maxWidth: compPageWidth - margin * 2 });
            }
        }

      } else if (component.type === 'customText' && component.config?.textContent) {
        compDoc.setFontSize(12);
        compDoc.setFont('helvetica', 'normal');
        const textContentLines = compDoc.splitTextToSize(component.config.textContent, compPageWidth - margin * 2);
        compYPos = addPageIfNeeded(compDoc, compYPos, textContentLines.length * 7 + 10);
        compDoc.text(textContentLines, Number(margin), Number(compYPos));
        compYPos += textContentLines.length * 7 + 10;
      } else { 
        const placeholderText = `This is a printable page for the "${component.name}" component.
Visual Style to be applied: "${visualStylePrompt || 'default style'}".
Further content or layout will depend on the specific type: ${component.type}.`;
        const componentContentLines = compDoc.splitTextToSize(placeholderText, compPageWidth - margin * 2); 
        compYPos = addPageIfNeeded(compDoc, compYPos, componentContentLines.length * 6 + 10);
        compDoc.text(componentContentLines, Number(margin), Number(compYPos)); 
        compYPos += componentContentLines.length * 6 + 10; 
      } 
      
      if (visualStylePrompt && component.type !== 'coloringPage') { 
        compDoc.setFontSize(9); 
        compDoc.setFont('helvetica', 'italic'); 
        const styleNoteLines = compDoc.splitTextToSize(`Visual Style note: "${visualStylePrompt.substring(0,100)}${visualStylePrompt.length > 100 ? '...' : ''}"`, compPageWidth - margin * 2); 
        compYPos = addPageIfNeeded(compDoc, compYPos, styleNoteLines.length * 5 + 5);
        compDoc.text(styleNoteLines, Number(margin), Number(compYPos));
        compYPos += styleNoteLines.length * 5 + 5;
      }
      
      addPdfBrandingFooter(compDoc, brandName, undefined, undefined, userPlan); 
      files.push({ filename: `${component.name.replace(/ /g, '_')}_Printable_${index+1}.pdf`, data: compDoc.output('blob') }); 
    }
    return files;
  }
};

const StorySparkStudio_V50_Module: WorkshopModule<StorySparkStudio_V50_Config, StorySparkStudio_V50_Blueprint> = {
  moduleId: 'storySparkStudio_v50', displayName: 'StorySpark Studio (V50)', icon: BookOpen, categorySuggestion: 'story-books', isPremium: true,
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<StorySparkStudio_V50_Config>;
    
    const handleThemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onConfigChange({ ...config, storyTheme: e.target.value });
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (file && file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onloadend = () => {
          const newCharacterRef = {
            name: config.characterReference?.name || "My Character",
            description: config.characterReference?.description || "A brave hero",
            imageBase64: reader.result as string,
          };
          onConfigChange({ ...config, characterReference: newCharacterRef });
        };
        reader.readAsDataURL(file);
      }
    };

    const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const newCharacterRef = {
            name: config.characterReference?.name || "My Character",
            description: e.target.value,
            imageBase64: config.characterReference?.imageBase64 || "",
        };
        onConfigChange({ ...config, characterReference: newCharacterRef });
    };

    return (
      <div className="space-y-4">
        <div className="p-4 border rounded-lg bg-purple-50 border-purple-200">
            <h4 className="font-semibold text-purple-800">Character Studio (V50)</h4>
            <p className="text-xs text-purple-600 mb-3">Define your main character here. This character will be consistent across all scenes.</p>
            <div className="space-y-3">
                <div>
                    <label htmlFor="characterImage" className="form-label">Character Reference Image *</label>
                    <input type="file" name="characterImage" id="characterImage" accept="image/png, image/jpeg" onChange={handleImageUpload} className="form-input text-sm" required={!config.characterReference?.imageBase64} />
                </div>
                {config.characterReference?.imageBase64 && (
                    <div className="flex items-start gap-4">
                        <img src={config.characterReference.imageBase64} alt="Character preview" className="w-24 h-24 object-cover rounded-md border-2 border-purple-300" />
                        <div className="flex-grow">
                            <label htmlFor="characterDescription" className="form-label">Character Description *</label>
                            <textarea name="characterDescription" id="characterDescription" value={config.characterReference.description || ""} onChange={handleDescriptionChange} rows={3} className="form-input" required placeholder="e.g., A brave little fox with a curious expression and a fluffy tail."/>
                        </div>
                    </div>
                )}
            </div>
        </div>
        <div>
            <label htmlFor="storyTheme" className="form-label">Story Theme *</label>
            <input type="text" name="storyTheme" id="storyTheme" value={config.storyTheme || ""} onChange={handleThemeChange} className="form-input" required placeholder="e.g., A journey to find the lost star"/>
        </div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    if (!config.characterReference?.description) throw new Error("Character description is required.");

    const prompt = `You are a children's story author. Your task is to generate a title and the text for an 8-page story.
    Main Character: "${config.characterReference.description}"
    Theme: "${config.storyTheme}"
    ${isGiftModeActive && personalizationData.recipient_name ? `Tailor this story slightly for ${personalizationData.recipient_name}.` : ''}

    Output a single, valid JSON object with two keys: "storyTitle" (a string) and "storyPages" (an array of 8 strings, where each string is the text for one page).
    `;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
    const data = parseJsonFromAiResponse(response.text) as { storyTitle: string; storyPages: string[] };

    if (!data.storyTitle || !data.storyPages || data.storyPages.length === 0) {
        throw new Error("AI failed to generate a valid story.");
    }

    return { 
        storyTitle: data.storyTitle,
        storyboard: data.storyPages.map((text, index) => ({
            sceneId: `scene_${index + 1}`,
            sceneText: text,
            currentImageUrl: undefined,
            chatHistory: [],
            isGenerating: false,
        }))
    };
  },
  // NOTE: In V50, `generateFinalAssets` is no longer a single batch process.
  // It's an interactive flow handled by the UI and a backend function per scene.
  // This function will now generate the final PDF from the *completed* storyboard.
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const storyDoc = new jsPDF('p', 'mm', 'a5'); // A5 format
    const margin = 10; // Margin for A5
    const pageWidth = storyDoc.internal.pageSize.getWidth();
    const pageHeight = storyDoc.internal.pageSize.getHeight();
    let totalPagesWithTitle = (blueprint.storyboard?.length || 0) + 1;
    let pageCounter = 0;
    
    const addFooterForPage = (doc: jsPDF) => {
        pageCounter++;
        addPdfBrandingFooter(doc, brandName, pageCounter, totalPagesWithTitle, userPlan);
    }

    // --- V50 Title Page ---
    storyDoc.setFontSize(22); // Adjusted for A5
    storyDoc.setFont("helvetica", "bold");
    const titleLines = storyDoc.splitTextToSize(blueprint.storyTitle || projectTitle, pageWidth - margin * 2);
    let yPos = pageHeight / 3;
    storyDoc.text(titleLines, pageWidth / 2, yPos, { align: 'center' });
    // Add character reference image to title page
    if (config.characterReference?.imageBase64) {
        try {
            storyDoc.addImage(config.characterReference.imageBase64, 'JPEG', pageWidth / 2 - 20, yPos + 15, 40, 40);
        } catch (e) { console.error("Could not add character image to title page", e); }
    }
    addFooterForPage(storyDoc);

    // --- V50 Story Pages from Storyboard ---
    if (!blueprint.storyboard) {
      files.push({ filename: `${(blueprint.storyTitle || projectTitle).replace(/ /g, '_')}_A5_Storybook.pdf`, data: storyDoc.output('blob') });
      return files;
    }

    for (const scene of blueprint.storyboard) {
        storyDoc.addPage();
        
        const imageAreaTop = margin;
        const imageAreaHeight = pageHeight / 2 - margin;

        if (scene.currentImageUrl) {
            try {
                const imgWidth = pageWidth - margin * 2;
                const imgHeight = imageAreaHeight - (margin / 2);
                storyDoc.addImage(scene.currentImageUrl, 'JPEG', margin, imageAreaTop, imgWidth, imgHeight, undefined, 'FAST');
            } catch (e) {
                console.error("Error adding image to PDF:", e);
                storyDoc.text(`[Error embedding image for scene ${scene.sceneId}]`, margin, imageAreaTop + imageAreaHeight/2);
            }
        } else {
            storyDoc.setFontSize(8); storyDoc.setTextColor(150,150,150);
            const imgPlaceholderText = `[Image for scene "${scene.sceneId}" was not generated]`;
            storyDoc.rect(margin, imageAreaTop, pageWidth - margin*2, imageAreaHeight - (margin/2), 'S'); 
            storyDoc.text(imgPlaceholderText, margin + 5, imageAreaTop + imageAreaHeight / 2, {maxWidth: pageWidth - margin*2 -10});
        }

        const textAreaTop = pageHeight / 2 + (margin / 2);
        storyDoc.setFontSize(11); // Adjusted for A5
        storyDoc.setFont("helvetica", "normal"); 
        storyDoc.setTextColor(0,0,0);
        const textLines = storyDoc.splitTextToSize(scene.sceneText, pageWidth - margin * 2);
        storyDoc.text(textLines, margin, textAreaTop, { maxWidth: pageWidth - margin * 2 });
        
        addFooterForPage(storyDoc);
    }
    
    files.push({ filename: `${(blueprint.storyTitle || projectTitle).replace(/ /g, '_')}_A5_Storybook.pdf`, data: storyDoc.output('blob') });
    return files;
  }
};


const UltimatePartyPlannerModule: WorkshopModule<UltimatePartyPlannerConfig, UltimatePartyPlannerBlueprint> = {
  moduleId: 'ultimatePartyPlanner', displayName: 'Ultimate Party Planner', icon: PartyPopper, categorySuggestion: 'party-games-planners', isPremium: true,
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<UltimatePartyPlannerConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { const { name, value, type } = e.target; const isCheckbox = type === 'checkbox'; onConfigChange({ ...config, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }); };
    return (
      <div className="space-y-4">
        <div><label htmlFor="theme" className="form-label">Party Theme *</label><input type="text" name="theme" id="theme" value={config.theme || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label htmlFor="honoreeName" className="form-label">Honoree's Name *</label><input type="text" name="honoreeName" id="honoreeName" value={config.honoreeName || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
          <div><label htmlFor="honoreeAge" className="form-label">Honoree's Age (e.g., 5th, 30th) *</label><input type="text" name="honoreeAge" id="honoreeAge" value={config.honoreeAge || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label htmlFor="eventDate" className="form-label">Event Date (Optional)</label><input type="date" name="eventDate" id="eventDate" value={config.eventDate || ""} onChange={handleFormChange} className="form-input mt-1 bg-white" /></div>
          <div><label htmlFor="eventLocation" className="form-label">Event Location (Optional)</label><input type="text" name="eventLocation" id="eventLocation" value={config.eventLocation || ""} onChange={handleFormChange} className="form-input mt-1" /></div>
        </div>
        <fieldset className="border border-stone-300 p-3 rounded-md">
          <legend className="text-sm font-medium text-stone-700 px-1">Decorations (Check to include)</legend>
          <div className="space-y-2 mt-1">
            <div className="flex items-center"><input type="checkbox" name="decorBanner" id="decorBanner" checked={!!config.decorBanner} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="decorBanner" className="ml-2 form-label-sm">Themed Banner</label></div>
            <div className="flex items-center"><input type="checkbox" name="decorToppers" id="decorToppers" checked={!!config.decorToppers} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="decorToppers" className="ml-2 form-label-sm">Cupcake Toppers / Food Picks</label></div>
          </div>
        </fieldset>
        <fieldset className="border border-stone-300 p-3 rounded-md">
          <legend className="text-sm font-medium text-stone-700 px-1">Games & Activities (Select)</legend>
          <div className="space-y-2 mt-1">
            <div><label htmlFor="gameMain" className="form-label-sm">Main Themed Game (Optional)</label><select name="gameMain" id="gameMain" value={config.gameMain || ""} onChange={handleFormChange} className="form-select mt-1 text-sm bg-white"><option value="">None</option><option value="escapeRoom">Themed Mini Escape Room</option><option value="treasureHunt">Themed Treasure Hunt</option></select></div>
            <div className="flex items-center"><input type="checkbox" name="gameMime" id="gameMime" checked={!!config.gameMime} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="gameMime" className="ml-2 form-label-sm">Themed Charades/Mime Game</label></div>
            <div className="flex items-center"><input type="checkbox" name="gameBingo" id="gameBingo" checked={!!config.gameBingo} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="gameBingo" className="ml-2 form-label-sm">Themed Bingo Game</label></div>
          </div>
        </fieldset>
         <div className="flex items-center"><input type="checkbox" name="generateVideoInvitation" id="generateVideoInvitation" checked={!!config.generateVideoInvitation} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="generateVideoInvitation" className="ml-2 form-label-sm">Generate Short Video Invitation Script (AI)</label></div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const gameSelections = [
        config.gameMain ? `Main Game: ${config.gameMain}` : '',
        config.gameMime ? 'Charades/Mime' : '',
        config.gameBingo ? 'Bingo' : ''
    ].filter(Boolean).join(', ');

    const prompt = `You are a professional party planner AI assistant.
    Party Theme: "${config.theme}"
    Honoree: ${config.honoreeName}, celebrating their ${config.honoreeAge} birthday.
    ${config.eventDate ? `Event Date: ${config.eventDate}.` : ''}
    ${config.eventLocation ? `Event Location: ${config.eventLocation}.` : ''}
    ${isGiftModeActive && personalizationData.recipient_name ? `This plan is a gift for ${personalizationData.recipient_name}.` : ''}

    Selected Decor:
    - Banner: ${config.decorBanner ? 'Yes' : 'No'}
    - Toppers: ${config.decorToppers ? 'Yes' : 'No'}

    Selected Games: ${gameSelections || 'None specified, suggest 1-2 simple themed games if appropriate.'}

    Your task is to generate a comprehensive party plan. Output a single, valid JSON object with the following structure:
    {
      "planning_guide": {
        "timeline_checklist": {
          "4_weeks_before": ["Item 1 for 4 weeks out...", "Item 2..."],
          "1_week_before": ["Item 1 for 1 week out...", "Item 2..."],
          "party_day": ["Morning of party...", "During party..."]
        },
        "themed_food_ideas": ["Creative food idea 1 (e.g., 'Dinosaur Eggs' - grapes)", "Food idea 2..."],
        "decor_suggestions": ["DIY decor idea 1 incorporating the theme...", "Store-bought suggestion..."]
      },
      "game_instructions": [ // Array of game objects. Only include if games were selected or you are suggesting some.
        {
          "game_name": "Full Game Name (e.g., Pirate Treasure Hunt)",
          "setup_instructions": "Detailed setup steps.",
          "rules_for_kids": "Simple rules explained for children."
        }
      ],
      "printable_content": { // Text for printables. AI should generate this.
        "invitation_text": "Wording for a party invitation, including placeholders for details. Make it exciting and themed.",
        "thank_you_card_text": "Short and sweet thank you message text, themed."
      }
    }
    If a section isn't applicable (e.g., no games chosen and none suggested), its value can be an empty array or object as appropriate for the structure.
    Ensure all text is creative, themed, and engaging for kids and parents.
    `;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
    return parseJsonFromAiResponse(response.text) as UltimatePartyPlannerBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const planDoc = new jsPDF();
    let yPos = 20;
    const margin = 20;
    const pageWidth = planDoc.internal.pageSize.getWidth();
    let planPageCount = {current: 1};
    const estTotalPlanPages = 5; // Placeholder, real calculation would be more complex

    const addPageIfNeededParty = (doc: jsPDF, currentY: number, spaceNeeded: number = 10, pageCounter: {current: number}, totalPages: number) => {
        if (currentY + spaceNeeded > doc.internal.pageSize.getHeight() - margin - 10) { // 10 for footer
            addPdfBrandingFooter(doc, brandName, pageCounter.current, totalPages, userPlan);
            doc.addPage(); 
            pageCounter.current++;
            return margin;
        }
        return currentY;
    };

    // --- Generate Party Plan PDF ---
    planDoc.setFontSize(22); planDoc.setFont("helvetica", "bold");
    const planTitle = `${config.honoreeName}'s ${config.honoreeAge} ${config.theme} Party Plan!`;
    const planTitleLines = planDoc.splitTextToSize(planTitle, pageWidth - margin*2);
    yPos = addPageIfNeededParty(planDoc, yPos, planTitleLines.length * 10 + 10, planPageCount, estTotalPlanPages);
    planDoc.text(planTitleLines, pageWidth/2, yPos, {align: 'center'});
    yPos += planTitleLines.length * 10 + 10;

    if (blueprint.planning_guide) {
        const pg = blueprint.planning_guide;
        if (pg.timeline_checklist) {
            planDoc.setFontSize(16); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); planDoc.text("Timeline & Checklist", margin, yPos); yPos += 8;
            planDoc.setFontSize(11); planDoc.setFont("helvetica", "normal");
            Object.entries(pg.timeline_checklist).forEach(([timeframe, tasks]) => {
                planDoc.setFontSize(13); planDoc.setFont("helvetica", "bolditalic");
                yPos = addPageIfNeededParty(planDoc, yPos, 8, planPageCount, estTotalPlanPages); planDoc.text(timeframe.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), margin, yPos); yPos +=6;
                planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
                (tasks as string[]).forEach(task => { 
                    const taskLines = planDoc.splitTextToSize(`☐ ${task}`, pageWidth - margin*2 - 5);
                    yPos = addPageIfNeededParty(planDoc, yPos, taskLines.length * 5 + 2, planPageCount, estTotalPlanPages); 
                    planDoc.text(taskLines, margin + 5, yPos); yPos += taskLines.length * 5 + 2;
                });
            });
            yPos += 5;
        }
        if (pg.themed_food_ideas && pg.themed_food_ideas.length > 0) {
            planDoc.setFontSize(16); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); planDoc.text("Themed Food Ideas", margin, yPos); yPos += 8;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            pg.themed_food_ideas.forEach(idea => {
                 const ideaLines = planDoc.splitTextToSize(`• ${idea}`, pageWidth - margin*2 - 5);
                 yPos = addPageIfNeededParty(planDoc, yPos, ideaLines.length * 5 + 2, planPageCount, estTotalPlanPages);
                 planDoc.text(ideaLines, margin + 5, yPos); yPos += ideaLines.length * 5 + 2;
            });
            yPos += 5;
        }
        if (pg.decor_suggestions && pg.decor_suggestions.length > 0) {
             planDoc.setFontSize(16); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); planDoc.text("Decoration Suggestions", margin, yPos); yPos += 8;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            pg.decor_suggestions.forEach(suggestion => {
                 const sugLines = planDoc.splitTextToSize(`• ${suggestion}`, pageWidth - margin*2 - 5);
                 yPos = addPageIfNeededParty(planDoc, yPos, sugLines.length * 5 + 2, planPageCount, estTotalPlanPages);
                 planDoc.text(sugLines, margin + 5, yPos); yPos += sugLines.length * 5 + 2;
            });
            yPos += 5;
        }
    }
    
    // Add Game Instructions to Party Plan PDF
    if (blueprint.game_instructions && blueprint.game_instructions.length > 0) {
        planDoc.setFontSize(18); planDoc.setFont("helvetica", "bold");
        yPos = addPageIfNeededParty(planDoc, yPos, 12, planPageCount, estTotalPlanPages);
        planDoc.text("Party Games & Activities", margin, yPos); yPos += 10;
        
        blueprint.game_instructions.forEach(game => {
            planDoc.setFontSize(15); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); 
            const gameNameLines = planDoc.splitTextToSize(game.game_name, pageWidth - margin*2);
            planDoc.text(gameNameLines, margin, yPos); yPos += gameNameLines.length * 7 + 5;

            planDoc.setFontSize(12); planDoc.setFont("helvetica", "italic");
            yPos = addPageIfNeededParty(planDoc, yPos, 8, planPageCount, estTotalPlanPages);
            planDoc.text("Setup:", margin, yPos); yPos += 6;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            const setupLines = planDoc.splitTextToSize(game.setup_instructions, pageWidth-margin*2 - 5);
            yPos = addPageIfNeededParty(planDoc, yPos, setupLines.length * 5 + 5, planPageCount, estTotalPlanPages); 
            planDoc.text(setupLines, margin + 5, yPos); yPos += setupLines.length*5 + 5;
            
            planDoc.setFontSize(12); planDoc.setFont("helvetica", "italic");
            yPos = addPageIfNeededParty(planDoc, yPos, 8, planPageCount, estTotalPlanPages);
            planDoc.text("Rules for Kids:", margin, yPos); yPos += 6;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            const rulesLines = planDoc.splitTextToSize(game.rules_for_kids, pageWidth-margin*2 - 5);
            yPos = addPageIfNeededParty(planDoc, yPos, rulesLines.length * 5 + 10, planPageCount, estTotalPlanPages); 
            planDoc.text(rulesLines, margin + 5, yPos); yPos += rulesLines.length*5 + 10;
        });
    }

    addPdfBrandingFooter(planDoc, brandName, planPageCount.current, estTotalPlanPages, userPlan); // Final footer for plan
    files.push({ filename: "Party_Plan.pdf", data: planDoc.output('blob')});

    // --- Generate Printables PDF (Placeholders) ---
    const printablesDoc = new jsPDF();
    let printableYPos = margin;
    let printablePageCount = {current: 1};
    const estTotalPrintablePages = 5; // Placeholder

    printablesDoc.setFontSize(20); printablesDoc.setFont("helvetica", "bold");
    printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 12, printablePageCount, estTotalPrintablePages);
    printablesDoc.text("Party Printables", pageWidth/2, printableYPos, {align: 'center'});
    printableYPos += 15;

    if (blueprint.printable_content?.invitation_text) {
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 10, printablePageCount, estTotalPrintablePages);
        printablesDoc.text("Invitation Text Suggestion", margin, printableYPos); printableYPos += 8;
        printablesDoc.setFontSize(12); printablesDoc.setFont("helvetica", "normal");
        const inviteLines = printablesDoc.splitTextToSize(blueprint.printable_content.invitation_text, pageWidth - margin*2);
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, inviteLines.length * 6 + 15, printablePageCount, estTotalPrintablePages);
        printablesDoc.text(inviteLines, margin, printableYPos); printableYPos += inviteLines.length * 6 + 15;
    }
    
    if (blueprint.printable_content?.thank_you_card_text) {
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 10, printablePageCount, estTotalPrintablePages);
        printablesDoc.text("Thank You Card Text Suggestion", margin, printableYPos); printableYPos += 8;
        printablesDoc.setFontSize(12); printablesDoc.setFont("helvetica", "normal");
        const thanksLines = printablesDoc.splitTextToSize(blueprint.printable_content.thank_you_card_text, pageWidth - margin*2);
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, thanksLines.length * 6 + 15, printablePageCount, estTotalPrintablePages);
        printablesDoc.text(thanksLines, margin, printableYPos); printableYPos += thanksLines.length * 6 + 15;
    }

    if (config.decorBanner) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) { /* new page started */ } else { printablesDoc.addPage(); printablePageCount.current++; } // Force new page for major section
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text("Banner Elements (Placeholder)", pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Design individual banner letters/shapes here for the "${config.theme}" theme. For example, for a "Happy Birthday" banner, you might have pages for each letter.`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
        printablesDoc.setDrawColor(200); printablesDoc.rect(margin, printableYPos, pageWidth - margin*2, 60, 'S');
        printablesDoc.text("e.g., 'H-A-P-P-Y'", margin + 5, printableYPos + 30, {align: 'center', maxWidth: pageWidth - margin*2 -10});
        printableYPos += 70;
    }

    if (config.decorToppers) {
         printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1 && config.decorBanner) { /* Already on a new page from banner perhaps */ } else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text("Cupcake Toppers (Placeholders)", pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Design circular or themed topper shapes here, reflecting the "${config.theme}" theme. Create multiple designs for variety.`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
        for(let i=0; i<3; i++) {
            printablesDoc.circle(margin + 30 + i * 50, printableYPos + 25, 20, 'S');
            printablesDoc.text(`Topper ${i+1}`, margin + 30 + i * 50, printableYPos + 25, {align: 'center'});
        }
        printableYPos += 60;
    }
    
    // Placeholder pages for selected games if any
    if (config.gameMain) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) {} else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text(`Printables for: ${config.gameMain}`, pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Include placeholder designs for any cards, tokens, or sheets needed for the ${config.gameMain} game, themed to "${config.theme}".`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
    }
     if (config.gameMime) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) {} else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text(`Printables for: Charades/Mime Game`, pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Include placeholder designs for charade cards with "${config.theme}" themed words or actions.`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
    }
     if (config.gameBingo) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) {} else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text(`Printables for: Bingo Game`, pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Include placeholder designs for bingo cards and caller cards, themed to "${config.theme}".`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
    }

    addPdfBrandingFooter(printablesDoc, brandName, printablePageCount.current, estTotalPrintablePages, userPlan);
    files.push({ filename: "Party_Printables.pdf", data: printablesDoc.output('blob')});
    
    return files;
  }
};

const BoardGameModule: WorkshopModule<BoardGameConfig, BoardGameBlueprint> = {
  moduleId: 'boardGameGenerator',
  displayName: 'Board Game Generator',
  icon: NotebookText,
  isPremium: true,
  categorySuggestion: 'party-games-planners',
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<BoardGameConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onConfigChange({ ...config, [e.target.name]: e.target.value });
    return (
      <div className="space-y-4">
        <div>
          <label htmlFor="gameTheme" className="form-label">Game Theme *</label>
          <input type="text" name="gameTheme" id="gameTheme" value={config.gameTheme || ""} onChange={handleFormChange} className="form-input mt-1" required />
        </div>
        <div>
          <label htmlFor="playerCount" className="form-label">Number of Players *</label>
          <input type="text" name="playerCount" id="playerCount" value={config.playerCount || ""} onChange={handleFormChange} className="form-input mt-1" placeholder="e.g., 2-4 players" required />
        </div>
        <div>
          <label htmlFor="gameObjective" className="form-label">Main Objective of the Game *</label>
          <textarea name="gameObjective" id="gameObjective" value={config.gameObjective || ""} onChange={handleFormChange} rows={3} className="form-input mt-1" required placeholder="e.g., Be the first to reach the castle."/>
        </div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const prompt = `
You are a creative board game designer for children.
Based on the following configuration, generate the core components for a new board game.

Game Theme: "${config.gameTheme}"
Player Count: "${config.playerCount}"
Game Objective: "${config.gameObjective}"

Your task is to generate:
1. "gameTitle": A catchy and theme-appropriate title for the board game.
2. "gameRules": A simple, clear, and complete set of rules for children to understand. Structure it with headings like "Setup", "How to Play", and "Winning the Game". Use markdown for formatting.
3. "boardDesignPrompt": A detailed and imaginative prompt for an AI image generator (like Imagen) to create the game board. Describe the visual elements, paths, start/finish points, and any special spaces, all fitting the theme.

Output a single, valid JSON object with these three keys.
  `;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonFromAiResponse(response.text) as BoardGameBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const safeTitle = (blueprint.gameTitle || projectTitle).replace(/ /g, '_');

    // Create PDF for the game rules
    const rulesDoc = new jsPDF();
    const margin = 20;
    const pageWidth = rulesDoc.internal.pageSize.getWidth();
    rulesDoc.setFontSize(22);
    rulesDoc.setFont('helvetica', 'bold');
    rulesDoc.text(blueprint.gameTitle, pageWidth / 2, margin, { align: 'center' });
    rulesDoc.setFontSize(12);
    rulesDoc.setFont('helvetica', 'normal');
    const rulesLines = rulesDoc.splitTextToSize(blueprint.gameRules, pageWidth - margin * 2);
    rulesDoc.text(rulesLines, margin, margin + 20);
    addPdfBrandingFooter(rulesDoc, brandName, undefined, undefined, userPlan);
    files.push({ filename: `${safeTitle}_Rules.pdf`, data: rulesDoc.output('blob') });

    // Create a placeholder PDF for the game board
    const boardDoc = new jsPDF('l', 'mm', 'a3'); // Landscape A3 for a game board
    const boardPageWidth = boardDoc.internal.pageSize.getWidth();
    boardDoc.setFontSize(18);
    boardDoc.text("Game Board (AI Design Placeholder)", boardPageWidth / 2, margin, { align: 'center' });
    boardDoc.setFontSize(10);
    const promptLines = boardDoc.splitTextToSize(`AI Image Prompt for Board: ${blueprint.boardDesignPrompt}`, boardPageWidth - margin * 2);
    boardDoc.text(promptLines, margin, margin + 20);
    boardDoc.text("Use the prompt above with an AI image generator to create the board, then print and assemble.", margin, margin + 20 + promptLines.length * 5 + 10);
    addPdfBrandingFooter(boardDoc, brandName, undefined, undefined, userPlan);
    files.push({ filename: `${safeTitle}_Board_Placeholder.pdf`, data: boardDoc.output('blob') });

    return files;
  },
};


const MarketingContentEngineModule: WorkshopModule<MarketingContentEngineConfig, MarketingContentEngineBlueprint> = {
    moduleId: 'marketingContentEngine',
    displayName: 'Marketing Content Engine',
    icon: Brain,
    isPremium: true,
    categorySuggestion: 'marketing & seo',
    renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData, aiRef, allProjects) => {
        const config = currentConfig as Partial<MarketingContentEngineConfig>;
        const handleProjectSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
            onConfigChange({ ...config, selectedProjectId: e.target.value || null });
        };

        if (!allProjects || allProjects.length === 0) {
            return <p className="text-sm text-orange-600 bg-orange-50 p-3 rounded-md">No projects available to generate marketing content for. Please create some projects first.</p>;
        }

        return (
            <div className="space-y-4">
                <div>
                    <label htmlFor="selectedProjectId" className="block text-sm font-medium text-stone-700">Select Project to Generate Marketing For *</label>
                    <select
                        name="selectedProjectId"
                        id="selectedProjectId"
                        value={config.selectedProjectId || ""}
                        onChange={handleProjectSelection}
                        className="form-select mt-1 bg-white"
                        required
                    >
                        <option value="" disabled>-- Select a Project --</option>
                        {allProjects.map(proj => (
                            <option key={proj.id} value={proj.id}>{proj.title} ({AVAILABLE_MODULES[proj.productType]?.displayName || proj.productType})</option>
                        ))}
                    </select>
                </div>
                <p className="text-xs text-stone-500">The AI will use the selected project's theme, content, and components to generate tailored marketing materials.</p>
            </div>
        );
    },
    generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle, visualStylePrompt, allProjects, availableVisualStyles) => {
        if (!aiRef.current) throw new Error("AI client not initialized.");
        if (!config.selectedProjectId) throw new Error("No project selected for marketing content generation.");
        if (!allProjects) throw new Error("Project list not available.");
        if (!availableVisualStyles) throw new Error("Visual styles list not available.");

        const selectedProject = allProjects.find(p => p.id === config.selectedProjectId);
        if (!selectedProject) throw new Error("Selected project not found.");

        const projectSummaryJson = JSON.stringify({
            title: selectedProject.title,
            productType: AVAILABLE_MODULES[selectedProject.productType]?.displayName || selectedProject.productType,
            config: selectedProject.configData,
            blueprint_summary: JSON.stringify(selectedProject.generatedData).substring(0, 300) + '...',
            visual_style: availableVisualStyles.find(vs => vs.id === selectedProject.visualStyleId)?.name || 'Default'
        });

        const prompt = `You are an expert TPT and Etsy seller, specializing in educational digital products. Based on the following project summary, generate a complete marketing kit.

Project Summary:
${projectSummaryJson}

Valid Holidays List: Christmas, Easter, Halloween, Father's Day, Mother's Day, New Year's, Thanksgiving, Valentine's Day.
Valid Occasions List: Birthday, Anniversary, Baby Shower, Back to School, Graduation.

Your output must be a valid JSON object containing:
{
  "tptTitle": "A title optimized for the TPT platform.",
  "tptDescription": "A detailed description for a teacher audience.",
  "etsyTitle": "A title optimized for the Etsy platform.",
  "etsyDescription": "A description for a parent/gift-buyer audience.",
  "tags": "An array of 13 relevant keywords for both platforms.",
  "suggested_holiday": "A string suggesting the single most relevant holiday from the provided list, or null.",
  "suggested_occasion": "A string suggesting the single most relevant occasion from the provided list, or null."
}`;
        
        const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
        return parseJsonFromAiResponse(response.text) as MarketingContentEngineBlueprint;
    },
    generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
        const files: FileItem[] = [];

        const marketingContent = `
--- TPT (Teachers Pay Teachers) ---

TPT Title:
${blueprint.tptTitle}

TPT Description:
${blueprint.tptDescription}


--- Etsy ---

Etsy Title:
${blueprint.etsyTitle}

Etsy Description:
${blueprint.etsyDescription}


--- Shared Marketing ---

Tags (for both platforms, copy one per line):
${(blueprint.tags || []).join('\n')}

Suggested Holiday: ${blueprint.suggested_holiday || 'N/A'}
Suggested Occasion: ${blueprint.suggested_occasion || 'N/A'}
        `;
        files.push({ filename: "TPT_and_Etsy_Marketing_Kit.txt", data: new Blob([marketingContent], { type: 'text/plain;charset=utf-8' }) });
        
        return files;
    }
};


export const AVAILABLE_MODULES: Record<string, WorkshopModule<any, any>> = {
  [WorkshopKitModule.moduleId]: WorkshopKitModule,
  [StoryBookStudioModule.moduleId]: StoryBookStudioModule,
  [UltimatePartyPlannerModule.moduleId]: UltimatePartyPlannerModule,
  [BoardGameModule.moduleId]: BoardGameModule,
  [MarketingContentEngineModule.moduleId]: MarketingContentEngineModule,
};

// Lazy Loaded Admin Panel
const AdminPanelLazy = lazy(() => import('./AdminPanel'));
// Lazy Loaded Client Edit Page
const ClientEditPageLazy = lazy(() =>
  import('./ClientEditPage').then(module => ({ default: module.ClientEditPage }))
  .catch(err => { console.error("ClientEditPage chunk failed to load", err); return { default: () => <p>Error loading Client Edit Page. Check console.</p> }; })
);

const ProductPipelineEngineLazy = lazy(() =>
  import('./ProductPipelineEngine').then(module => ({ default: module.ProductPipelineEngine }))
  .catch(err => { console.error("ProductPipelineEngine chunk failed to load", err); return { default: () => <p>Error loading Product Pipeline Engine. Check console.</p> }; })
);

const LiteColoringPageGeneratorLazy = lazy(() =>
  import('./LiteColoringPageGenerator').then(module => ({ default: module.LiteColoringPageGenerator }))
  .catch(err => { console.error("LiteColoringPageGenerator chunk failed to load", err); return { default: () => <p>Error loading Lite Coloring Page Generator. Check console.</p> }; })
);

const LiteMemoryGameGeneratorLazy = lazy(() =>
  import('./LiteMemoryGameGenerator').then(module => ({ default: module.LiteMemoryGameGenerator }))
  .catch(err => { console.error("LiteMemoryGameGenerator chunk failed to load", err); return { default: () => <p>Error loading Lite Memory Game Generator. Check console.</p> }; })
);


export type ActiveView = 'dashboard' | 'createProject' | 'editProject' | 'globalSettings' | 'categories' | 'tags' | 'visualStyles' | 'adminPanel' | 'upgradeToPremium' | 'clientEditPage' | 'productPipeline' | 'login' | 'signup' | 'workspaces' | 'liteColoringPage' | 'liteMemoryGame' | 'pricing';

type UpgradeReason = 'ai_limit' | 'project_limit' | 'premium_module' | null;
const UpgradeReasonContext = createContext<UpgradeReason>(null);

// --- Refactored "View" Components ---

const DashboardView: React.FC<{
  projects: Project[];
  isLoading: boolean;
  setCurrentProject: (project: Project) => void;
  setActiveView: (view: ActiveView) => void;
  handleDeleteProject: (projectId: string) => void;
}> = ({ projects, isLoading, setCurrentProject, setActiveView, handleDeleteProject }) => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-purple-700 mb-6">Dashboard</h2>
    {isLoading && <Loader2 className="animate-spin mb-4" />}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map(project => (
        <div key={project.id} className="bg-white p-5 rounded-lg shadow-lg border border-purple-200 hover:shadow-xl transition-shadow">
          <h3 className="text-xl font-semibold text-purple-600 mb-2">{project.title}</h3>
          <p className="text-sm text-stone-500 mb-1">Type: {AVAILABLE_MODULES[project.productType]?.displayName || project.productType}</p>
          <p className="text-sm text-stone-500 mb-3">Last Updated: {project.updatedDate ? new Date(typeof project.updatedDate === 'string' ? project.updatedDate : project.updatedDate.toDate()).toLocaleDateString() : 'N/A'}</p>
          <div className="flex space-x-2">
            <button onClick={() => { setCurrentProject(project); setActiveView('editProject'); }} className="btn-secondary-sm flex items-center gap-1.5"><Edit3 size={14}/> Edit</button>
            <button onClick={() => handleDeleteProject(project.id)} className="btn-danger-sm flex items-center gap-1.5"><Trash2 size={14}/> Delete</button>
          </div>
        </div>
      ))}
      {projects.length === 0 && !isLoading && <p className="text-stone-600 col-span-full">No projects yet. Get started by creating one!</p>}
    </div>
  </div>
);

const CreateProjectView: React.FC<{
  userProfile: UserProfile | null;
  isLoading: boolean;
  setActiveView: (view: ActiveView) => void;
  setUpgradeReason: (reason: UpgradeReason) => void;
  setErrorMessage: (message: string | null) => void;
  handleCreateProject: (productType: string, initialConfig: Record<string, any>) => void;
}> = ({ userProfile, isLoading, setActiveView, setUpgradeReason, setErrorMessage, handleCreateProject }) => (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-purple-700 mb-8">Create New Project</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(AVAILABLE_MODULES).map(module => (
          <button 
            key={module.moduleId} 
            onClick={() => {
              if (module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator') {
                setUpgradeReason('premium_module');
                setErrorMessage(`The "${module.displayName}" module is a Premium feature. Please upgrade.`);
                setActiveView('upgradeToPremium');
              } else {
                handleCreateProject(module.moduleId, {});
              }
            }}
            disabled={isLoading || (module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator')}
            className={`p-6 bg-white rounded-lg shadow-lg border-2 text-left transition-all hover:shadow-xl hover:border-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-1 ${module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator' ? 'border-yellow-400 bg-yellow-50 cursor-not-allowed relative' : 'border-purple-200'}`}
          >
            {module.isPremium && (
              <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold
                               ${(userProfile?.plan === 'premium' || userProfile?.plan === 'creator') ? 'bg-green-100 text-green-700' : 'bg-yellow-200 text-yellow-800'}`}>
                <Star size={12} className="inline mr-1" />
                {(userProfile?.plan === 'premium' || userProfile?.plan === 'creator') ? 'Premium Unlocked' : 'Premium'}
              </div>
            )}
            <module.icon size={32} className="mb-3 text-purple-600" />
            <h3 className="text-xl font-semibold text-purple-700 mb-1">{module.displayName}</h3>
            <p className="text-sm text-stone-500">Generates a {module.displayName.toLowerCase()}. {module.categorySuggestion ? `Ideal for ${module.categorySuggestion}.` : ''}</p>
          </button>
        ))}
      </div>
    </div>
);

const WorkshopEditorView: React.FC<{
    currentProject: Project;
    // State Setters
    setCurrentProject: React.Dispatch<React.SetStateAction<Project | null>>;
    setActiveView: (view: ActiveView) => void;
    setShowAddComponentModal: (show: boolean) => void;
    // Data
    userProfile: UserProfile | null;
    visualStyles: VisualStyle[];
    projects: Project[]; // For marketing module
    isGiftModeActive: boolean;
    personalizationData: PersonalizationData;
    // Handlers
    handleUpdateProject: (data: Partial<Project>) => Promise<void>;
    handleGenerateBlueprint: () => Promise<void>;
    handleGenerateFinalAssets: () => Promise<void>;
    handleAddSuggestedComponents: () => Promise<void>;
    handleRemoveComponent: (id: string) => void;
    handleMarketplaceDataChange: (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => void;
    handlePublishToMarketplace: (status: 'live' | 'private') => void;
    handleGenerateVideoScript: () => Promise<void>;
    handleConceptualVeoGeneration: () => void;
    handleGenerateAnimatedVideo: () => Promise<void>; // NOU: Handler pentru video
    // Other
    isLoading: boolean;
    aiRef: React.RefObject<GoogleGenAI | null>;
}> = ({
    currentProject, setCurrentProject, setActiveView, setShowAddComponentModal,
    userProfile, visualStyles, projects, isGiftModeActive, personalizationData,
    handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents,
    handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace, handleGenerateAnimatedVideo,
    handleGenerateVideoScript, handleConceptualVeoGeneration,
    isLoading, aiRef
}) => {
    const module = AVAILABLE_MODULES[currentProject.productType];
    if (!module) return <p>Unknown project type: {currentProject.productType}. Please select a project from the dashboard.</p>;

    const handleConfigChange = (newConfig: Record<string, any>) => {
        setCurrentProject(prev => prev ? {...prev, configData: newConfig} : null);
    };

    return (
        <div className="p-6">
            <button onClick={() => setActiveView('dashboard')} className="btn-secondary-outline mb-6 text-sm flex items-center gap-1.5"><ChevronLeft size={16}/> Back to Dashboard</button>
            <h2 className="text-3xl font-bold text-purple-700 mb-2">{currentProject.title}</h2>
            <input type="text" value={currentProject.title} onChange={(e) => setCurrentProject(p => p ? {...p, title:e.target.value} : null)} onBlur={() => handleUpdateProject({ title: currentProject.title })} className="form-input mb-4 text-2xl font-semibold w-full max-w-lg"/>

            {/* V50: Conditional rendering for interactive editor */}
            {module.renderInteractiveEditor && currentProject.generatedData?.storyboard ? (
                // --- Interactive Editor View ---
                module.renderInteractiveEditor(currentProject, (updatedData) => handleUpdateProject(updatedData))
            ) : (
                // --- Standard Editor View ---
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                    {/* --- 1. Configuration --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">1. Configuration ({module.displayName})</h3>
                        {module.renderConfigForm(currentProject.configData, handleConfigChange, isGiftModeActive, personalizationData, aiRef, module.moduleId === 'marketingContentEngine' ? projects : undefined)}
                    </div>


                    {/* --- 2. AI Blueprint --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">2. AI Blueprint</h3>
                        <button onClick={handleGenerateBlueprint} disabled={isLoading || !aiRef.current} className="btn-primary-outline mb-4 flex items-center gap-1.5">
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={16}/>} Generate/Regenerate Blueprint
                        </button>
                        {currentProject.generatedData && (
                            <div className="space-y-2 text-sm text-stone-700 bg-slate-50 p-3 rounded-md mt-4">
                                <p><strong>Title:</strong> {currentProject.generatedData.guideTitle || currentProject.generatedData.storyTitle || currentProject.generatedData.etsyTitle || currentProject.generatedData.tptTitle || 'N/A'}</p>
                                <p><strong>Intro/Plot/Desc:</strong> {(currentProject.generatedData.guideIntroduction || currentProject.generatedData.etsyDescription || JSON.stringify(currentProject.generatedData.plotOutline?.[0])).substring(0,150)}...</p>
                                {currentProject.generatedData.suggested_component_list && currentProject.generatedData.suggested_component_list.length > 0 && (
                                    <div className="mt-3 pt-3 border-t">
                                        <p className="font-semibold text-purple-500">AI Suggested Components:</p>
                                        <ul className="list-disc list-inside text-xs">
                                            {currentProject.generatedData.suggested_component_list.map((s: any, i:number) => <li key={i}>{s.name} ({s.type})</li>)}
                                        </ul>
                                        <button onClick={handleAddSuggestedComponents} className="btn-secondary-sm mt-2 flex items-center gap-1.5">
                                            <ListPlus size={14}/> Add Suggested Components
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                     </div>
                    
                    {/* --- 3. Project Components --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">3. Project Components</h3>
                        {(currentProject.components || []).map(comp => (
                            <div key={comp.id} className="flex justify-between items-center p-2 border-b last:border-b-0">
                                <span>{comp.name} <span className="text-xs text-stone-500">({AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === comp.type)?.name || comp.type})</span></span>
                                {comp.config && Object.keys(comp.config).length > 0 && 
                                    <span className="text-xs text-blue-500 ml-2 truncate max-w-[150px]" title={JSON.stringify(comp.config)}>
                                        {Object.entries(comp.config).map(([k,v]) => `${k}:${String(v).substring(0,15)}..`).join(', ')}
                                    </span>
                                }
                                <button onClick={() => handleRemoveComponent(comp.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                            </div>
                        ))}
                        <button onClick={() => setShowAddComponentModal(true)} className="btn-secondary-outline mt-3 text-sm flex items-center gap-1.5"><PlusCircle size={16}/> Add Component</button>
                    </div>

                    {/* --- Video Script --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">Video Script (Optional)</h3>
                        <textarea 
                            value={currentProject.videoScriptPrompt || ""} 
                            onChange={(e) => handleUpdateProject({ videoScriptPrompt: e.target.value })}
                            placeholder="Enter existing script or generate one..."
                            rows={4} className="form-input w-full mb-2"
                        />
                        <div className="flex flex-wrap gap-2">
                            <button 
                                onClick={handleGenerateVideoScript} 
                                disabled={isLoading || !aiRef.current || !currentProject.generatedData}
                                className="btn-secondary-outline text-sm flex items-center gap-1.5"
                            >
                               {isLoading ? <Loader2 className="animate-spin" size={16}/> : <Video size={16}/>} Generate Video Script (AI)
                            </button>
                            {currentProject.videoScriptPrompt && (
                                <button 
                                    onClick={handleConceptualVeoGeneration} 
                                    disabled={isLoading}
                                    className="btn-success-outline text-sm flex items-center justify-center gap-1.5"
                                >
                                   {isLoading ? <Loader2 className="animate-spin" size={16}/> : <PlayIcon size={16}/>} Generează Video cu Veo
                                </button>
                            )}
                        </div>
                    </div>
                </div>
                
                 {/* --- Right Column: Settings & Actions --- */}
                 <div className="space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">Project Settings</h3>
                        <div>
                            <label htmlFor="visualStyle" className="form-label">Visual Style</label>
                            <select id="visualStyle" value={currentProject.visualStyleId || ""} onChange={(e) => handleUpdateProject({ visualStyleId: e.target.value })} className="form-select mt-1 bg-white">
                                <option value="">None (Use default)</option>
                                {visualStyles.map(vs => <option key={vs.id} value={vs.id}>{vs.name}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    {userProfile?.isAdmin && (
                        <div className="bg-white p-5 rounded-lg shadow-md border border-yellow-300">
                            <h3 className="text-xl font-semibold text-yellow-800 mb-3 flex items-center gap-2"><Star size={20} className="text-yellow-600"/> Marketplace Listing</h3>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="publicDescription" className="form-label">Public Description</label>
                                    <textarea id="publicDescription" value={currentProject.marketplaceData?.publicDescription || ''} onChange={(e) => handleMarketplaceDataChange('publicDescription', e.target.value)} className="form-input mt-1" rows={4} placeholder="Engaging description for the marketplace..."/>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="price" className="form-label">Price ($)</label>
                                        <input type="number" id="price" value={currentProject.marketplaceData?.price ?? 0} onChange={(e) => handleMarketplaceDataChange('price', parseFloat(e.target.value) || 0)} className="form-input mt-1"/>
                                    </div>
                                    <div>
                                        <label htmlFor="coverImageUrl" className="form-label">Cover Image URL</label>
                                        <input type="text" id="coverImageUrl" value={currentProject.marketplaceData?.coverImageUrl || ''} onChange={(e) => handleMarketplaceDataChange('coverImageUrl', e.target.value)} className="form-input mt-1" placeholder="https://example.com/image.png"/>
                                    </div>
                                </div>
                                <div className="mt-2 text-sm">
                                    <strong>Status: </strong> 
                                    <span className={`font-semibold capitalize px-2 py-0.5 rounded-full text-xs ${ currentProject.marketplaceStatus === 'live' ? 'text-green-800 bg-green-100' : currentProject.marketplaceStatus === 'pending_review' ? 'text-orange-800 bg-orange-100' : currentProject.marketplaceStatus === 'rejected' ? 'text-red-800 bg-red-100' : 'text-stone-700 bg-stone-100'}`}>
                                        {currentProject.marketplaceStatus?.replace('_', ' ') || 'Private'}
                                    </span>
                                </div>
                                <div className="flex gap-2 pt-3 border-t">
                                    <button onClick={() => handlePublishToMarketplace('live')} className="btn-success-outline flex-1 text-sm disabled:opacity-50" disabled={isLoading || currentProject.marketplaceStatus === 'live'}>Publish to Marketplace</button>
                                    <button onClick={() => handlePublishToMarketplace('private')} className="btn-secondary-outline flex-1 text-sm disabled:opacity-50" disabled={isLoading || currentProject.marketplaceStatus === 'private'}>Unpublish</button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">Actions</h3>
                        <div className="space-y-3">
                            <button onClick={() => handleUpdateProject({})} disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-1.5">
                                <Save size={16}/> Save Project Changes
                            </button>
                            <button onClick={handleGenerateFinalAssets} disabled={isLoading || !currentProject.generatedData || !aiRef.current} className="btn-success w-full flex items-center justify-center gap-1.5">
                                {isLoading ? <Loader2 className="animate-spin"/> : <Download size={16}/>} Generate & Download Final Assets
                            </button>
                            <div className="border-t border-stone-200 my-2"></div>
                            <button 
                                onClick={handleGenerateAnimatedVideo} 
                                disabled={isLoading || !currentProject.generatedData?.socialStory?.every(s => s.currentImageUrl)}
                                className="btn-primary w-full flex items-center justify-center gap-1.5 disabled:bg-purple-300 disabled:cursor-not-allowed"
                                title={!currentProject.generatedData?.socialStory?.every(s => s.currentImageUrl) ? "Generează toate imaginile scenelor mai întâi" : "Creează un video animat"}
                            >
                                {isLoading ? <Loader2 className="animate-spin"/> : <Video size={16}/>} Generate Animated Video (Veo)
                            </button>
                            {currentProject.animatedVideoUrl && (
                                <a href={currentProject.animatedVideoUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary-outline w-full flex items-center justify-center gap-1.5 mt-2">Vezi Video</a>
                            )}
                        </div>
                    </div>
                </div>
                </div>
            )}
            </div>
        </div>
    );
};

const GlobalSettingsView: React.FC<{
  appSettings: AppSettings;
  handleSaveGlobalSettings: (newSettings: AppSettings) => void;
}> = ({ appSettings, handleSaveGlobalSettings }) => (
    <div className="p-6 max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-purple-700 mb-6">Global Settings</h2>
        <div className="bg-white p-6 rounded-lg shadow-md border border-purple-100">
            <div className="space-y-4">
            <div><label htmlFor="apiKey" className="form-label">Gemini API Key *</label><input type="password" id="apiKey" value={appSettings.apiKey} onChange={(e) => handleSaveGlobalSettings({...appSettings, apiKey: e.target.value})} className="form-input mt-1" placeholder="Enter your Gemini API Key"/></div>
            <div><label htmlFor="brandName" className="form-label">Brand Name</label><input type="text" id="brandName" value={appSettings.brandName} onChange={(e) => handleSaveGlobalSettings({...appSettings, brandName: e.target.value})} className="form-input mt-1"/></div>
            <div><label htmlFor="defaultLanguage" className="form-label">Default Language</label><select id="defaultLanguage" value={appSettings.defaultLanguage} onChange={(e) => handleSaveGlobalSettings({...appSettings, defaultLanguage: e.target.value})} className="form-select mt-1 bg-white"><option value="en">English</option><option value="es">Español</option><option value="fr">Français</option></select></div>
            <p className="text-xs text-stone-500">API Key is stored locally in your browser and never sent to our servers.</p>
            </div>
        </div>
    </div>
);

const WorkspacesView: React.FC<{
    userWorkspaces: UserWorkspace[];
    activeWorkspace: UserWorkspace | null;
    isLoadingWorkspaces: boolean;
    setActiveWorkspace: (ws: UserWorkspace) => void;
    setShowCreateWorkspaceModal: (show: boolean) => void;
}> = ({ userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal }) => (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-purple-700 mb-6">Your Workspaces</h2>
       <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-6 flex items-center gap-1.5">
          <PlusCircle size={16}/> Create New Workspace
      </button>
      {isLoadingWorkspaces && <Loader2 className="animate-spin text-purple-500 mb-4" />}
      <div className="space-y-4">
        {userWorkspaces.map(ws => (
          <div key={ws.id} 
               className={`p-4 rounded-lg border cursor-pointer transition-all ${activeWorkspace?.id === ws.id ? 'bg-purple-100 border-purple-500 shadow-md' : 'bg-white border-stone-200 hover:border-purple-300'}`}
               onClick={() => setActiveWorkspace(ws)}>
            <h3 className={`font-semibold ${activeWorkspace?.id === ws.id ? 'text-purple-700' : 'text-stone-800'}`}>{ws.workspace_name}</h3>
            <p className="text-xs text-stone-500">Owner: {ws.user_email || ws.owner_user_id.substring(0,10)}...</p>
            {activeWorkspace?.id === ws.id && <CheckCircle size={18} className="text-purple-600 inline-block ml-2"/>}
          </div>
        ))}
        {userWorkspaces.length === 0 && !isLoadingWorkspaces && <p>No workspaces found. Create one to get started!</p>}
      </div>
    </div>
);

const TaxonomiesManagerView: React.FC<{
    title: string;
    items: Array<{id: string; name: string; slug?: string; prompt?: string; isDefault?: boolean }>;
    collectionName: "workshopCategories" | "workshopTags" | "visualStyles";
    activeWorkspace: UserWorkspace | null;
    setIsLoading: (loading: boolean) => void;
    setErrorMessage: (message: string | null) => void;
    setInfoMessage: (message: string | null) => void;
}> = ({ title, items, collectionName, activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage }) => {
    
    type T = {id: string; name: string; slug?: string; prompt?: string; isDefault?: boolean };
    const [editingItem, setEditingItem] = useState<Partial<T> | null>(null);

    const handleSave = async (itemToSave: Partial<T>) => {
      if (!activeWorkspace) { setErrorMessage("Active workspace not set."); return; }
      if (!itemToSave.name) { setErrorMessage("Name is required."); return; }
      setIsLoading(true);
      const collRef = collection(db, "workspaces", activeWorkspace.id, collectionName);
      try {
        if (itemToSave.id) {
          const itemRef = doc(collRef, itemToSave.id);
          await updateDoc(itemRef, { ...itemToSave, updatedAt: serverTimestamp() });
        } else {
          let dataToCreate: any = { ...itemToSave, createdAt: serverTimestamp() };
          if (collectionName === 'workshopCategories' || collectionName === 'workshopTags') {
            const baseSlug = itemToSave.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
            dataToCreate.slug = `${baseSlug}-${Date.now().toString().slice(-4)}`; 
          }
          await addDoc(collRef, dataToCreate);
        }
        setEditingItem(null);
        setInfoMessage(`${title.slice(0,-1)} saved.`);
      } catch (error) { console.error(`Error saving ${title.slice(0,-1)}:`, error); setErrorMessage(`Failed to save ${title.slice(0,-1)}.`);}
      setIsLoading(false);
    };

    const handleDelete = async (itemId: string) => {
      if (!activeWorkspace) { setErrorMessage("Active workspace not set."); return; }
      if (!confirm(`Are you sure you want to delete this ${title.slice(0,-1)}?`)) return;
      setIsLoading(true);
      try {
        await deleteDoc(doc(db, "workspaces", activeWorkspace.id, collectionName, itemId));
        setInfoMessage(`${title.slice(0,-1)} deleted.`);
      } catch (error) { console.error(`Error deleting ${title.slice(0,-1)}:`, error); setErrorMessage(`Failed to delete ${title.slice(0,-1)}.`);}
      setIsLoading(false);
    };
    
    return (
      <div className="p-6">
        <h2 className="text-3xl font-bold text-purple-700 mb-6">{title}</h2>
        <button onClick={() => setEditingItem({ name: '' })} className="btn-primary mb-6 flex items-center gap-1.5"><PlusCircle size={16}/> Add New {title.slice(0,-1)}</button>
        {editingItem && (
          <Modal title={`${editingItem.id ? 'Edit' : 'Add New'} ${title.slice(0,-1)}`} onClose={() => setEditingItem(null)}>
            <div className="space-y-4">
              <div><label className="form-label">Name *</label><input type="text" value={editingItem.name || ''} onChange={e => setEditingItem({...editingItem, name: e.target.value})} className="form-input mt-1" required/></div>
              {collectionName === 'visualStyles' && (
                  <div><label className="form-label">AI Prompt *</label><textarea value={(editingItem as Partial<VisualStyle>).prompt || ''} onChange={e => setEditingItem({...editingItem, prompt: e.target.value})} rows={4} className="form-input mt-1" required/></div>
              )}
               <div className="flex items-center">
                  <input type="checkbox" id="isDefault" checked={!!editingItem.isDefault} onChange={e => setEditingItem({...editingItem, isDefault: e.target.checked})} className="form-checkbox" />
                  <label htmlFor="isDefault" className="ml-2 text-sm text-stone-700">Set as Default</label>
              </div>
              <div className="flex justify-end space-x-2"><button onClick={() => setEditingItem(null)} className="btn-secondary-outline">Cancel</button><button onClick={() => handleSave(editingItem)} className="btn-primary">Save</button></div>
            </div>
          </Modal>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-lg shadow border border-purple-100">
              <h3 className="text-lg font-semibold text-purple-600">{item.name} {item.isDefault && <Star size={14} className="inline text-yellow-500 ml-1"/>}</h3>
              {item.slug && <p className="text-xs text-stone-500">Slug: {item.slug}</p>}
              {item.prompt && <p className="text-xs text-stone-500 truncate" title={item.prompt}>Prompt: {item.prompt.substring(0,50)}...</p>}
              <div className="mt-3 flex space-x-2">
                <button onClick={() => setEditingItem(item)} className="btn-secondary-sm flex items-center gap-1"><Edit3 size={12}/> Edit</button>
                <button onClick={() => handleDelete(item.id)} className="btn-danger-sm flex items-center gap-1"><Trash2 size={12}/> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
};

const PricingPageView: React.FC<{
  setActiveView: (view: ActiveView) => void;
}> = ({ setActiveView }) => (
    <div className="p-6 max-w-4xl mx-auto text-center">
      <h2 className="text-4xl font-bold text-purple-700 mb-4">Choose Your Plan</h2>
      <p className="text-stone-600 mb-10 max-w-2xl mx-auto">Select the plan that best fits your creative needs. Unlock more features and power with Premium.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Free Plan */}
        <div className="border-2 border-stone-300 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-stone-800">Free</h3>
          <p className="text-4xl font-extrabold my-4">$0 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_PROJECTS} Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_AI_GENERATIONS_PER_MONTH} AI Generations/month</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to Standard Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Access to Premium Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Priority Support</li>
          </ul>
          <button className="w-full btn-secondary-outline" disabled>Your Current Plan</button>
        </div>

        {/* Premium Plan */}
        <div className="border-2 border-purple-500 rounded-lg p-8 relative shadow-lg">
          <div className="absolute top-0 -translate-y-1/2 left-1/2 -translate-x-1/2 bg-purple-500 text-white px-4 py-1 text-sm font-semibold rounded-full">
            MOST POPULAR
          </div>
          <h3 className="text-2xl font-bold text-purple-700">Premium</h3>
          <p className="text-4xl font-extrabold my-4">$15 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Unlimited Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Unlimited AI Generations</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to All Modules</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Commercial License</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Priority Support</li>
          </ul>
           <button 
                onClick={() => setActiveView('upgradeToPremium')}
                className="w-full btn-primary text-lg py-3 flex items-center justify-center gap-2"
            >
                <Sparkles size={20}/>
                Upgrade Now
            </button>
             <p className="text-xs text-stone-500 mt-2">You will be redirected to our secure payment provider.</p>
        </div>
      </div>
    </div>
);


const AIPlayLearnStudioApp: React.FC = () => {
  const { currentUser, loading: authLoading, logout } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [appSettings, setAppSettings] = useGlobalAppSettings();
  const [projects, setProjects] = useState<Project[]>([]);
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(false); // General loading for operations like blueprint/asset gen
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true); // Specific for workspace loading
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [showAddComponentModal, setShowAddComponentModal] = useState(false);
  const [newComponentName, setNewComponentName] = useState('');
  const [newComponentType, setNewComponentType] = useState<string>(AVAILABLE_COMPONENT_TYPES[0]?.id || '');

  const [componentToConfigure, setComponentToConfigure] = useState<Omit<WorkshopComponent, 'id'> | null>(null);
  const [currentConfigForModal, setCurrentConfigForModal] = useState<Record<string, any>>({});
  const [showComponentConfigModal, setShowComponentConfigModal] = useState(false);

  const [categories, setCategories] = useState<WorkshopCategory[]>([]);
  const [tags, setTags] = useState<WorkshopTag[]>([]);
  const [visualStyles, setVisualStyles] = useState<VisualStyle[]>([]);
  const [selectedVisualStyle, setSelectedVisualStyle] = useState<VisualStyle | null>(null);
  const [isGiftModeActive, setIsGiftModeActive] = useState(false);
  const [personalizationData, setPersonalizationData] = useState<PersonalizationData>(initialPersonalizationData);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [activeClientAccessKey, setActiveClientAccessKey] = useState<string | null>(null); 
  const [activeWorkspace, setActiveWorkspace] = useState<UserWorkspace | null>(null);
  const [userWorkspaces, setUserWorkspaces] = useState<UserWorkspace[]>([]);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>(null);
  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [isWorkspaceSwitcherOpen, setIsWorkspaceSwitcherOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  
  const aiRef = useRef<GoogleGenAI | null>(null);
  const stripePromise = useRef<Promise<Stripe | null> | null>(null);
  const functionsInstance = useRef(getFunctions(firebaseApp)); // Initialize Firebase Functions


  useEffect(() => {
    if (currentUser) {
      const userDocRef = doc(db, "users", currentUser.uid);
      const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else {
          console.log("No user profile found in Firestore, might be created by function shortly.");
        }
      }, (error) => {
        console.error("Error fetching user profile:", error);
        setErrorMessage("Could not load your user profile.");
      });
      
      // Fetch user's workspaces based on workspace_members collection
      setIsLoadingWorkspaces(true);
      const membershipsQuery = query(collection(db, "workspace_members"), where("userId", "==", currentUser.uid));
      const unsubscribeMemberships = onSnapshot(membershipsQuery, async (membershipSnapshot) => {
        const workspaceIds = membershipSnapshot.docs.map(doc => (doc.data() as UserWorkspaceMembership).workspaceId);
        if (workspaceIds.length > 0) {
          const fetchedWorkspaces: UserWorkspace[] = [];
          for (const wsId of workspaceIds) {
            const workspaceDocRef = doc(db, "workspaces", wsId);
            const workspaceDocSnap = await getDoc(workspaceDocRef);
            if (workspaceDocSnap.exists()) {
              fetchedWorkspaces.push({ id: workspaceDocSnap.id, ...workspaceDocSnap.data() } as UserWorkspace);
            }
          }
          setUserWorkspaces(fetchedWorkspaces);
          if (fetchedWorkspaces.length > 0 && !activeWorkspace) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          } else if (fetchedWorkspaces.length > 0 && activeWorkspace && !fetchedWorkspaces.find(ws => ws.id === activeWorkspace.id)) {
            // If current active workspace is no longer in the list, default to first
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setUserWorkspaces([]);
          setActiveWorkspace(null); // No workspaces means no active one
          console.warn("User has no workspace memberships.");
        }
        setIsLoadingWorkspaces(false);
      }, (error) => {
          console.error("Error fetching user workspace memberships: ", error);
          setErrorMessage("Could not load your workspace memberships.");
          setIsLoadingWorkspaces(false);
      });

      if(activeView === 'login' || activeView === 'signup') setActiveView('dashboard');

      return () => { unsubscribeProfile(); unsubscribeMemberships(); };
    } else if (!authLoading) { 
      setActiveView('login');
      setActiveWorkspace(null);
      setUserProfile(null);
      setProjects([]); 
      setUserWorkspaces([]);
      setIsLoadingWorkspaces(false);
    }
  }, [currentUser, authLoading]);


  useEffect(() => {
    if (activeWorkspace && currentUser) {
      const projectsQuery = query(
        collection(db, "workspaces", activeWorkspace.id, "projects"),
        where("userId", "==", currentUser.uid)
      );
      setIsLoading(true);
      const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
        const fetchedProjects: Project[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
        
        fetchedProjects.sort((a, b) => {
          const getDate = (date: Timestamp | string) => {
            if (date instanceof Timestamp) return date.toDate();
            if (typeof date === 'string') return new Date(date);
            return new Date(0); 
          }
          const timeA = a.creationDate ? getDate(a.creationDate).getTime() : 0;
          const timeB = b.creationDate ? getDate(b.creationDate).getTime() : 0;
          return timeB - timeA;
        });

        setProjects(fetchedProjects);
        setIsLoading(false);
      }, (error) => {
        console.error("Error fetching projects:", error);
        setErrorMessage("Failed to load projects.");
        setIsLoading(false);
      });
      return () => unsubscribe();
    } else {
      setProjects([]); 
    }
  }, [activeWorkspace, currentUser]);


  useEffect(() => {
    if (activeWorkspace && currentUser) {
        const categoriesRef = collection(db, "workspaces", activeWorkspace.id, "workshopCategories");
        const unsubscribeCategories = onSnapshot(query(categoriesRef, orderBy("name")), (snapshot) => {
            setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkshopCategory)));
        }, (error) => console.error("Error fetching categories:", error));

        const tagsRef = collection(db, "workspaces", activeWorkspace.id, "workshopTags");
        const unsubscribeTags = onSnapshot(query(tagsRef, orderBy("name")), (snapshot) => {
            setTags(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkshopTag)));
        }, (error) => console.error("Error fetching tags:", error));

        const visualStylesRef = collection(db, "workspaces", activeWorkspace.id, "visualStyles");
        const unsubscribeVisualStyles = onSnapshot(query(visualStylesRef, orderBy("name")), (snapshot) => {
            const styles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as VisualStyle));
            setVisualStyles(styles);
            if (!selectedVisualStyle && styles.length > 0) {
              const defaultStyle = styles.find(s => s.isDefault) || styles[0];
              setSelectedVisualStyle(defaultStyle);
            } else if (selectedVisualStyle && !styles.find(s => s.id === selectedVisualStyle.id)) {
              const defaultStyle = styles.find(s => s.isDefault) || (styles.length > 0 ? styles[0] : null);
              setSelectedVisualStyle(defaultStyle);
            }
        }, (error) => console.error("Error fetching visual styles:", error));
        
        return () => { unsubscribeCategories(); unsubscribeTags(); unsubscribeVisualStyles(); };
    } else {
        setCategories([]); setTags([]); setVisualStyles([]); setSelectedVisualStyle(null);
    }
  }, [activeWorkspace, currentUser]);


  const initializeAiClient = useCallback(() => {
    if (appSettings.apiKey && !aiRef.current) {
      try {
        aiRef.current = new GoogleGenAI({ apiKey: appSettings.apiKey });
        setInfoMessage("AI Client initialized successfully.");
      } catch (error) {
        console.error("Error initializing GoogleGenAI:", error);
        setErrorMessage(`Failed to initialize AI client. ${(error as Error).message}`);
        aiRef.current = null;
      }
    } else if (!appSettings.apiKey) {
      setErrorMessage("Gemini API Key is not set. Please configure it in Global Settings.");
      aiRef.current = null;
    }
  }, [appSettings.apiKey]);

  useEffect(() => { initializeAiClient(); }, [initializeAiClient]);

  useEffect(() => {
    if (!stripePromise.current && STRIPE_PUBLISHABLE_KEY) {
      stripePromise.current = loadStripe(STRIPE_PUBLISHABLE_KEY);
    }
  }, []);

  const handleCreateProject = async (productType: string, initialConfig: Record<string, any>) => {
    if (!currentUser || !activeWorkspace) { setErrorMessage("User or active workspace not found."); return; }
    if (userProfile?.plan === 'free' && projects.length >= MAX_FREE_PROJECTS) {
      setUpgradeReason('project_limit');
      setErrorMessage(`Free plan limit reached (${MAX_FREE_PROJECTS} projects). Please upgrade to Premium.`);
      setActiveView('upgradeToPremium');
      return;
    }

    setIsLoading(true); setErrorMessage(null);
    const newProject: Omit<Project, 'id'> = {
      title: `${productType} - New Project`,
      creationDate: serverTimestamp(),
      updatedDate: serverTimestamp(),
      status: 'draft',
      productType,
      configData: initialConfig,
      categoryIds: [], tagIds: [],
      visualStyleId: selectedVisualStyle?.id || '',
      components: [],
      userId: currentUser.uid,
      workspaceId: activeWorkspace.id,
      marketplaceStatus: 'private',
      marketplaceData: { publicDescription: '', price: 0, coverImageUrl: ''},
    };
    try {
      const projectRef = await addDoc(collection(db, "workspaces", activeWorkspace.id, "projects"), newProject);
      const createdProject = { id: projectRef.id, ...newProject } as Project; 
      setCurrentProject(createdProject);
      setActiveView('editProject');
      setInfoMessage("Project created successfully!");
    } catch (error) {
      console.error("Error creating project:", error);
      setErrorMessage("Failed to create project.");
    }
    setIsLoading(false);
  };
  
  const handleUpdateProject = async (updatedProjectData: Partial<Project>) => {
    if (!currentProject || !activeWorkspace) { setErrorMessage("No project selected or workspace missing."); return; }
    setIsLoading(true);
    try {
      const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", currentProject.id);
      await updateDoc(projectRef, { ...updatedProjectData, updatedDate: serverTimestamp() });
      setCurrentProject(prev => prev ? { ...prev, ...updatedProjectData, updatedDate: new Date().toISOString() } : null); 
      setInfoMessage("Project updated successfully.");
    } catch (error) {
      console.error("Error updating project:", error);
      setErrorMessage("Failed to update project.");
    }
    setIsLoading(false);
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!activeWorkspace) { setErrorMessage("Workspace missing."); return; }
    if (!confirm("Are you sure you want to delete this project? This action cannot be undone.")) return;
    setIsLoading(true);
    try {
      await deleteDoc(doc(db, "workspaces", activeWorkspace.id, "projects", projectId));
      setProjects(prev => prev.filter(p => p.id !== projectId));
      if (currentProject?.id === projectId) {
        setCurrentProject(null);
        setActiveView('dashboard');
      }
      setInfoMessage("Project deleted successfully.");
    } catch (error) {
      console.error("Error deleting project:", error);
      setErrorMessage("Failed to delete project.");
    }
    setIsLoading(false);
  };

  const handleGenerateBlueprint = async () => {
    if (!currentProject || !AVAILABLE_MODULES[currentProject.productType] || !aiRef.current) {
      setErrorMessage("Project, module, or AI client not ready."); return;
    }
    if (!await checkAndIncrementAiUsage()) return; 
    
    setIsLoading(true); setErrorMessage(null);
    try {
      const module = AVAILABLE_MODULES[currentProject.productType];
      const blueprint = await module.generateBlueprint(
        currentProject.configData, 
        isGiftModeActive, 
        personalizationData, 
        aiRef,
        currentProject.components,
        currentProject.title,
        visualStyles.find(vs => vs.id === currentProject.visualStyleId)?.prompt,
        module.moduleId === 'marketingContentEngine' ? projects : undefined,
        module.moduleId === 'marketingContentEngine' ? visualStyles : undefined
      );
      await handleUpdateProject({ generatedData: { ...currentProject.generatedData, ...blueprint } });
      setInfoMessage("Blueprint generated successfully!");
    } catch (error) {
      console.error("Error generating blueprint:", error);
      setErrorMessage(`Failed to generate blueprint: ${(error as Error).message}`);
    }
    setIsLoading(false);
  };
  
  const checkAndIncrementAiUsage = async (): Promise<boolean> => {
    if (!currentUser || !userProfile) {
      setErrorMessage("User profile not loaded. Cannot check AI usage.");
      return false;
    }
    if (userProfile.plan === 'premium' || userProfile.plan === 'creator') return true; 

    const userDocRef = doc(db, "users", currentUser.uid);
    let currentProfileData = userProfile;

    // Reset monthly count if new month
    const lastResetDate = currentProfileData.lastResetAiGenerations.toDate();
    const currentDate = new Date();
    if (lastResetDate.getFullYear() < currentDate.getFullYear() || lastResetDate.getMonth() < currentDate.getMonth()) {
        await updateDoc(userDocRef, {
            aiGenerationsCount: 0,
            lastResetAiGenerations: serverTimestamp()
        });
        
        const updatedDoc = await getDoc(userDocRef);
        if (updatedDoc.exists()) {
            currentProfileData = updatedDoc.data() as UserProfile;
            setUserProfile(currentProfileData); 
        }
    }
    
    if (currentProfileData.aiGenerationsCount >= MAX_FREE_AI_GENERATIONS_PER_MONTH) {
      setUpgradeReason('ai_limit');
      setErrorMessage(`Free plan AI generation limit (${MAX_FREE_AI_GENERATIONS_PER_MONTH}/month) reached. Please upgrade.`);
      setActiveView('upgradeToPremium');
      return false;
    }
    
    try {
      await updateDoc(userDocRef, { aiGenerationsCount: increment(1) });
      setUserProfile(prev => prev ? {...prev, aiGenerationsCount: (prev.aiGenerationsCount || 0) + 1} : null); 
      return true;
    } catch (error) {
      console.error("Error incrementing AI usage count:", error);
      setErrorMessage("Failed to update AI usage count. Please try again.");
      return false;
    }
  };

  const handleGenerateVideoScript = async () => {
    if (!currentProject || !currentProject.generatedData) {
      setErrorMessage("Project blueprint not ready for video script generation."); return;
    }
    if (!await checkAndIncrementAiUsage()) return;

    setIsLoading(true); setErrorMessage(null); setInfoMessage("Generating video script...");
    try {
      const blueprintJson = JSON.stringify(currentProject.generatedData);
      const prompt = `You are a creative director writing a prompt for a generative AI video model like Veo. Based on the workshop blueprint ${blueprintJson}, write a detailed, scene-by-scene script for an 8-second promotional video. Describe the visual action, camera movement, and any text overlays for at least 4 scenes. Output only the script text.`;
      
      // Use Firebase Callable Function
      const response = await generateTextContent({ prompt });
      const scriptText = (response.data?.text || '').trim();
      await handleUpdateProject({ videoScriptPrompt: scriptText });
      setInfoMessage("Video script generated successfully!");
    } catch (error) {
      console.error("Error generating video script:", error);
      setErrorMessage(`Failed to generate video script: ${(error as Error).message}`);
    }
    setIsLoading(false);
  };

  const generateCreatorDocPDF = async (): Promise<Blob | null> => {
    if (!await checkAndIncrementAiUsage()) return null;
    try {
        const prompt = `
        You are a community manager and brand strategist for a creative platform. Your task is to write the text content for an inspiring, single-page PDF document that will be included with every user-generated project. The document should hint at future possibilities, including monetization.

        The output must be a valid JSON object with the following keys:

        "headline": "An empowering headline, e.g., 'Your Creativity Has Power'.",
        "main_body": "An inspiring paragraph that praises the user's creativity for the project they just made. It should then explain that our platform's vision is to build a community where passionate educators and parents can share their unique ideas with others.",
        "future_opportunity_section_title": "A title like 'Have an idea for a great workshop?'.",
        "future_opportunity_body": "A short paragraph that explains that in the future, we will be inviting talented creators to list their own workshops in our public marketplace, creating a new way for them to earn income from their passion for education.",
        "call_to_action": "A soft call to action, e.g., 'Continue creating and refining your unique ideas. We'll be in touch with more details soon!'"`;

        // Use Firebase Callable Function
        const response = await generateTextContent({ prompt });
        const content = parseJsonFromAiResponse(response.data?.text || '');

        const doc = new jsPDF('p', 'mm', 'a4');
        const pageWidth = doc.internal.pageSize.getWidth();
        const margin = 20;
        let yPos = 30;

        doc.setFillColor(245, 243, 255); 
        doc.rect(0, 0, pageWidth, 50, 'F');
        doc.setDrawColor(224, 204, 255);
        doc.line(0, 50, pageWidth, 50);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(26);
        doc.setTextColor(96, 43, 159);
        doc.text(content.headline || 'Your Creativity Has Power', pageWidth / 2, yPos, { align: 'center' });
        yPos += 30;
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(12);
        doc.setTextColor(55, 65, 81);
        const bodyLines = doc.splitTextToSize(content.main_body || 'Your recent project is a testament to your wonderful creativity! Our platform is built on the belief that every parent and educator has unique, brilliant ideas worth sharing. We dream of a community where these ideas can flourish.', pageWidth - margin * 2);
        doc.text(bodyLines, margin, yPos);
        yPos += bodyLines.length * 7 + 20;

        doc.setDrawColor(224, 204, 255);
        doc.line(margin, yPos, pageWidth - margin, yPos);
        yPos += 15;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(16);
        doc.setTextColor(96, 43, 159);
        doc.text(content.future_opportunity_section_title || 'Have an idea for a great workshop?', margin, yPos);
        yPos += 10;
        
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(11);
        doc.setTextColor(55, 65, 81);
        const futureLines = doc.splitTextToSize(content.future_opportunity_body || 'Soon, we will be opening our Creator Marketplace, inviting talented individuals like you to share and sell their creations with our entire community. It’s an exciting opportunity to turn your passion for education into a source of income.', pageWidth - margin * 2);
        doc.text(futureLines, margin, yPos);
        yPos += futureLines.length * 6 + 20;
        
        doc.setFillColor(245, 243, 255);
        doc.roundedRect(margin - 5, yPos - 5, pageWidth - (margin-5)*2, 25, 3, 3, 'F');
        doc.setFont('helvetica', 'bolditalic');
        doc.setFontSize(12);
        doc.setTextColor(96, 43, 159);
        doc.text(content.call_to_action || "Keep creating and refining your unique ideas. We'll be in touch with more details soon!", pageWidth / 2, yPos + 7, { align: 'center', maxWidth: pageWidth - margin * 2 });

        addPdfBrandingFooter(doc, appSettings.brandName);
        return doc.output('blob');
    } catch (error) {
        console.error("Error generating Creator Journey PDF:", error);
        return null;
    }
  };


  const handleSaveGlobalSettings = (newSettings: AppSettings) => {
    setAppSettings(newSettings);
    setInfoMessage("Global settings saved.");
    if (newSettings.apiKey !== appSettings.apiKey) { 
      aiRef.current = null; 
      initializeAiClient();
    }
  };

  const handleAddComponent = () => {
    if (!currentProject || !newComponentName.trim() || !newComponentType) {
      setErrorMessage("Component name and type are required."); return;
    }
    const componentTypeDefinition = AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === newComponentType);
    if (!componentTypeDefinition) {
      setErrorMessage("Invalid component type selected."); return;
    }

    const componentDataForConfig: Omit<WorkshopComponent, 'id'> = {
      name: newComponentName,
      type: newComponentType,
      config: {} 
    };
    
    if (componentTypeDefinition.renderConfigEditor) {
      setComponentToConfigure(componentDataForConfig);
      setCurrentConfigForModal({}); 
      setShowComponentConfigModal(true);
    } else {
      const newComponent: WorkshopComponent = {
        id: `comp_${Date.now()}_${Math.random().toString(16).slice(2)}`,
        ...componentDataForConfig
      };
      const updatedComponents = [...(currentProject.components || []), newComponent];
      handleUpdateProject({ components: updatedComponents });
    }
    setShowAddComponentModal(false);
    setNewComponentName('');
    setNewComponentType(AVAILABLE_COMPONENT_TYPES[0]?.id || '');
  };
  
  const handleSaveComponentConfiguration = () => {
    if (!currentProject || !componentToConfigure) return;
    
    const newComponent: WorkshopComponent = {
      id: `comp_${Date.now()}_${Math.random().toString(16).slice(2)}`,
      name: componentToConfigure.name,
      type: componentToConfigure.type,
      config: currentConfigForModal
    };

    const updatedComponents = [...(currentProject.components || []), newComponent];
    handleUpdateProject({ components: updatedComponents });
    
    setShowComponentConfigModal(false);
    setComponentToConfigure(null);
    setCurrentConfigForModal({});
  };

  const handleRemoveComponent = (componentId: string) => {
    if (!currentProject) return;
    const updatedComponents = (currentProject.components || []).filter(c => c.id !== componentId);
    handleUpdateProject({ components: updatedComponents });
  };
  
  const handleAddSuggestedComponents = async () => {
    if (!currentProject || !currentProject.generatedData?.suggested_component_list || currentProject.generatedData.suggested_component_list.length === 0) {
        setErrorMessage("No suggested components to add or blueprint not generated.");
        return;
    }
    const existingComponentNames = new Set((currentProject.components || []).map(c => c.name.toLowerCase()));
    const newComponentsToAdd: WorkshopComponent[] = [];

    currentProject.generatedData.suggested_component_list.forEach((suggestion: {name: string, type: string, config?: Record<string, any>}) => {
        if (!AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === suggestion.type)) {
            console.warn(`Suggested component type "${suggestion.type}" is not available. Skipping.`);
            return;
        }
        if (existingComponentNames.has(suggestion.name.toLowerCase())) {
            console.warn(`Component with name "${suggestion.name}" already exists. Skipping.`);
            return;
        }
        newComponentsToAdd.push({
            id: `comp_${Date.now()}_${Math.random().toString(16).slice(2)}`,
            name: suggestion.name,
            type: suggestion.type,
            config: suggestion.config || {}
        });
        existingComponentNames.add(suggestion.name.toLowerCase()); 
    });

    if (newComponentsToAdd.length > 0) {
        const updatedComponents = [...(currentProject.components || []), ...newComponentsToAdd];
        const updatedGeneratedData = { ...currentProject.generatedData, suggested_component_list: [] };
        await handleUpdateProject({ components: updatedComponents, generatedData: updatedGeneratedData });
        setInfoMessage(`${newComponentsToAdd.length} suggested components added to the project.`);
    } else {
        setInfoMessage("No new suggested components were added (either already exist or type invalid).");
        const updatedGeneratedData = { ...currentProject.generatedData, suggested_component_list: [] };
        await handleUpdateProject({ generatedData: updatedGeneratedData });
    }
  };

  const handleCreateWorkspace = async () => {
    if (!currentUser || !newWorkspaceName.trim()) {
      setErrorMessage("Workspace name is required.");
      return;
    }
    setIsLoading(true); // Reuse general isLoading
    try {
      const newWorkspaceRef = doc(collection(db, "workspaces"));
      const newWorkspaceMemberRef = doc(collection(db, "workspace_members"));
      
      const workspaceData: UserWorkspace = {
        id: newWorkspaceRef.id,
        workspace_name: newWorkspaceName,
        owner_user_id: currentUser.uid,
        user_email: currentUser.email || '',
        created_at: serverTimestamp() as Timestamp, // Cast for immediate use
        member_uids: [currentUser.uid]
      };
      
      const membershipData: UserWorkspaceMembership = {
        id: newWorkspaceMemberRef.id,
        workspaceId: newWorkspaceRef.id,
        userId: currentUser.uid,
        role: 'owner',
        joinedAt: serverTimestamp() as Timestamp
      };

      const batch = writeBatch(db);
      batch.set(newWorkspaceRef, workspaceData);
      batch.set(newWorkspaceMemberRef, membershipData);

      const categoriesCollectionRef = collection(db, "workspaces", newWorkspaceRef.id, "workshopCategories");
      initialWorkshopCategoriesGlobal.forEach(cat => {
        const newCatRef = doc(categoriesCollectionRef);
        const uniqueSlug = `${cat.slug}-${Date.now().toString().slice(-3)}${Math.random().toString(16).slice(2, 5)}`;
        batch.set(newCatRef, { ...cat, slug: uniqueSlug, createdAt: serverTimestamp() });
      });

      const visualStylesCollectionRef = collection(db, "workspaces", newWorkspaceRef.id, "visualStyles");
      initialVisualStylesGlobal.forEach(style => {
        const newStyleRef = doc(visualStylesCollectionRef);
        batch.set(newStyleRef, { ...style, createdAt: serverTimestamp() });
      });
      
      const tagsCollectionRef = collection(db, "workspaces", newWorkspaceRef.id, "workshopTags");
      const placeholderTagRef = doc(tagsCollectionRef, '_init');
      batch.set(placeholderTagRef, { initialized: true, createdAt: serverTimestamp() });

      await batch.commit();

      const createdWorkspace = { ...workspaceData, created_at: Timestamp.now() } as UserWorkspace;
      setActiveWorkspace(createdWorkspace);
      setUserWorkspaces(prev => [...prev, createdWorkspace]);
      setInfoMessage(`Workspace "${newWorkspaceName}" created successfully!`);
      setShowCreateWorkspaceModal(false);
      setNewWorkspaceName('');
    } catch (error) {
      console.error("Error creating workspace:", error);
      setErrorMessage("Failed to create workspace.");
    }
    setIsLoading(false);
  };
  
    const handleMarketplaceDataChange = (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => {
        if (!currentProject) return;
        setCurrentProject(prev => {
            if (!prev) return null;
            const existingMarketplaceData = prev.marketplaceData || { publicDescription: '', price: 0, coverImageUrl: '' };
            return {
                ...prev,
                marketplaceData: {
                    ...existingMarketplaceData,
                    [field]: value
                }
            };
        });
    };
    
    const handlePublishToMarketplace = (status: 'live' | 'private') => {
        if (!currentProject) {
            setErrorMessage("No project selected.");
            return;
        }
        const updatedData = {
            marketplaceStatus: status,
            marketplaceData: currentProject.marketplaceData || { publicDescription: '', price: 0, coverImageUrl: '' }
        };
        handleUpdateProject(updatedData);
    };


  const renderActiveView = () => {
    if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Workspaces...'}</p></div>;
    if (!currentUser && activeView !== 'login' && activeView !== 'signup' && activeView !== 'clientEditPage') {
        setActiveView('login');
        return <Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
    }
    
    if (activeView === 'clientEditPage' && activeClientAccessKey) {
        return <Suspense fallback={<Loader2 className="animate-spin" />}><ClientEditPageLazy accessKey={activeClientAccessKey} /></Suspense>;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const clientKeyFromUrl = urlParams.get('key');
    if (clientKeyFromUrl && activeView !== 'clientEditPage') {
        setActiveClientAccessKey(clientKeyFromUrl);
        setActiveView('clientEditPage');
    }

    switch (activeView) {
      case 'login': return <Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
      case 'signup': return <SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
      case 'dashboard': return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
      case 'createProject': return <CreateProjectView userProfile={userProfile} isLoading={isLoading} setActiveView={setActiveView} setUpgradeReason={setUpgradeReason} setErrorMessage={setErrorMessage} handleCreateProject={handleCreateProject} />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setActiveView, setShowAddComponentModal, userProfile, visualStyles, projects, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace, handleGenerateVideoScript, handleConceptualVeoGeneration, isLoading, aiRef }} /> : (<DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={handleSaveGlobalSettings} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><RenderUpgradeToPremiumView /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 className="animate-spin" />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 className="animate-spin" />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} aiRef={aiRef} /></Suspense>;
      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
      case 'liteColoringPage': return <Suspense fallback={<Loader2 className="animate-spin" />}>
                                          <LiteColoringPageGeneratorLazy 
                                            aiRef={aiRef} 
                                            userProfile={userProfile} 
                                            infoMessage={infoMessage}
                                            setErrorMessage={setErrorMessage} 
                                            setInfoMessage={setInfoMessage}
                                            checkAndIncrementAiUsage={checkAndIncrementAiUsage}
                                            brandName={appSettings.brandName}
                                          />
                                        </Suspense>;
      case 'liteMemoryGame': return <Suspense fallback={<Loader2 className="animate-spin" />}>
                                        <LiteMemoryGameGeneratorLazy 
                                          aiRef={aiRef} 
                                          userProfile={userProfile} 
                                          infoMessage={infoMessage}
                                          setErrorMessage={setErrorMessage} 
                                          setInfoMessage={setInfoMessage}
                                          checkAndIncrementAiUsage={checkAndIncrementAiUsage}
                                        />
                                      </Suspense>;
      case 'pricing': return <PricingPageView setActiveView={setActiveView} />;
      default: setActiveView('dashboard'); return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
    }
  };
  
  const RenderUpgradeToPremiumView: React.FC = () => {
    const reasonForUpgrade = useContext(UpgradeReasonContext);
    let reasonMessage = "Unlock all features, unlimited projects, and priority AI generation with our Premium plan.";
    if (reasonForUpgrade === 'ai_limit') {
        reasonMessage = `You've reached your monthly AI generation limit for the Free plan (${MAX_FREE_AI_GENERATIONS_PER_MONTH} generations). Upgrade to Premium for unlimited AI power!`;
    } else if (reasonForUpgrade === 'project_limit') {
        reasonMessage = `You've reached the maximum number of projects (${MAX_FREE_PROJECTS}) for the Free plan. Upgrade to Premium to create unlimited projects!`;
            setErrorMessage("No project selected.");
            return;
        }
        const updatedData = {
            marketplaceStatus: status,
            marketplaceData: currentProject.marketplaceData || { publicDescription: '', price: 0, coverImageUrl: '' }
        };
        handleUpdateProject(updatedData);
    };


  const renderActiveView = () => {
    if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Workspaces...'}</p></div>;
    if (!currentUser && activeView !== 'login' && activeView !== 'signup' && activeView !== 'clientEditPage') {
        setActiveView('login');
        return <Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
    }
    
    if (activeView === 'clientEditPage' && activeClientAccessKey) {
        return <Suspense fallback={<Loader2 className="animate-spin" />}><ClientEditPageLazy accessKey={activeClientAccessKey} /></Suspense>;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const clientKeyFromUrl = urlParams.get('key');
    if (clientKeyFromUrl && activeView !== 'clientEditPage') {
        setActiveClientAccessKey(clientKeyFromUrl);
        setActiveView('clientEditPage');
    }

    switch (activeView) {
      case 'login': return <Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
      case 'signup': return <SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
      case 'dashboard': return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
      case 'createProject': return <CreateProjectView userProfile={userProfile} isLoading={isLoading} setActiveView={setActiveView} setUpgradeReason={setUpgradeReason} setErrorMessage={setErrorMessage} handleCreateProject={handleCreateProject} />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setActiveView, setShowAddComponentModal, userProfile, visualStyles, projects, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace, handleGenerateVideoScript, handleConceptualVeoGeneration, isLoading, aiRef }} /> : (<DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={handleSaveGlobalSettings} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><RenderUpgradeToPremiumView /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 className="animate-spin" />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 className="animate-spin" />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} aiRef={aiRef} /></Suspense>;
      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
      case 'liteColoringPage': return <Suspense fallback={<Loader2 className="animate-spin" />}>
                                          <LiteColoringPageGeneratorLazy 
                                            aiRef={aiRef} 
                                            userProfile={userProfile} 
                                            infoMessage={infoMessage}
                                            setErrorMessage={setErrorMessage} 
                                            setInfoMessage={setInfoMessage}
                                            checkAndIncrementAiUsage={checkAndIncrementAiUsage}
                                            brandName={appSettings.brandName}
                                          />
                                        </Suspense>;
      case 'liteMemoryGame': return <Suspense fallback={<Loader2 className="animate-spin" />}>
                                        <LiteMemoryGameGeneratorLazy 
                                          aiRef={aiRef} 
                                          userProfile={userProfile} 
                                          infoMessage={infoMessage}
                                          setErrorMessage={setErrorMessage} 
                                          setInfoMessage={setInfoMessage}
                                          checkAndIncrementAiUsage={checkAndIncrementAiUsage}
                                        />
                                      </Suspense>;
      case 'pricing': return <PricingPageView setActiveView={setActiveView} />;
      default: setActiveView('dashboard'); return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
    }
  };
  
  const RenderUpgradeToPremiumView: React.FC = () => {
    const reasonForUpgrade = useContext(UpgradeReasonContext);
    let reasonMessage = "Unlock all features, unlimited projects, and priority AI generation with our Premium plan.";
    if (reasonForUpgrade === 'ai_limit') {
        reasonMessage = `You've reached your monthly AI generation limit for the Free plan (${MAX_FREE_AI_GENERATIONS_PER_MONTH} generations). Upgrade to Premium for unlimited AI power!`;
    } else if (reasonForUpgrade === 'project_limit') {
        reasonMessage = `You've reached the maximum number of projects (${MAX_FREE_PROJECTS}) for the Free plan. Upgrade to Premium to create unlimited projects!`;
    } else if (reasonForUpgrade === 'premium_module') {
        reasonMessage = `This feature or module is exclusive to Premium users. Upgrade to unlock this and many more advanced capabilities!`;
    }

    const handleUpgrade = async () => {
        if (!stripePromise.current || !currentUser || !functionsInstance.current) {
            setErrorMessage("Stripe, user, or Firebase Functions not initialized. Please try again.");
            return;
        }
        if (STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE') {
            setErrorMessage("Stripe Price ID is not configured by the developer. Payment cannot proceed.");
            return;
        }
        setIsLoading(true);
        setErrorMessage(null);
        try {
            const createCheckoutSession = httpsCallable(functionsInstance.current, 'createCheckoutSession');
            const result: any = await createCheckoutSession({ priceId: STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER });
            
            if (result.data.sessionId) {
                const stripe = await stripePromise.current;
                const { error } = await stripe?.redirectToCheckout({ sessionId: result.data.sessionId });
                if (error) {
                    setErrorMessage(error.message || "Failed to redirect to Stripe.");
                }
            } else {
                setErrorMessage(result.data.error?.message || "Could not create Stripe checkout session.");
            }
        } catch (error: any) {
            console.error("Error calling createCheckoutSession function:", error);
            setErrorMessage(error.message || `Error contacting backend for Stripe checkout.`);
        }
        setIsLoading(false);
    };

    return (
    <div className="p-6 max-w-lg mx-auto text-center">
      <Crown size={64} className="mx-auto text-yellow-500 mb-4" />
      <h2 className="text-3xl font-bold text-purple-700 mb-4">Upgrade to Premium!</h2>
      <p className="text-stone-700 mb-6 bg-purple-50 p-4 rounded-md border border-purple-200">{reasonMessage}</p>
      <ul className="list-disc list-inside text-left mb-8 space-y-1 text-stone-700">
        <li>Unlimited Project Creation</li>
        <li>Access to all Premium Modules & Features</li>
        <li>Significantly Higher AI Generation Quotas</li>
        <li>Priority Support</li>
        <li>No Watermarks on Assets</li>
      </ul>
        <button 
            onClick={handleUpgrade} 
            disabled={isLoading || !stripePromise.current || STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE'}
            className="btn-primary w-full text-lg py-3 flex items-center justify-center gap-2"
        >
            {isLoading ? <Loader2 className="animate-spin"/> : <Sparkles size={20}/>}
            {STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE' ? 'Stripe Not Configured' : 'Upgrade Now'}
        </button>
      {STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER === 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE' && 
        <p className="text-xs text-red-500 mt-2">Note: Stripe Price ID is not configured. Payment will not work.</p>}
       <button onClick={() => setActiveView('dashboard')} className="mt-4 text-sm text-purple-600 hover:underline">Maybe later</button>
    </div>
    );
  };
  
  interface SidebarActionItem {
    view?: ActiveView;
    label: string;
    icon: React.ElementType;
    action?: () => void;
    workspaceRequired?: boolean;
    isMainAction?: boolean; 
    isDynamicCreate?: boolean; 
  }
  interface SidebarSectionItem {
    section: string;
    workspaceRequired?: boolean;
  }
  type SidebarItemConfig = SidebarActionItem | SidebarSectionItem;

  const sidebarItems: SidebarItemConfig[] = [
    { view: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, workspaceRequired: false },
    { view: 'createProject', label: 'New Project', icon: Zap, workspaceRequired: true, isDynamicCreate: true, isMainAction: true },
    { section: 'Projects', workspaceRequired: true },
    { section: 'Workspace Tools', workspaceRequired: true },
    { view: 'categories', label: 'Categories', icon: Library, workspaceRequired: true },
    { view: 'tags', label: 'Tags', icon: Tags, workspaceRequired: true },
    { view: 'visualStyles', label: 'Visual Styles', icon: Palette, workspaceRequired: true },
    { section: 'Lite Generators', workspaceRequired: false }, 
    { view: 'liteColoringPage', label: 'Coloring Page Lite', icon: Paintbrush, workspaceRequired: false },
    { view: 'liteMemoryGame', label: 'Memory Game Lite', icon: ToyBrick, workspaceRequired: false },
    { section: 'Account & Settings', workspaceRequired: false },
    { view: 'pricing', label: 'Plans & Upgrade', icon: Crown, workspaceRequired: false },
    { view: 'globalSettings', label: 'Global Settings', icon: Settings, workspaceRequired: false },
    { view: 'workspaces', label: 'Manage Workspaces', icon: Briefcase, workspaceRequired: false},
  ];


  // Main App Structure
  if (activeView === 'clientEditPage' && activeClientAccessKey) {
     return <Suspense fallback={<div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /></div>}><ClientEditPageLazy accessKey={activeClientAccessKey} /></Suspense>;
  }
  if ((activeView === 'login' || activeView === 'signup') && !authLoading && !currentUser) {
    return renderActiveView(); 
  }
  if (authLoading || isLoadingWorkspaces) { 
    return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">{authLoading ? 'Loading Studio...' : 'Loading Workspaces...'}</p></div>;
  }
  if (!currentUser && !authLoading) { 
     setActiveView('login'); 
     return <Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
  }
  if (currentUser && !activeWorkspace && userWorkspaces.length > 0 && !isLoadingWorkspaces) { 
      setActiveWorkspace(userWorkspaces[0]); 
      return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">Initializing Workspace...</p></div>;
  }
  if (currentUser && userWorkspaces.length === 0 && !isLoadingWorkspaces && activeView !== 'workspaces' && !showCreateWorkspaceModal) {
    return (
        <div className="flex flex-col items-center justify-center h-screen p-4">
            <AlertTriangle size={48} className="text-red-500 mb-4" />
            <p className="text-xl text-red-700 text-center mb-2">No workspace found!</p>
            <p className="text-stone-600 text-center mb-4">A workspace is required to use the studio. One should have been created for you automatically.</p>
             <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-4">Create Your First Workspace</button>
            <p className="text-stone-500 text-center text-sm">If the problem persists, contact support. User: {currentUser.email}</p>
            <button onClick={() => logout().catch(e => console.error("Logout error",e))} className="btn-danger mt-6">Logout and Try Again</button>
        </div>
    );
  }


  return (
    <div className="flex h-screen bg-slate-50">
      <aside className={`flex flex-col shadow-lg transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-gradient-to-b from-purple-700 to-indigo-700 text-white`}>
        <div className={`p-5 border-b border-purple-600 transition-all ${isSidebarCollapsed ? 'flex justify-center' : ''}`}>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Sparkles size={28}/> 
            {!isSidebarCollapsed && 'AI Play Studio'}
          </h1>
        </div>
        {!isSidebarCollapsed && activeWorkspace && (
             <div className="p-3 border-b border-purple-600">
                <div className="relative">
                    <button 
                        onClick={() => setIsWorkspaceSwitcherOpen(!isWorkspaceSwitcherOpen)}
                        className="w-full flex items-center justify-between px-3 py-2 text-sm bg-white/10 hover:bg-white/20 rounded-md text-purple-100 truncate"
                        title={activeWorkspace.workspace_name}
                    >
                        <span className="truncate">{activeWorkspace.workspace_name}</span>
                        <ChevronsUpDown size={16} className="ml-1 shrink-0" />
                    </button>
                    {isWorkspaceSwitcherOpen && (
                        <div className="absolute z-10 mt-1 w-full bg-white rounded-md shadow-lg border border-purple-200 py-1 max-h-60 overflow-y-auto">
                            {userWorkspaces.map(ws => (
                                <button
                                    key={ws.id}
                                    onClick={() => { setActiveWorkspace(ws); setIsWorkspaceSwitcherOpen(false); }}
                                    className={`w-full text-left px-3 py-2 text-sm ${activeWorkspace.id === ws.id ? 'bg-purple-100 text-purple-700 font-medium' : 'text-stone-700 hover:bg-purple-50'}`}
                                >
                                    {ws.workspace_name}
                                </button>
                            ))}
                            <div className="border-t border-purple-200 my-1"></div>
                            <button
                                onClick={() => { setShowCreateWorkspaceModal(true); setIsWorkspaceSwitcherOpen(false); }}
                                className="w-full text-left px-3 py-2 text-sm text-purple-600 hover:bg-purple-50 flex items-center gap-2"
                            >
                               <PlusCircle size={16}/> Create New Workspace
                            </button>
                        </div>
                    )}
                 </div>
             </div>
        )}
        <nav className="flex-grow p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item, index) => {
            const typedItem = item as SidebarItemConfig;
            
            if (typedItem.workspaceRequired && !activeWorkspace) return null; 

            if ('section' in typedItem) { 
               if(isSidebarCollapsed) return <div key={`section-${index}`} className="my-3 border-t border-purple-600"></div>;
               return <h4 key={`section-${index}`} className="px-2 pt-3 pb-1 text-xs font-semibold text-purple-300 uppercase tracking-wider">{typedItem.section}</h4>;
            }
            
            const actionItem = typedItem as SidebarActionItem;
            let label = actionItem.label;
            const Icon = actionItem.icon;
            let view = actionItem.view;
            let clickAction = actionItem.action || (() => actionItem.view && setActiveView(actionItem.view));
            let isItemMainAction = actionItem.isMainAction;

            if (actionItem.isDynamicCreate && !activeWorkspace && currentUser && userWorkspaces.length === 0) {
                label = "Create First Workspace";
                clickAction = () => setShowCreateWorkspaceModal(true);
            } else if (actionItem.isDynamicCreate && activeWorkspace) {
                 label = "New Project"; 
                 view = 'createProject';
                 clickAction = () => setActiveView('createProject');
            }


            const isActive = activeView === view;
            return (
              <button
                key={view || label || `action-${index}`}
                onClick={clickAction}
                title={label}
                className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all
                            ${isSidebarCollapsed ? 'justify-center space-x-0' : 'space-x-3'}
                            ${isActive ? 'bg-white/20 text-white shadow-inner' : 'hover:bg-white/10 hover:text-purple-100 text-purple-200'}
                            ${isItemMainAction ? 'bg-yellow-400 hover:bg-yellow-500 text-yellow-900 font-semibold my-2 shadow-md' : ''}`}
              >
                {Icon && <Icon size={18} className={`${isItemMainAction ? 'text-yellow-900' : ''}`} />}
                {!isSidebarCollapsed && <span>{label}</span>}
              </button>
            );
          })}
          {userProfile?.isAdmin && (
               <button
                onClick={() => setActiveView('adminPanel')}
                title="Admin Tools (Dev)"
                className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all
                            ${isSidebarCollapsed ? 'justify-center space-x-0' : 'space-x-3'}
                            ${activeView === 'adminPanel' ? 'bg-white/20 text-white shadow-inner' : 'hover:bg-white/10 hover:text-purple-100 text-purple-200'}`}
              >
                <ShieldCheck size={18} />
                {!isSidebarCollapsed && <span>Admin Tools (Dev)</span>}
              </button>
          )}
        </nav>
        <div className="p-4 border-t border-purple-600">
            <div className="space-y-3">
                <div className={`p-2 rounded-md ${isGiftModeActive ? 'bg-pink-100' : 'bg-purple-600'}`}>
                    <div className={`flex items-center ${isSidebarCollapsed ? 'justify-center' : 'justify-between'}`}>
                        <label htmlFor="giftModeToggle" title="Gift Mode" className={`flex items-center text-sm font-medium ${isGiftModeActive ? 'text-pink-700' : 'text-purple-100'}`}>
                            <GiftIcon size={18} className={isSidebarCollapsed ? '' : 'mr-2'}/> 
                            {!isSidebarCollapsed && 'Gift Mode'}
                        </label>
                        {!isSidebarCollapsed && (
                            <button
                                id="giftModeToggle"
                                onClick={() => setIsGiftModeActive(!isGiftModeActive)}
                                className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors focus:outline-none focus:ring-2 focus:ring-offset-1 ${isGiftModeActive ? 'focus:ring-pink-500 bg-pink-500' : 'focus:ring-purple-400 bg-purple-500'}`}
                                aria-pressed={isGiftModeActive}
                            >
                                <span className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform ${isGiftModeActive ? 'translate-x-6' : 'translate-x-1'}`}/>
                            </button>
                        )}
                    </div>
                    {!isSidebarCollapsed && isGiftModeActive && (
                        <div className="mt-2 space-y-1.5 text-xs">
                            <input type="text" placeholder="Recipient's Name" value={personalizationData.recipient_name} onChange={e => setPersonalizationData(p=>({...p, recipient_name: e.target.value}))} className="form-input-sm text-pink-800 placeholder-pink-400 bg-pink-50 border-pink-300"/>
                            <input type="text" placeholder="Recipient's Age (e.g., 5)" value={personalizationData.recipient_age} onChange={e => setPersonalizationData(p=>({...p, recipient_age: e.target.value}))} className="form-input-sm text-pink-800 placeholder-pink-400 bg-pink-50 border-pink-300"/>
                        </div>
                    )}
                </div>
                <button onClick={() => logout().catch(e => console.error("Logout error:", e))} title={`Logout (${currentUser?.email})`} className={`w-full flex items-center px-3 py-2 rounded-md text-sm font-medium bg-red-500 hover:bg-red-600 text-white transition-colors ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}>
                    <LogOut size={18}/>
                    {!isSidebarCollapsed && <span>Logout ({currentUser?.email?.substring(0,15)}...)</span>}
                </button>
            </div>
             <button
                onClick={() => {
                    setIsSidebarCollapsed(!isSidebarCollapsed);
                    setIsWorkspaceSwitcherOpen(false);
                }}
                className="w-full flex items-center justify-center p-2 rounded-md hover:bg-white/10 text-purple-200 mt-3"
                title={isSidebarCollapsed ? 'Expand Menu' : 'Collapse Menu'}
            >
                {isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}
            </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-0"> 
        {errorMessage && <div className="m-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm flex justify-between items-center" role="alert"><AlertTriangle size={18} className="mr-2"/>{errorMessage} <button onClick={()=>setErrorMessage(null)}><XCircle size={18}/></button></div>}
        {infoMessage && <div className="m-4 p-3 bg-sky-100 border border-sky-400 text-sky-700 rounded-md text-sm flex justify-between items-center" role="status"><InfoIcon size={18} className="mr-2"/>{infoMessage} <button onClick={()=>setInfoMessage(null)}><XCircle size={18}/></button></div>}
        
        <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 size={32} className="animate-spin text-purple-600" /> <p className="ml-2">Loading View...</p></div>}>
          {renderActiveView()}
        </Suspense>
      </main>
      
      {showCreateWorkspaceModal && (
        <Modal title="Create New Workspace" onClose={() => setShowCreateWorkspaceModal(false)}>
          <div className="space-y-4">
            <div>
              <label htmlFor="newWorkspaceName" className="form-label">Workspace Name *</label>
              <input 
                type="text" 
                id="newWorkspaceName" 
                value={newWorkspaceName} 
                onChange={(e) => setNewWorkspaceName(e.target.value)} 
                className="form-input mt-1" 
                required 
              />
            </div>
            <div className="flex justify-end space-x-2">
              <button onClick={() => setShowCreateWorkspaceModal(false)} className="btn-secondary-outline">Cancel</button>
              <button onClick={handleCreateWorkspace} className="btn-primary" disabled={isLoading || !newWorkspaceName.trim()}>
                {isLoading ? <Loader2 className="animate-spin" /> : "Create Workspace"}
              </button>
            </div>
          </div>
        </Modal>
      )}

      {showAddComponentModal && currentProject && (
          <Modal title="Add New Component" onClose={() => setShowAddComponentModal(false)}>
            <div className="space-y-4">
              <div><label htmlFor="newComponentName" className="form-label">Component Name *</label><input type="text" id="newComponentName" value={newComponentName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewComponentName(e.target.value)} className="form-input mt-1" required/></div>
              <div><label htmlFor="newComponentType" className="form-label">Component Type *</label><select id="newComponentType" value={newComponentType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewComponentType(e.target.value)} className="form-select mt-1 bg-white">{AVAILABLE_COMPONENT_TYPES.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}</select></div>
              <div className="flex justify-end space-x-2"><button onClick={() => setShowAddComponentModal(false)} className="btn-secondary-outline">Cancel</button><button onClick={handleAddComponent} className="btn-primary">Add Component</button></div>
            </div>
          </Modal>
        )}

        {showComponentConfigModal && componentToConfigure && currentProject && (
          <Modal title={`Configure: ${componentToConfigure.name}`} onClose={() => { setShowComponentConfigModal(false); setComponentToConfigure(null); setCurrentConfigForModal({}); }}>
            <div className="space-y-4">
              {AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === componentToConfigure.type)?.renderConfigEditor?.(
                currentConfigForModal,
                (field, value) => setCurrentConfigForModal(prev => ({ ...prev, [field]: value }))
              ) || <p>No specific configuration for this component type.</p>}
              <div className="flex justify-end space-x-2">
                <button onClick={() => { setShowComponentConfigModal(false); setComponentToConfigure(null); setCurrentConfigForModal({});}} className="btn-secondary-outline">Cancel</button>
                <button onClick={handleSaveComponentConfiguration} className="btn-primary">Save Configuration</button>
              </div>
            </div>
          </Modal>
        )}
    </div>
  );
};

interface ModalProps { title: string; children: ReactNode; onClose: () => void; size?: 'sm' | 'md' | 'lg' | 'xl'; }
const Modal: React.FC<ModalProps> = ({ title, children, onClose, size = 'md' }) => {
  const sizeClasses = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4" aria-modal="true" role="dialog">
      <div className={`bg-white rounded-xl shadow-2xl w-full ${sizeClasses[size]} border border-purple-300`}>
        <div className="flex justify-between items-center p-4 border-b border-purple-200">
          <h3 className="text-xl font-semibold text-purple-700">{title}</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors"><X size={24}/></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};


const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <AIPlayLearnStudioApp />
      </AuthProvider>
    </React.StrictMode>
  );
}

const styleSheet = document.createElement("style");
styleSheet.type = "text/css";
styleSheet.innerText = `
  .form-label { display: block; text-sm: font-medium; color: #4a5568; /* stone-700 */ margin-bottom: 0.25rem; }
  .form-label-sm { display: block; text-sm: font-medium; color: #4a5568; /* stone-700 */ }
  .form-input, .form-select, .form-textarea, .form-checkbox, .form-radio { 
    display: block; width: 100%; padding: 0.5rem 0.75rem; font-size: 0.875rem; /* text-sm */
    border: 1px solid #d1d5db; /* stone-300 */ border-radius: 0.375rem; /* rounded-md */
    box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05); /* shadow-sm */
    transition: border-color 0.15s ease-in-out, box-shadow 0.15s ease-in-out;
  }
  .form-input-sm { padding: 0.375rem 0.625rem; font-size: 0.875rem; } 

  .form-input:focus, .form-select:focus, .form-textarea:focus { 
    outline: 2px solid transparent; outline-offset: 2px; border-color: #8b5cf6; /* purple-500 */ 
    box-shadow: 0 0 0 2px #8b5cf660; 
  }
  .form-checkbox, .form-radio { width: auto; display: inline-block; padding:0; margin-right: 0.25rem; }
  .form-checkbox { border-radius: 0.25rem; } .form-radio { border-radius: 9999px; }
  
  .btn-primary { background-color: #7c3aed; /* purple-600 */ color: white; font-weight: 500; padding: 0.625rem 1rem; border-radius: 0.375rem; transition: background-color 0.2s; }
  .btn-primary:hover { background-color: #6d28d9; /* purple-700 */ }
  .btn-primary:disabled { background-color: #a78bfa; cursor: not-allowed; }

  .btn-primary-outline { background-color: transparent; color: #7c3aed; border: 1px solid #7c3aed; font-weight: 500; padding: 0.625rem 1rem; border-radius: 0.375rem; transition: all 0.2s; }
  .btn-primary-outline:hover { background-color: #f5f3ff; /* purple-50 */ color: #6d28d9; }
  .btn-primary-outline:disabled { color: #a78bfa; border-color: #c4b5fd; cursor: not-allowed; }
  
  .btn-secondary { background-color: #a78bfa; /* purple-400 */ color: white; padding: 0.5rem 1rem; border-radius: 0.375rem; transition: background-color 0.2s; }
  .btn-secondary:hover { background-color: #8b5cf6; /* purple-500 */ }
  .btn-secondary:disabled { background-color: #ddd6fe; cursor: not-allowed; }

  .btn-secondary-outline { background-color: transparent; color: #8b5cf6; border: 1px solid #8b5cf6; padding: 0.5rem 1rem; border-radius: 0.375rem; transition: all 0.2s; }
  .btn-secondary-outline:hover { background-color: #ede9fe; /* purple-100 */ }
  .btn-secondary-outline:disabled { color: #c4b5fd; border-color: #ddd6fe; cursor: not-allowed; }

  .btn-secondary-sm { font-size: 0.875rem; padding: 0.375rem 0.75rem; background-color: #ede9fe; color: #7c3aed; border-radius: 0.25rem; }
  .btn-secondary-sm:hover { background-color: #ddd6fe; }

  .btn-danger-sm { font-size: 0.875rem; padding: 0.375rem 0.75rem; background-color: #fee2e2; color: #dc2626; border-radius: 0.25rem; }
  .btn-danger-sm:hover { background-color: #fecaca; }
  .btn-danger { background-color: #ef4444; color:white; padding: 0.5rem 1rem; border-radius: 0.375rem;}
  .btn-danger:hover { background-color: #dc2626; }

  .btn-success { background-color: #10b981; /* green-500 */ color: white; font-weight: 500; padding: 0.625rem 1rem; border-radius: 0.375rem; transition: background-color 0.2s; }
  .btn-success:hover { background-color: #059669; /* green-600 */ }
  .btn-success-outline { background-color: transparent; color: #10b981; border: 1px solid #10b981; padding: 0.5rem 1rem; border-radius: 0.375rem; transition: all 0.2s; }
  .btn-success-outline:hover { background-color: #d1fae5; /* green-100 */ color: #059669;}
  .btn-success-outline:disabled { color: #6ee7b7; border-color: #a7f3d0; cursor: not-allowed; }

`;
document.head.appendChild(styleSheet);
