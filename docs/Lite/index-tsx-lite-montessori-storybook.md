/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import '@tailwindcss/browser';
import React, { useState, useEffect, useRef, useCallback, createContext, useContext, ReactNode, lazy, Suspense } from 'react';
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
import { db, app as firebaseApp } from './firebase';
import { getFunctions, httpsCallable } from 'firebase/functions';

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
  plan: 'free' | 'premium' | 'creator';
  stripeCustomerId?: string;
  stripeSubscriptionId?: string;
  stripeConnectAccountId?: string;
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
  member_uids?: string[];
}

interface UserWorkspaceMembership {
  id: string;
  workspaceId: string;
  userId: string;
  role: 'owner' | 'editor' | 'viewer';
  joinedAt?: Timestamp;
}

interface WorkshopCategory {
  id: string;
  name: string;
  slug: string;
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
  marketingContent?: EtsyMarketingContent;
  videoScriptPrompt?: string;
  animatedVideoUrl?: string;
  userId: string;
  workspaceId: string;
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

// --- Montessori Workshop Creator Types ---
interface MontessoriWorkshopConfig {
  characterReference: {
    name: string;
    description: string;
    imageBase64: string;
  } | null;
  pedagogicalApproach: 'montessori' | 'adhd_intervention' | 'reminiscence_therapy';
  theme: string; // A general theme that adapts based on persona and approach
  outputOptions: {
    exportSceneImages: boolean;
    includeCommercialLicense: boolean;
  };
}

interface MontessoriWorkshopBlueprint {
  workshopTitle: string;
  socialStory: Array<{
    sceneId: string;
    sceneText: string;
    currentImageUrl?: string;
    chatHistory?: any[];
    isGenerating?: boolean;
  }>;
  threePartCardElements: Array<{
    label: string;
    imagePrompt: string;
    imageUrl?: string;
  }>;
  educatorGuideText: string;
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
  renderInteractiveEditor?: (
    project: Project,
    updateProject: (updatedData: Partial<Project>) => void,
  ) => React.ReactNode;
}

export interface PersonalizationData {
  recipient_name: string; recipient_age: string; event: string; gift_message: string; gifter_name: string; photo_main_url?: string; photo_list_urls?: string[];
}

const initialPersonalizationData: PersonalizationData = { recipient_name: "", recipient_age: "", event: eventConfiguration.length > 0 && eventConfiguration[0].options.length > 0 ? eventConfiguration[0].options[0].value : "Birthday", gift_message: "", gifter_name: "", photo_main_url: undefined, photo_list_urls: [], };

const initialWorkshopCategoriesGlobal: Omit<WorkshopCategory, 'id' | 'createdAt' >[] = [
  { name: 'Montessori Materials', slug: 'montessori-materials', isDefault: true },
  { name: 'Project Kits', slug: 'project-kits', isDefault: true },
  { name: 'Party Games & Planners', slug: 'party-games-planners', isDefault: true },
];

const initialVisualStylesGlobal: Omit<VisualStyle, 'id' | 'createdAt'>[] = [
  { name: 'Realistic Watercolor', prompt: 'Style: Realistic and detailed watercolor illustrations with soft, blended colors and a gentle, natural feel. Use a palette of muted earth tones. Characters should be anatomically correct and expressive.', isDefault: true },
  { name: 'Classic Cartoon', prompt: 'Style: Vibrant classic cartoon style reminiscent of 1990s animations. Bold outlines, bright and cheerful color palette. Characters should have expressive, large eyes and simple, iconic shapes.', isDefault: true },
  { name: 'Minimalist Line Art', prompt: 'Style: Clean, minimalist black line art. Lots of white space, simple shapes, and no color fills. Illustrations should be abstract or very stylized, focusing on form.', isDefault: true },
];

const MAX_FREE_PROJECTS = 3;
const MAX_FREE_AI_GENERATIONS_PER_MONTH = 10;

const STRIPE_PUBLISHABLE_KEY = 'pk_live_UedMu6sSCe4NRmJrYsPW275L'; 
const STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER = 'price_YOUR_STRIPE_PREMIUM_PRICE_ID_HERE';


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
  { id: 'coloringPage', name: 'Coloring Page' },
  { id: 'certificate', name: 'Certificate of Achievement' },
  { id: 'customText', name: 'Custom Text Block' },
];


const MontessoriWorkshopCreatorModule: WorkshopModule<MontessoriWorkshopConfig, MontessoriWorkshopBlueprint> = {
  moduleId: 'montessoriWorkshopCreator', displayName: 'Montessori Workshop Creator', icon: School, categorySuggestion: 'montessori-materials', isPremium: true,
  renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData) => {
    const config = currentConfig as Partial<MontessoriWorkshopConfig>;
    
    const handleThemeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const { name, value } = e.target;
      onConfigChange({ ...config, [name]: value });
    };

    const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const { name, value } = e.target;
        onConfigChange({ ...config, [name]: value });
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
    
    const handleOutputOptionsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newOutputOptions = { ...(config.outputOptions || { exportSceneImages: false, includeCommercialLicense: false }), [e.target.name]: e.target.checked };
        onConfigChange({ ...config, outputOptions: newOutputOptions });
    };

    const isSeniorApproach = config.pedagogicalApproach === 'reminiscence_therapy';

    return (
      <div className="space-y-4">
        <div>
            <label htmlFor="pedagogicalApproach" className="form-label">Abordare Pedagogică/Terapeutică</label>
            <select name="pedagogicalApproach" id="pedagogicalApproach" value={config.pedagogicalApproach || 'montessori'} onChange={handleSelectChange} className="form-select mt-1 bg-white">
                <option value="montessori">Montessori Clasic (pentru Copii)</option>
                <option value="adhd_intervention">Intervenție ADHD (pentru Copii)</option>
                <option value="reminiscence_therapy">Terapie prin Reminiscență (pentru Seniori)</option>
            </select>
        </div>

        <div className="p-4 border rounded-lg bg-purple-50 border-purple-200">
            <h4 className="font-semibold text-purple-800">1. Definește Protagonistul</h4>
            <p className="text-xs text-purple-600 mb-3">
                {isSeniorApproach
                    ? "Acesta este personajul principal al amintirilor. Poți încărca o fotografie veche."
                    : "Acest personaj va fi consistent în toate materialele. Poți încărca o fotografie a copilului tău."
                }
            </p>
            <div className="space-y-3">
                <div>
                    <label htmlFor="characterImage" className="form-label">Imagine de Referință *</label>
                    <input type="file" name="characterImage" id="characterImage" accept="image/png, image/jpeg" onChange={handleImageUpload} className="form-input text-sm" required={!config.characterReference?.imageBase64} />
                </div>
                {config.characterReference?.imageBase64 && (
                    <div className="flex items-start gap-4">
                        <img src={config.characterReference.imageBase64} alt="Character preview" className="w-24 h-24 object-cover rounded-md border-2 border-purple-300" />
                        <div className="flex-grow">
                            <label htmlFor="characterDescription" className="form-label">Descrierea Personajului *</label>
                            <textarea name="characterDescription" id="characterDescription" value={config.characterReference.description || ""} onChange={handleDescriptionChange} rows={3} className="form-input" required 
                                placeholder={isSeniorApproach ? "ex: O doamnă elegantă în anii '60, cu părul coafat și un zâmbet cald." : "ex: Un băiețel curios cu păr șaten și ochi căprui."}
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
        <div>
            <label htmlFor="theme" className="form-label">
                {config.pedagogicalApproach === 'adhd_intervention' ? '2. Obiectiv de Intervenție *' : 
                 config.pedagogicalApproach === 'reminiscence_therapy' ? '2. Temă pentru Amintiri *' : 
                 '2. Temă de Învățare *'}
            </label>
            <input type="text" name="theme" id="theme" value={config.theme || ""} onChange={handleThemeChange} className="form-input" required 
                placeholder={config.pedagogicalApproach === 'adhd_intervention' ? 'ex: Managementul timpului, Așteptarea rândului' : 
                             config.pedagogicalApproach === 'reminiscence_therapy' ? 'ex: Nunta din 1972, Prima mașină' : 
                             'ex: Ciclul de viață al fluturelui, Emoțiile de bază'}/>
        </div>
        <fieldset className="border border-stone-300 p-3 rounded-md">
          <legend className="text-sm font-medium text-stone-700 px-1">Opțiuni de Export (PRO)</legend>
          <div className="space-y-2 mt-1">
            <div className="flex items-center">
              <input type="checkbox" name="exportSceneImages" id="exportSceneImages" checked={!!config.outputOptions?.exportSceneImages} onChange={handleOutputOptionsChange} className="form-checkbox" />
              <label htmlFor="exportSceneImages" className="ml-2 form-label-sm">Exportă imaginile scenelor (JPG-uri individuale)</label>
            </div>
            <div className="flex items-center"><input type="checkbox" name="includeCommercialLicense" id="includeCommercialLicense" checked={!!config.outputOptions?.includeCommercialLicense} onChange={handleOutputOptionsChange} className="form-checkbox" /><label htmlFor="includeCommercialLicense" className="ml-2 form-label-sm">Include pagină cu licență comercială</label></div>
          </div>
          <p className="text-xs text-stone-500 mt-2">Perfect pentru vânzătorii de pe Etsy/TPT care au nevoie de asset-uri individuale.</p>
        </fieldset>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    if (!config.characterReference?.description) throw new Error("Descrierea personajului este obligatorie.");

    let personaPrompt = '';
    let storyPrompt = `"socialStory"`;
    let cardsPrompt = '';
    let guidePrompt = '';

    switch(config.pedagogicalApproach) {
        case 'adhd_intervention':
            personaPrompt = `You are a child psychologist specializing in evidence-based ADHD intervention strategies. Your task is to generate a personalized intervention package.`;
            cardsPrompt = `"strategyCards": An array of 6 objects for strategy cards. Each must have "label" (the strategy name, e.g., "Pauza de 5 minute") and "imagePrompt" (a prompt for an image illustrating the strategy).`;
            guidePrompt = `"parentTeacherGuide": A detailed guide explaining the 'why' behind the strategies (citing principles of CBT, visual schedules, token economy), and how to use the materials at home and school.`;
            break;
        case 'reminiscence_therapy':
            personaPrompt = `You are a compassionate reminiscence therapy assistant. Your task is to generate a gentle, personalized "Memory Lane" package for a senior.`;
            storyPrompt = `"reminiscenceStory"`;
            cardsPrompt = `"conversationStarters": An array of 6 objects for conversation starter cards. Each must have "label" (a single, clear word) and "imagePrompt" (a prompt for a realistic image of the concept).`;
            guidePrompt = `"caregiverGuideText": A guide for the caregiver/family explaining reminiscence therapy and providing open-ended questions to ask while using the materials.`;
            break;
        default: // montessori
            personaPrompt = `You are an expert Montessori educator. Your task is to generate a complete, personalized Montessori workshop package.`;
            cardsPrompt = `"threePartCardElements": An array of 6 objects for Montessori 3-Part Cards. Each must have "label" (a single, clear word) and "imagePrompt" (a prompt for a realistic, isolated image on a white background).`;
            guidePrompt = `"educatorGuideText": A guide for the parent/educator explaining the learning objectives and how to present the materials according to Montessori principles.`;
            break;
    }

    const prompt = `${personaPrompt}

    **INPUTS:**
    - **Theme/Goal:** "${config.theme}"
    - **Main Character:** "${config.characterReference.description}"
    ${isGiftModeActive && personalizationData.recipient_name ? `- **Personalized for:** ${personalizationData.recipient_name}` : ''}

    **YOUR TASK is to generate a single, valid JSON object with the following keys:**

    1.  **"workshopTitle"**: A captivating title for the workshop.
    2.  **${storyPrompt}**: An array of 8 objects, each representing a page in a story that introduces the theme. Each object must have:
        - "sceneId": A string (e.g., "scene_1").
        - "sceneText": A string with 1-3 simple, age-appropriate sentences for that page.
    3.  ${cardsPrompt}
    4.  ${guidePrompt}
    `;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
    const data = parseJsonFromAiResponse(response.text);

    return {
        workshopTitle: data.workshopTitle,
        socialStory: data.socialStory || data.reminiscenceStory,
        threePartCardElements: data.threePartCardElements || data.conversationStarters || data.strategyCards,
        educatorGuideText: data.educatorGuideText || data.caregiverGuideText || data.parentTeacherGuide,
    };
  },
  renderInteractiveEditor: (project, updateProject) => {
    const blueprint = project.generatedData as MontessoriWorkshopBlueprint;
    const handleSceneEdit = (sceneId: string, newText: string) => {
      console.log(`[SIMULATION] Calling backend for scene ${sceneId} with prompt: "${newText}"`);
    };

    return (
      <div className="p-6 bg-slate-100 rounded-lg">
        <h3 className="text-2xl font-bold text-purple-700 mb-4">Montessori Workshop Studio</h3>
        <p className="text-stone-600 mb-6">Aici poți regiza artistic fiecare scenă din povestea socială. Folosește chat-ul pentru a adăuga sau modifica detalii.</p>
        <div className="space-y-6">
          {(blueprint.socialStory || []).map((scene, index) => (
            <div key={scene.sceneId} className="p-4 bg-white rounded-lg shadow-md border flex gap-4">
              <div className="w-1/2">
                {scene.currentImageUrl ? (
                  <img src={scene.currentImageUrl} alt={`Scene ${index + 1}`} className="w-full h-auto object-cover rounded-md" />
                ) : (
                  <div className="w-full h-48 bg-gray-200 rounded-md flex items-center justify-center">
                    <p className="text-gray-500">Imaginea nu a fost generată</p>
                  </div>
                )}
              </div>
              <div className="w-1/2 flex flex-col">
                <p className="text-sm text-gray-700 flex-grow">{scene.sceneText}</p>
                <div className="mt-2">
                  <form onSubmit={(e) => { e.preventDefault(); handleSceneEdit(scene.sceneId, e.currentTarget.prompt.value); e.currentTarget.prompt.value = ''; }}>
                    <input name="prompt" type="text" placeholder="Editează scena... (ex: 'adaugă un soare pe cer')" className="form-input text-xs" />
                  </form>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    
    // --- 1. Generate Social Story PDF ---
    const storyDoc = new jsPDF('p', 'mm', 'a5');
    const storyMargin = 10;
    const storyPageWidth = storyDoc.internal.pageSize.getWidth();
    const storyPageHeight = storyDoc.internal.pageSize.getHeight();
    storyDoc.setFontSize(22).setFont("helvetica", "bold").text(blueprint.workshopTitle || projectTitle, storyPageWidth / 2, storyPageHeight / 3, { align: 'center' });
    if (config.characterReference?.imageBase64) {
        try { storyDoc.addImage(config.characterReference.imageBase64, 'JPEG', storyPageWidth / 2 - 20, storyPageHeight / 3 + 15, 40, 40); } catch (e) { console.error(e); }
    }
    addPdfBrandingFooter(storyDoc, brandName, 1, (blueprint.socialStory?.length || 0) + 1, userPlan);

    for (const [index, scene] of (blueprint.socialStory || []).entries()) {
        storyDoc.addPage();
        if (scene.currentImageUrl) {
            try { storyDoc.addImage(scene.currentImageUrl, 'JPEG', storyMargin, storyMargin, storyPageWidth - storyMargin * 2, storyPageHeight / 2 - storyMargin); } catch (e) { console.error(e); }
            if (config.outputOptions?.exportSceneImages) {
                const imageBlob = await (await fetch(scene.currentImageUrl)).blob();
                files.push({ filename: `social_story_images/scene_${scene.sceneId}.jpg`, data: imageBlob });
            }
        }
        storyDoc.setFontSize(11).setFont("helvetica", "normal").setTextColor(0,0,0);
        const textLines = storyDoc.splitTextToSize(scene.sceneText, storyPageWidth - storyMargin * 2);
        storyDoc.text(textLines, storyMargin, storyPageHeight / 2 + storyMargin / 2);
        addPdfBrandingFooter(storyDoc, brandName, index + 2, (blueprint.socialStory?.length || 0) + 1, userPlan);
    }
    files.push({ filename: `1_Poveste_Sociala.pdf`, data: storyDoc.output('blob') });

    // --- 2. Generate Cards PDF ---
    const cardsDoc = new jsPDF('p', 'mm', 'a4');
    const cardMargin = 15, cardWidth = (cardsDoc.internal.pageSize.getWidth() - cardMargin * 3) / 2, cardHeight = (cardsDoc.internal.pageSize.getHeight() - cardMargin * 5) / 4;
    let cardX = cardMargin, cardY = cardMargin;    
    
    const addCardToDoc = (doc: jsPDF, image: string, label: string, isTextOnly = false) => {
        if (cardY + cardHeight > doc.internal.pageSize.getHeight() - cardMargin) { doc.addPage(); cardX = cardMargin; cardY = cardMargin; }
        doc.setDrawColor(200).rect(cardX, cardY, cardWidth, cardHeight, 'S');
        if (!isTextOnly) { doc.addImage(image, 'JPEG', cardX + 5, cardY + 5, cardWidth - 10, cardHeight - 25); }
        const textY = isTextOnly ? cardY + cardHeight / 2 : cardY + cardHeight - 10;
        doc.setFontSize(12).setFont("helvetica", "normal").text(label, cardX + cardWidth / 2, textY, { align: 'center' });
        cardX += cardWidth + cardMargin;
        if (cardX + cardWidth > doc.internal.pageSize.getWidth()) { cardX = cardMargin; cardY += cardHeight + cardMargin; }
    };

    const cardPdfName = config.pedagogicalApproach === 'adhd_intervention' ? `2_Carduri_de_Strategie.pdf`
                      : config.pedagogicalApproach === 'reminiscence_therapy' ? `2_Carduri_de_Conversatie.pdf`
                      : `2_Carduri_Montessori_3_Parti.pdf`;

    for (const card of blueprint.threePartCardElements || []) {
        if (card.imageUrl) { // Assuming images are pre-generated during an interactive step
            addCardToDoc(cardsDoc, card.imageUrl, card.label);
            
            if (config.pedagogicalApproach === 'montessori') {
                addCardToDoc(cardsDoc, card.imageUrl, ""); // Card with just image
                addCardToDoc(cardsDoc, card.label, card.label, true); // Card with just text
            }
        }
    }
    files.push({ filename: cardPdfName, data: cardsDoc.output('blob') });

    // --- 3. Generate Sequencing Cards PDF ---
    const sequencingDoc = new jsPDF('p', 'mm', 'a4');
    cardX = cardMargin; cardY = cardMargin;
    for (const scene of blueprint.socialStory) {
        if (scene.currentImageUrl) {
            if (cardY + cardHeight > sequencingDoc.internal.pageSize.getHeight() - cardMargin) { sequencingDoc.addPage(); cardX = cardMargin; cardY = cardMargin; }
            sequencingDoc.setDrawColor(200).rect(cardX, cardY, cardWidth, cardHeight, 'S');
            sequencingDoc.addImage(scene.currentImageUrl, 'JPEG', cardX + 5, cardY + 5, cardWidth - 10, cardHeight - 10);
            cardX += cardWidth + cardMargin;
            if (cardX + cardWidth > sequencingDoc.internal.pageSize.getWidth()) { cardX = cardMargin; cardY += cardHeight + cardMargin; }
        }
    }
    files.push({ filename: `3_Carduri_de_Secventiere.pdf`, data: sequencingDoc.output('blob') });

    // --- 4. Generate Educator/Caregiver Guide PDF ---
    const guideDoc = new jsPDF('p', 'mm', 'a4');
    guideDoc.setFontSize(18).setFont("helvetica", "bold").text("Ghid pentru Părinte/Educator/Îngrijitor", 20, 20);
    guideDoc.setFontSize(12).setFont("helvetica", "normal");
    const guideLines = guideDoc.splitTextToSize(blueprint.educatorGuideText, guideDoc.internal.pageSize.getWidth() - 40);
    guideDoc.text(guideLines, 20, 35);
    addPdfBrandingFooter(guideDoc, brandName, 1, 1, userPlan);
    files.push({ filename: `4_Ghid_Terapeutic.pdf`, data: guideDoc.output('blob') });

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
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const prompt = `You are a professional party planner AI assistant. Party Theme: "${config.theme}". Honoree: ${config.honoreeName}, celebrating their ${config.honoreeAge} birthday. Generate a comprehensive party plan as a single, valid JSON object.`;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
    return parseJsonFromAiResponse(response.text) as UltimatePartyPlannerBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const planDoc = new jsPDF();
    planDoc.text(`Party Plan for ${config.honoreeName}`, 20, 20);
    files.push({ filename: "Party_Plan.pdf", data: planDoc.output('blob')});
    return files;
  }
};

const BoardGameModule: WorkshopModule<BoardGameConfig, BoardGameBlueprint> = {
  moduleId: 'boardGameGenerator', displayName: 'Board Game Generator', icon: NotebookText, isPremium: true, categorySuggestion: 'party-games-planners',
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<BoardGameConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onConfigChange({ ...config, [e.target.name]: e.target.value });
    return (
      <div className="space-y-4">
        <div><label htmlFor="gameTheme" className="form-label">Game Theme *</label><input type="text" name="gameTheme" id="gameTheme" value={config.gameTheme || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const prompt = `You are a creative board game designer for children. Game Theme: "${config.gameTheme}". Generate the core components for a new board game as a single, valid JSON object.`;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonFromAiResponse(response.text) as BoardGameBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const rulesDoc = new jsPDF();
    rulesDoc.text(blueprint.gameTitle, 20, 20);
    rulesDoc.text(blueprint.gameRules, 20, 30);
    files.push({ filename: `${blueprint.gameTitle}_Rules.pdf`, data: rulesDoc.output('blob') });
    return files;
  },
};


const MarketingContentEngineModule: WorkshopModule<MarketingContentEngineConfig, MarketingContentEngineBlueprint> = {
    moduleId: 'marketingContentEngine', displayName: 'Marketing Content Engine', icon: Brain, isPremium: true, categorySuggestion: 'marketing & seo',
    renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData, aiRef, allProjects) => {
        const config = currentConfig as Partial<MarketingContentEngineConfig>;
        const handleProjectSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
            onConfigChange({ ...config, selectedProjectId: e.target.value || null });
        };
        if (!allProjects || allProjects.length === 0) {
            return <p>No projects available.</p>;
        }
        return (
            <div>
                <label htmlFor="selectedProjectId">Select Project</label>
                <select name="selectedProjectId" id="selectedProjectId" value={config.selectedProjectId || ""} onChange={handleProjectSelection} required>
                    <option value="" disabled>-- Select a Project --</option>
                    {allProjects.map(proj => (<option key={proj.id} value={proj.id}>{proj.title}</option>))}
                </select>
            </div>
        );
    },
    generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle, visualStylePrompt, allProjects, availableVisualStyles) => {
        if (!aiRef.current) throw new Error("AI client not initialized.");
        if (!config.selectedProjectId || !allProjects || !availableVisualStyles) throw new Error("Project or styles not available.");
        const selectedProject = allProjects.find(p => p.id === config.selectedProjectId);
        if (!selectedProject) throw new Error("Selected project not found.");
        const prompt = `You are an expert TPT and Etsy seller. Based on the project summary: ${JSON.stringify(selectedProject)}, generate a complete marketing kit as a single, valid JSON object.`;
        const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
        return parseJsonFromAiResponse(response.text) as MarketingContentEngineBlueprint;
    },
    generateFinalAssets: async (config, blueprint) => {
        const marketingContent = `TPT Title: ${blueprint.tptTitle}\n\nEtsy Title: ${blueprint.etsyTitle}\n...`;
        return [{ filename: "Marketing_Kit.txt", data: new Blob([marketingContent], { type: 'text/plain;charset=utf-8' }) }];
    }
};


export const AVAILABLE_MODULES: Record<string, WorkshopModule<any, any>> = {
  [MontessoriWorkshopCreatorModule.moduleId]: MontessoriWorkshopCreatorModule,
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
    setCurrentProject: React.Dispatch<React.SetStateAction<Project | null>>;
    setActiveView: (view: ActiveView) => void;
    setShowAddComponentModal: (show: boolean) => void;
    userProfile: UserProfile | null;
    visualStyles: VisualStyle[];
    projects: Project[];
    isGiftModeActive: boolean;
    personalizationData: PersonalizationData;
    handleUpdateProject: (data: Partial<Project>) => Promise<void>;
    handleGenerateBlueprint: () => Promise<void>;
    handleGenerateFinalAssets: () => Promise<void>;
    handleAddSuggestedComponents: () => Promise<void>;
    handleRemoveComponent: (id: string) => void;
    handleMarketplaceDataChange: (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => void;
    handlePublishToMarketplace: (status: 'live' | 'private') => void;
    handleGenerateAnimatedVideo: () => Promise<void>;
    handleGenerateVideoScript: () => Promise<void>;
    handleConceptualVeoGeneration: () => void;
    isLoading: boolean;
    aiRef: React.RefObject<GoogleGenAI | null>;
}> = ({
    currentProject, setCurrentProject, setActiveView, setShowAddComponentModal,
    userProfile, visualStyles, projects, isGiftModeActive, personalizationData,
    handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleGenerateAnimatedVideo,
    handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace,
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

            {module.renderInteractiveEditor && currentProject.generatedData?.socialStory ? (
                module.renderInteractiveEditor(currentProject, (updatedData) => handleUpdateProject(updatedData))
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">1. Configuration ({module.displayName})</h3>
                        {module.renderConfigForm(currentProject.configData, handleConfigChange, isGiftModeActive, personalizationData, aiRef, module.moduleId === 'marketingContentEngine' ? projects : undefined)}
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">2. AI Blueprint</h3>
                        <button onClick={handleGenerateBlueprint} disabled={isLoading || !aiRef.current} className="btn-primary-outline mb-4 flex items-center gap-1.5">
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={16}/>} Generate/Regenerate Blueprint
                        </button>
                        {currentProject.generatedData && (
                            <div className="space-y-2 text-sm text-stone-700 bg-slate-50 p-3 rounded-md mt-4">
                                <p><strong>Title:</strong> {currentProject.generatedData.workshopTitle || 'N/A'}</p>
                            </div>
                        )}
                     </div>
                </div>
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
                                disabled={isLoading || !currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl)}
                                className="btn-primary w-full flex items-center justify-center gap-1.5 disabled:bg-purple-300 disabled:cursor-not-allowed"
                                title={!currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl) ? "Generează toate imaginile scenelor mai întâi" : "Creează un video animat"}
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
        <div className="border-2 border-stone-300 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-stone-800">Free</h3>
          <p className="text-4xl font-extrabold my-4">$0 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_PROJECTS} Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_AI_GENERATIONS_PER_MONTH} AI Generations/month</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to Standard Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Access to Premium Modules</li>
          </ul>
          <button className="w-full btn-secondary-outline" disabled>Your Current Plan</button>
        </div>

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
          </ul>
           <button 
                onClick={() => setActiveView('upgradeToPremium')}
                className="w-full btn-primary text-lg py-3 flex items-center justify-center gap-2"
            >
                <Sparkles size={20}/>
                Upgrade Now
            </button>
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
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);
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
  const functionsInstance = useRef(getFunctions(firebaseApp));


  useEffect(() => {
    if (currentUser) {
      const userDocRef = doc(db, "users", currentUser.uid);
      const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        }
      }, (error) => {
        console.error("Error fetching user profile:", error);
        setErrorMessage("Could not load your user profile.");
      });
      
      setIsLoadingWorkspaces(true);
      const membershipsQuery = query(collection(db, "workspace_members"), where("userId", "==", currentUser.uid));
      const unsubscribeMemberships = onSnapshot(membershipsQuery, async (membershipSnapshot) => {
        const workspaceIds = membershipSnapshot.docs.map(doc => (doc.data() as UserWorkspaceMembership).workspaceId);
        if (workspaceIds.length > 0) {
          const fetchedWorkspaces: UserWorkspace[] = [];
          for (const wsId of workspaceIds) {
            const workspaceDocSnap = await getDoc(doc(db, "workspaces", wsId));
            if (workspaceDocSnap.exists()) {
              fetchedWorkspaces.push({ id: workspaceDocSnap.id, ...workspaceDocSnap.data() } as UserWorkspace);
            }
          }
          setUserWorkspaces(fetchedWorkspaces);
          if (fetchedWorkspaces.length > 0 && !activeWorkspace) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setUserWorkspaces([]);
          setActiveWorkspace(null);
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
      const projectsQuery = query(collection(db, "workspaces", activeWorkspace.id, "projects"), where("userId", "==", currentUser.uid));
      setIsLoading(true);
      const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
        const fetchedProjects: Project[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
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
        }, (error) => console.error("Error fetching visual styles:", error));
        
        return () => { unsubscribeCategories(); unsubscribeTags(); unsubscribeVisualStyles(); };
    } else {
        setCategories([]); setTags([]); setVisualStyles([]);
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
      visualStyleId: visualStyles.find(vs => vs.isDefault)?.id || '',
      components: [],
      userId: currentUser.uid,
      workspaceId: activeWorkspace.id,
      marketplaceStatus: 'private',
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

  const handleGenerateFinalAssets = async () => {
    if (!currentProject || !AVAILABLE_MODULES[currentProject.productType] || !currentProject.generatedData) {
      setErrorMessage("Project, module, or blueprint not ready."); return;
    }
    setIsLoading(true); setErrorMessage(null); setInfoMessage("Generating final assets... this may take a moment.");
    try {
        const module = AVAILABLE_MODULES[currentProject.productType];
        const files = await module.generateFinalAssets(
            currentProject.configData,
            currentProject.generatedData,
            currentProject.components || [],
            currentProject.title,
            aiRef,
            visualStyles.find(vs => vs.id === currentProject.visualStyleId)?.prompt,
            appSettings.brandName,
            appSettings.defaultLanguage,
            userProfile?.plan,
            checkAndIncrementAiUsage
        );
        if (files.length > 0) {
            await exportAsZip(files, `${currentProject.title.replace(/ /g, '_')}_Assets.zip`);
            setInfoMessage("Final assets generated and download started!");
        } else {
            setInfoMessage("No files were generated by the module.");
        }
    } catch (error) {
        console.error("Error generating final assets:", error);
        setErrorMessage(`Failed to generate final assets: ${(error as Error).message}`);
    }
    setIsLoading(false);
  };

  const handleGenerateAnimatedVideo = async () => {
    if (!currentProject) {
      setErrorMessage("No project selected for video generation.");
      return;
    }
    // This would be a premium feature
    if (userProfile?.plan !== 'creator' && userProfile?.plan !== 'premium') {
        setErrorMessage("Video generation is a premium feature. Please upgrade your plan.");
        setActiveView('upgradeToPremium');
        return;
    }
    if (!currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl)) {
        setErrorMessage("Please generate all scene images before creating a video.");
        return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage("Generating animated video... This may take a few minutes.");

    try {
      // SIMULATION of calling a backend function like `generateAnimatedVideo(projectId)`
      await new Promise(resolve => setTimeout(resolve, 7000)); // Simulate long process
      const videoUrl = 'https://storage.googleapis.com/generativeai-downloads/videos/sample.mp4'; // Mock URL
      
      await handleUpdateProject({ animatedVideoUrl: videoUrl });
      setInfoMessage("Animated video generated successfully!");
    } catch (error: any) {
      console.error("Error generating animated video:", error);
      setErrorMessage(error.message || "Failed to generate animated video.");
    }
    setIsLoading(false);
  };

  const handleCreateWorkspace = async () => {
    if (!currentUser || !newWorkspaceName.trim()) {
      setErrorMessage("Workspace name is required.");
      return;
    }
    setIsLoading(true);
    try {
      const newWorkspaceRef = doc(collection(db, "workspaces"));
      const newWorkspaceMemberRef = doc(collection(db, "workspace_members"));
      
      const workspaceData: UserWorkspace = {
        id: newWorkspaceRef.id,
        workspace_name: newWorkspaceName,
        owner_user_id: currentUser.uid,
        user_email: currentUser.email || '',
        created_at: serverTimestamp() as Timestamp,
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
  
  const renderActiveView = () => {
    if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Workspaces...'}</p></div>;
    if (!currentUser && activeView !== 'login' && activeView !== 'signup' && activeView !== 'clientEditPage') {
        setActiveView('login');
        return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const clientKeyFromUrl = urlParams.get('key');
    if (clientKeyFromUrl && activeView !== 'clientEditPage') {
        setActiveClientAccessKey(clientKeyFromUrl);
        setActiveView('clientEditPage');
    }

    switch (activeView) {
      case 'login': return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'signup': return <Suspense fallback={<Loader2/>}><SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'dashboard': return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
      case 'createProject': return <CreateProjectView userProfile={userProfile} isLoading={isLoading} setActiveView={setActiveView} setUpgradeReason={setUpgradeReason} setErrorMessage={setErrorMessage} handleCreateProject={handleCreateProject} />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setActiveView, setShowAddComponentModal, userProfile, visualStyles, projects, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents: ()=>{}, handleRemoveComponent: ()=>{}, handleMarketplaceDataChange: ()=>{}, handlePublishToMarketplace: ()=>{}, handleGenerateVideoScript: ()=>{}, handleConceptualVeoGeneration: ()=>{}, handleGenerateAnimatedVideo, isLoading, aiRef }} /> : (<DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={()=>{}} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><UpgradeToPremiumView setIsLoading={setIsLoading} setErrorMessage={setErrorMessage} stripePromise={stripePromise} functionsInstance={functionsInstance} /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} aiRef={aiRef} /></Suspense>;
      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
      case 'liteColoringPage': return <Suspense fallback={<Loader2 />}><LiteColoringPageGeneratorLazy aiRef={aiRef} userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} brandName={appSettings.brandName} /></Suspense>;
      case 'liteMemoryGame': return <Suspense fallback={<Loader2 />}><LiteMemoryGameGeneratorLazy aiRef={aiRef} userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} /></Suspense>;
      case 'pricing': return <PricingPageView setActiveView={setActiveView} />;
      default: setActiveView('dashboard'); return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
    }
  };

  if (authLoading || isLoadingWorkspaces) { 
    return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">{authLoading ? 'Loading Studio...' : 'Loading Workspaces...'}</p></div>;
  }
  if (!currentUser && !authLoading) { 
     return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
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
            <p className="text-stone-600 text-center mb-4">A workspace is required to use the studio.</p>
             <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-4">Create Your First Workspace</button>
            <p className="text-stone-500 text-center text-sm">If the problem persists, contact support. User: {currentUser.email}</p>
            <button onClick={() => logout().catch(e => console.error("Logout error",e))} className="btn-danger mt-6">Logout and Try Again</button>
        </div>
    );
  }


  return (
    <div className="flex h-screen bg-slate-50">
      <aside className={`flex flex-col shadow-lg transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-gradient-to-b from-purple-700 to-indigo-700 text-white`}>
        {/* Sidebar content here */}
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
          {/* Modal content here */}
        </Modal>
      )}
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


export const AVAILABLE_MODULES: Record<string, WorkshopModule<any, any>> = {
  [MontessoriWorkshopCreatorModule.moduleId]: MontessoriWorkshopCreatorModule,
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
    setCurrentProject: React.Dispatch<React.SetStateAction<Project | null>>;
    setActiveView: (view: ActiveView) => void;
    setShowAddComponentModal: (show: boolean) => void;
    userProfile: UserProfile | null;
    visualStyles: VisualStyle[];
    projects: Project[];
    isGiftModeActive: boolean;
    personalizationData: PersonalizationData;
    handleUpdateProject: (data: Partial<Project>) => Promise<void>;
    handleGenerateBlueprint: () => Promise<void>;
    handleGenerateFinalAssets: () => Promise<void>;
    handleAddSuggestedComponents: () => Promise<void>;
    handleRemoveComponent: (id: string) => void;
    handleMarketplaceDataChange: (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => void;
    handlePublishToMarketplace: (status: 'live' | 'private') => void;
    handleGenerateAnimatedVideo: () => Promise<void>;
    handleGenerateVideoScript: () => Promise<void>;
    handleConceptualVeoGeneration: () => void;
    isLoading: boolean;
    aiRef: React.RefObject<GoogleGenAI | null>;
}> = ({
    currentProject, setCurrentProject, setActiveView, setShowAddComponentModal,
    userProfile, visualStyles, projects, isGiftModeActive, personalizationData,
    handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleGenerateAnimatedVideo,
    handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace,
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

            {module.renderInteractiveEditor && currentProject.generatedData?.socialStory ? (
                module.renderInteractiveEditor(currentProject, (updatedData) => handleUpdateProject(updatedData))
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">1. Configuration ({module.displayName})</h3>
                        {module.renderConfigForm(currentProject.configData, handleConfigChange, isGiftModeActive, personalizationData, aiRef, module.moduleId === 'marketingContentEngine' ? projects : undefined)}
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">2. AI Blueprint</h3>
                        <button onClick={handleGenerateBlueprint} disabled={isLoading || !aiRef.current} className="btn-primary-outline mb-4 flex items-center gap-1.5">
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={16}/>} Generate/Regenerate Blueprint
                        </button>
                        {currentProject.generatedData && (
                            <div className="space-y-2 text-sm text-stone-700 bg-slate-50 p-3 rounded-md mt-4">
                                <p><strong>Title:</strong> {currentProject.generatedData.workshopTitle || 'N/A'}</p>
                            </div>
                        )}
                     </div>
                </div>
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
                                disabled={isLoading || !currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl)}
                                className="btn-primary w-full flex items-center justify-center gap-1.5 disabled:bg-purple-300 disabled:cursor-not-allowed"
                                title={!currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl) ? "Generează toate imaginile scenelor mai întâi" : "Creează un video animat"}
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
        <div className="border-2 border-stone-300 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-stone-800">Free</h3>
          <p className="text-4xl font-extrabold my-4">$0 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_PROJECTS} Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_AI_GENERATIONS_PER_MONTH} AI Generations/month</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to Standard Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Access to Premium Modules</li>
          </ul>
          <button className="w-full btn-secondary-outline" disabled>Your Current Plan</button>
        </div>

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
          </ul>
           <button 
                onClick={() => setActiveView('upgradeToPremium')}
                className="w-full btn-primary text-lg py-3 flex items-center justify-center gap-2"
            >
                <Sparkles size={20}/>
                Upgrade Now
            </button>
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
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);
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
  const functionsInstance = useRef(getFunctions(firebaseApp));


  useEffect(() => {
    if (currentUser) {
      const userDocRef = doc(db, "users", currentUser.uid);
      const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        }
      }, (error) => {
        console.error("Error fetching user profile:", error);
        setErrorMessage("Could not load your user profile.");
      });
      
      setIsLoadingWorkspaces(true);
      const membershipsQuery = query(collection(db, "workspace_members"), where("userId", "==", currentUser.uid));
      const unsubscribeMemberships = onSnapshot(membershipsQuery, async (membershipSnapshot) => {
        const workspaceIds = membershipSnapshot.docs.map(doc => (doc.data() as UserWorkspaceMembership).workspaceId);
        if (workspaceIds.length > 0) {
          const fetchedWorkspaces: UserWorkspace[] = [];
          for (const wsId of workspaceIds) {
            const workspaceDocSnap = await getDoc(doc(db, "workspaces", wsId));
            if (workspaceDocSnap.exists()) {
              fetchedWorkspaces.push({ id: workspaceDocSnap.id, ...workspaceDocSnap.data() } as UserWorkspace);
            }
          }
          setUserWorkspaces(fetchedWorkspaces);
          if (fetchedWorkspaces.length > 0 && !activeWorkspace) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setUserWorkspaces([]);
          setActiveWorkspace(null);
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
      const projectsQuery = query(collection(db, "workspaces", activeWorkspace.id, "projects"), where("userId", "==", currentUser.uid));
      setIsLoading(true);
      const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
        const fetchedProjects: Project[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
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
        }, (error) => console.error("Error fetching visual styles:", error));
        
        return () => { unsubscribeCategories(); unsubscribeTags(); unsubscribeVisualStyles(); };
    } else {
        setCategories([]); setTags([]); setVisualStyles([]);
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
      visualStyleId: visualStyles.find(vs => vs.isDefault)?.id || '',
      components: [],
      userId: currentUser.uid,
      workspaceId: activeWorkspace.id,
      marketplaceStatus: 'private',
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

  const handleGenerateFinalAssets = async () => {
    if (!currentProject || !AVAILABLE_MODULES[currentProject.productType] || !currentProject.generatedData) {
      setErrorMessage("Project, module, or blueprint not ready."); return;
    }
    setIsLoading(true); setErrorMessage(null); setInfoMessage("Generating final assets... this may take a moment.");
    try {
        const module = AVAILABLE_MODULES[currentProject.productType];
        const files = await module.generateFinalAssets(
            currentProject.configData,
            currentProject.generatedData,
            currentProject.components || [],
            currentProject.title,
            aiRef,
            visualStyles.find(vs => vs.id === currentProject.visualStyleId)?.prompt,
            appSettings.brandName,
            appSettings.defaultLanguage,
            userProfile?.plan,
            checkAndIncrementAiUsage
        );
        if (files.length > 0) {
            await exportAsZip(files, `${currentProject.title.replace(/ /g, '_')}_Assets.zip`);
            setInfoMessage("Final assets generated and download started!");
        } else {
            setInfoMessage("No files were generated by the module.");
        }
    } catch (error) {
        console.error("Error generating final assets:", error);
        setErrorMessage(`Failed to generate final assets: ${(error as Error).message}`);
    }
    setIsLoading(false);
  };

  const handleGenerateAnimatedVideo = async () => {
    if (!currentProject) {
      setErrorMessage("No project selected for video generation.");
      return;
    }
    // This would be a premium feature
    if (userProfile?.plan !== 'creator' && userProfile?.plan !== 'premium') {
        setErrorMessage("Video generation is a premium feature. Please upgrade your plan.");
        setActiveView('upgradeToPremium');
        return;
    }
    if (!currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl)) {
        setErrorMessage("Please generate all scene images before creating a video.");
        return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage("Generating animated video... This may take a few minutes.");

    try {
      // SIMULATION of calling a backend function like `generateAnimatedVideo(projectId)`
      await new Promise(resolve => setTimeout(resolve, 7000)); // Simulate long process
      const videoUrl = 'https://storage.googleapis.com/generativeai-downloads/videos/sample.mp4'; // Mock URL
      
      await handleUpdateProject({ animatedVideoUrl: videoUrl });
      setInfoMessage("Animated video generated successfully!");
    } catch (error: any) {
      console.error("Error generating animated video:", error);
      setErrorMessage(error.message || "Failed to generate animated video.");
    }
    setIsLoading(false);
  };

  const handleCreateWorkspace = async () => {
    if (!currentUser || !newWorkspaceName.trim()) {
      setErrorMessage("Workspace name is required.");
      return;
    }
    setIsLoading(true);
    try {
      const newWorkspaceRef = doc(collection(db, "workspaces"));
      const newWorkspaceMemberRef = doc(collection(db, "workspace_members"));
      
      const workspaceData: UserWorkspace = {
        id: newWorkspaceRef.id,
        workspace_name: newWorkspaceName,
        owner_user_id: currentUser.uid,
        user_email: currentUser.email || '',
        created_at: serverTimestamp() as Timestamp,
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
  
  const renderActiveView = () => {
    if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Workspaces...'}</p></div>;
    if (!currentUser && activeView !== 'login' && activeView !== 'signup' && activeView !== 'clientEditPage') {
        setActiveView('login');
        return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const clientKeyFromUrl = urlParams.get('key');
    if (clientKeyFromUrl && activeView !== 'clientEditPage') {
        setActiveClientAccessKey(clientKeyFromUrl);
        setActiveView('clientEditPage');
    }

    switch (activeView) {
      case 'login': return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'signup': return <Suspense fallback={<Loader2/>}><SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'dashboard': return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
      case 'createProject': return <CreateProjectView userProfile={userProfile} isLoading={isLoading} setActiveView={setActiveView} setUpgradeReason={setUpgradeReason} setErrorMessage={setErrorMessage} handleCreateProject={handleCreateProject} />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setActiveView, setShowAddComponentModal, userProfile, visualStyles, projects, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents: ()=>{}, handleRemoveComponent: ()=>{}, handleMarketplaceDataChange: ()=>{}, handlePublishToMarketplace: ()=>{}, handleGenerateVideoScript: ()=>{}, handleConceptualVeoGeneration: ()=>{}, handleGenerateAnimatedVideo, isLoading, aiRef }} /> : (<DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={()=>{}} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><UpgradeToPremiumView setIsLoading={setIsLoading} setErrorMessage={setErrorMessage} stripePromise={stripePromise} functionsInstance={functionsInstance} /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} aiRef={aiRef} /></Suspense>;
      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
      case 'liteColoringPage': return <Suspense fallback={<Loader2 />}><LiteColoringPageGeneratorLazy aiRef={aiRef} userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} brandName={appSettings.brandName} /></Suspense>;
      case 'liteMemoryGame': return <Suspense fallback={<Loader2 />}><LiteMemoryGameGeneratorLazy aiRef={aiRef} userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} /></Suspense>;
      case 'pricing': return <PricingPageView setActiveView={setActiveView} />;
      default: setActiveView('dashboard'); return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
    }
  };

  if (authLoading || isLoadingWorkspaces) { 
    return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">{authLoading ? 'Loading Studio...' : 'Loading Workspaces...'}</p></div>;
  }
  if (!currentUser && !authLoading) { 
     return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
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
            <p className="text-stone-600 text-center mb-4">A workspace is required to use the studio.</p>
             <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-4">Create Your First Workspace</button>
            <p className="text-stone-500 text-center text-sm">If the problem persists, contact support. User: {currentUser.email}</p>
            <button onClick={() => logout().catch(e => console.error("Logout error",e))} className="btn-danger mt-6">Logout and Try Again</button>
        </div>
    );
  }


  return (
    <div className="flex h-screen bg-slate-50">
      <aside className={`flex flex-col shadow-lg transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-gradient-to-b from-purple-700 to-indigo-700 text-white`}>
        {/* Sidebar content here */}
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
          {/* Modal content here */}
        </Modal>
      )}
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
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const prompt = `You are a professional party planner AI assistant. Party Theme: "${config.theme}". Honoree: ${config.honoreeName}, celebrating their ${config.honoreeAge} birthday. Generate a comprehensive party plan as a single, valid JSON object.`;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
    return parseJsonFromAiResponse(response.text) as UltimatePartyPlannerBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const planDoc = new jsPDF();
    planDoc.text(`Party Plan for ${config.honoreeName}`, 20, 20);
    files.push({ filename: "Party_Plan.pdf", data: planDoc.output('blob')});
    return files;
  }
};

const BoardGameModule: WorkshopModule<BoardGameConfig, BoardGameBlueprint> = {
  moduleId: 'boardGameGenerator', displayName: 'Board Game Generator', icon: NotebookText, isPremium: true, categorySuggestion: 'party-games-planners',
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<BoardGameConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onConfigChange({ ...config, [e.target.name]: e.target.value });
    return (
      <div className="space-y-4">
        <div><label htmlFor="gameTheme" className="form-label">Game Theme *</label><input type="text" name="gameTheme" id="gameTheme" value={config.gameTheme || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    if (!aiRef.current) throw new Error("AI client not initialized.");
    const prompt = `You are a creative board game designer for children. Game Theme: "${config.gameTheme}". Generate the core components for a new board game as a single, valid JSON object.`;
    const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" } });
    return parseJsonFromAiResponse(response.text) as BoardGameBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const rulesDoc = new jsPDF();
    rulesDoc.text(blueprint.gameTitle, 20, 20);
    rulesDoc.text(blueprint.gameRules, 20, 30);
    files.push({ filename: `${blueprint.gameTitle}_Rules.pdf`, data: rulesDoc.output('blob') });
    return files;
  },
};


const MarketingContentEngineModule: WorkshopModule<MarketingContentEngineConfig, MarketingContentEngineBlueprint> = {
    moduleId: 'marketingContentEngine', displayName: 'Marketing Content Engine', icon: Brain, isPremium: true, categorySuggestion: 'marketing & seo',
    renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData, aiRef, allProjects) => {
        const config = currentConfig as Partial<MarketingContentEngineConfig>;
        const handleProjectSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
            onConfigChange({ ...config, selectedProjectId: e.target.value || null });
        };
        if (!allProjects || allProjects.length === 0) {
            return <p>No projects available.</p>;
        }
        return (
            <div>
                <label htmlFor="selectedProjectId">Select Project</label>
                <select name="selectedProjectId" id="selectedProjectId" value={config.selectedProjectId || ""} onChange={handleProjectSelection} required>
                    <option value="" disabled>-- Select a Project --</option>
                    {allProjects.map(proj => (<option key={proj.id} value={proj.id}>{proj.title}</option>))}
                </select>
            </div>
        );
    },
    generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle, visualStylePrompt, allProjects, availableVisualStyles) => {
        if (!aiRef.current) throw new Error("AI client not initialized.");
        if (!config.selectedProjectId || !allProjects || !availableVisualStyles) throw new Error("Project or styles not available.");
        const selectedProject = allProjects.find(p => p.id === config.selectedProjectId);
        if (!selectedProject) throw new Error("Selected project not found.");
        const prompt = `You are an expert TPT and Etsy seller. Based on the project summary: ${JSON.stringify(selectedProject)}, generate a complete marketing kit as a single, valid JSON object.`;
        const response = await aiRef.current.models.generateContent({ model: 'gemini-2.5-flash-preview-04-17', contents: prompt, config: { responseMimeType: "application/json" }});
        return parseJsonFromAiResponse(response.text) as MarketingContentEngineBlueprint;
    },
    generateFinalAssets: async (config, blueprint) => {
        const marketingContent = `TPT Title: ${blueprint.tptTitle}\n\nEtsy Title: ${blueprint.etsyTitle}\n...`;
        return [{ filename: "Marketing_Kit.txt", data: new Blob([marketingContent], { type: 'text/plain;charset=utf-8' }) }];
    }
};


export const AVAILABLE_MODULES: Record<string, WorkshopModule<any, any>> = {
  [MontessoriWorkshopCreatorModule.moduleId]: MontessoriWorkshopCreatorModule,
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
    setCurrentProject: React.Dispatch<React.SetStateAction<Project | null>>;
    setActiveView: (view: ActiveView) => void;
    setShowAddComponentModal: (show: boolean) => void;
    userProfile: UserProfile | null;
    visualStyles: VisualStyle[];
    projects: Project[];
    isGiftModeActive: boolean;
    personalizationData: PersonalizationData;
    handleUpdateProject: (data: Partial<Project>) => Promise<void>;
    handleGenerateBlueprint: () => Promise<void>;
    handleGenerateFinalAssets: () => Promise<void>;
    handleAddSuggestedComponents: () => Promise<void>;
    handleRemoveComponent: (id: string) => void;
    handleMarketplaceDataChange: (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => void;
    handlePublishToMarketplace: (status: 'live' | 'private') => void;
    handleGenerateAnimatedVideo: () => Promise<void>;
    handleGenerateVideoScript: () => Promise<void>;
    handleConceptualVeoGeneration: () => void;
    isLoading: boolean;
    aiRef: React.RefObject<GoogleGenAI | null>;
}> = ({
    currentProject, setCurrentProject, setActiveView, setShowAddComponentModal,
    userProfile, visualStyles, projects, isGiftModeActive, personalizationData,
    handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleGenerateAnimatedVideo,
    handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace,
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

            {module.renderInteractiveEditor && currentProject.generatedData?.socialStory ? (
                module.renderInteractiveEditor(currentProject, (updatedData) => handleUpdateProject(updatedData))
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">1. Configuration ({module.displayName})</h3>
                        {module.renderConfigForm(currentProject.configData, handleConfigChange, isGiftModeActive, personalizationData, aiRef, module.moduleId === 'marketingContentEngine' ? projects : undefined)}
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">2. AI Blueprint</h3>
                        <button onClick={handleGenerateBlueprint} disabled={isLoading || !aiRef.current} className="btn-primary-outline mb-4 flex items-center gap-1.5">
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={16}/>} Generate/Regenerate Blueprint
                        </button>
                        {currentProject.generatedData && (
                            <div className="space-y-2 text-sm text-stone-700 bg-slate-50 p-3 rounded-md mt-4">
                                <p><strong>Title:</strong> {currentProject.generatedData.workshopTitle || 'N/A'}</p>
                            </div>
                        )}
                     </div>
                </div>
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
                                disabled={isLoading || !currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl)}
                                className="btn-primary w-full flex items-center justify-center gap-1.5 disabled:bg-purple-300 disabled:cursor-not-allowed"
                                title={!currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl) ? "Generează toate imaginile scenelor mai întâi" : "Creează un video animat"}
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
        <div className="border-2 border-stone-300 rounded-lg p-8">
          <h3 className="text-2xl font-bold text-stone-800">Free</h3>
          <p className="text-4xl font-extrabold my-4">$0 <span className="text-base font-normal text-stone-500">/ month</span></p>
          <ul className="text-left space-y-3 text-stone-600 mb-8">
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_PROJECTS} Projects</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> {MAX_FREE_AI_GENERATIONS_PER_MONTH} AI Generations/month</li>
            <li className="flex items-center gap-3"><CheckCircle className="text-green-500" size={20}/> Access to Standard Modules</li>
            <li className="flex items-center gap-3"><XCircle className="text-red-400" size={20}/> Access to Premium Modules</li>
          </ul>
          <button className="w-full btn-secondary-outline" disabled>Your Current Plan</button>
        </div>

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
          </ul>
           <button 
                onClick={() => setActiveView('upgradeToPremium')}
                className="w-full btn-primary text-lg py-3 flex items-center justify-center gap-2"
            >
                <Sparkles size={20}/>
                Upgrade Now
            </button>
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
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);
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
  const functionsInstance = useRef(getFunctions(firebaseApp));


  useEffect(() => {
    if (currentUser) {
      const userDocRef = doc(db, "users", currentUser.uid);
      const unsubscribeProfile = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        }
      }, (error) => {
        console.error("Error fetching user profile:", error);
        setErrorMessage("Could not load your user profile.");
      });
      
      setIsLoadingWorkspaces(true);
      const membershipsQuery = query(collection(db, "workspace_members"), where("userId", "==", currentUser.uid));
      const unsubscribeMemberships = onSnapshot(membershipsQuery, async (membershipSnapshot) => {
        const workspaceIds = membershipSnapshot.docs.map(doc => (doc.data() as UserWorkspaceMembership).workspaceId);
        if (workspaceIds.length > 0) {
          const fetchedWorkspaces: UserWorkspace[] = [];
          for (const wsId of workspaceIds) {
            const workspaceDocSnap = await getDoc(doc(db, "workspaces", wsId));
            if (workspaceDocSnap.exists()) {
              fetchedWorkspaces.push({ id: workspaceDocSnap.id, ...workspaceDocSnap.data() } as UserWorkspace);
            }
          }
          setUserWorkspaces(fetchedWorkspaces);
          if (fetchedWorkspaces.length > 0 && !activeWorkspace) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setUserWorkspaces([]);
          setActiveWorkspace(null);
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
      const projectsQuery = query(collection(db, "workspaces", activeWorkspace.id, "projects"), where("userId", "==", currentUser.uid));
      setIsLoading(true);
      const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
        const fetchedProjects: Project[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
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
        }, (error) => console.error("Error fetching visual styles:", error));
        
        return () => { unsubscribeCategories(); unsubscribeTags(); unsubscribeVisualStyles(); };
    } else {
        setCategories([]); setTags([]); setVisualStyles([]);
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
      visualStyleId: visualStyles.find(vs => vs.isDefault)?.id || '',
      components: [],
      userId: currentUser.uid,
      workspaceId: activeWorkspace.id,
      marketplaceStatus: 'private',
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

  const handleGenerateFinalAssets = async () => {
    if (!currentProject || !AVAILABLE_MODULES[currentProject.productType] || !currentProject.generatedData) {
      setErrorMessage("Project, module, or blueprint not ready."); return;
    }
    setIsLoading(true); setErrorMessage(null); setInfoMessage("Generating final assets... this may take a moment.");
    try {
        const module = AVAILABLE_MODULES[currentProject.productType];
        const files = await module.generateFinalAssets(
            currentProject.configData,
            currentProject.generatedData,
            currentProject.components || [],
            currentProject.title,
            aiRef,
            visualStyles.find(vs => vs.id === currentProject.visualStyleId)?.prompt,
            appSettings.brandName,
            appSettings.defaultLanguage,
            userProfile?.plan,
            checkAndIncrementAiUsage
        );
        if (files.length > 0) {
            await exportAsZip(files, `${currentProject.title.replace(/ /g, '_')}_Assets.zip`);
            setInfoMessage("Final assets generated and download started!");
        } else {
            setInfoMessage("No files were generated by the module.");
        }
    } catch (error) {
        console.error("Error generating final assets:", error);
        setErrorMessage(`Failed to generate final assets: ${(error as Error).message}`);
    }
    setIsLoading(false);
  };

  const handleGenerateAnimatedVideo = async () => {
    if (!currentProject) {
      setErrorMessage("No project selected for video generation.");
      return;
    }
    // This would be a premium feature
    if (userProfile?.plan !== 'creator' && userProfile?.plan !== 'premium') {
        setErrorMessage("Video generation is a premium feature. Please upgrade your plan.");
        setActiveView('upgradeToPremium');
        return;
    }
    if (!currentProject.generatedData?.socialStory?.every((s: any) => s.currentImageUrl)) {
        setErrorMessage("Please generate all scene images before creating a video.");
        return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage("Generating animated video... This may take a few minutes.");

    try {
      // SIMULATION of calling a backend function like `generateAnimatedVideo(projectId)`
      await new Promise(resolve => setTimeout(resolve, 7000)); // Simulate long process
      const videoUrl = 'https://storage.googleapis.com/generativeai-downloads/videos/sample.mp4'; // Mock URL
      
      await handleUpdateProject({ animatedVideoUrl: videoUrl });
      setInfoMessage("Animated video generated successfully!");
    } catch (error: any) {
      console.error("Error generating animated video:", error);
      setErrorMessage(error.message || "Failed to generate animated video.");
    }
    setIsLoading(false);
  };

  const handleCreateWorkspace = async () => {
    if (!currentUser || !newWorkspaceName.trim()) {
      setErrorMessage("Workspace name is required.");
      return;
    }
    setIsLoading(true);
    try {
      const newWorkspaceRef = doc(collection(db, "workspaces"));
      const newWorkspaceMemberRef = doc(collection(db, "workspace_members"));
      
      const workspaceData: UserWorkspace = {
        id: newWorkspaceRef.id,
        workspace_name: newWorkspaceName,
        owner_user_id: currentUser.uid,
        user_email: currentUser.email || '',
        created_at: serverTimestamp() as Timestamp,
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
  
  const renderActiveView = () => {
    if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Workspaces...'}</p></div>;
    if (!currentUser && activeView !== 'login' && activeView !== 'signup' && activeView !== 'clientEditPage') {
        setActiveView('login');
        return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
    }
    
    const urlParams = new URLSearchParams(window.location.search);
    const clientKeyFromUrl = urlParams.get('key');
    if (clientKeyFromUrl && activeView !== 'clientEditPage') {
        setActiveClientAccessKey(clientKeyFromUrl);
        setActiveView('clientEditPage');
    }

    switch (activeView) {
      case 'login': return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'signup': return <Suspense fallback={<Loader2/>}><SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'dashboard': return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
      case 'createProject': return <CreateProjectView userProfile={userProfile} isLoading={isLoading} setActiveView={setActiveView} setUpgradeReason={setUpgradeReason} setErrorMessage={setErrorMessage} handleCreateProject={handleCreateProject} />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setActiveView, setShowAddComponentModal, userProfile, visualStyles, projects, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents: ()=>{}, handleRemoveComponent: ()=>{}, handleMarketplaceDataChange: ()=>{}, handlePublishToMarketplace: ()=>{}, handleGenerateVideoScript: ()=>{}, handleConceptualVeoGeneration: ()=>{}, handleGenerateAnimatedVideo, isLoading, aiRef }} /> : (<DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={()=>{}} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><UpgradeToPremiumView setIsLoading={setIsLoading} setErrorMessage={setErrorMessage} stripePromise={stripePromise} functionsInstance={functionsInstance} /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} aiRef={aiRef} /></Suspense>;
      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
      case 'liteColoringPage': return <Suspense fallback={<Loader2 />}><LiteColoringPageGeneratorLazy aiRef={aiRef} userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} brandName={appSettings.brandName} /></Suspense>;
      case 'liteMemoryGame': return <Suspense fallback={<Loader2 />}><LiteMemoryGameGeneratorLazy aiRef={aiRef} userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} /></Suspense>;
      case 'pricing': return <PricingPageView setActiveView={setActiveView} />;
      default: setActiveView('dashboard'); return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
    }
  };

  if (authLoading || isLoadingWorkspaces) { 
    return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">{authLoading ? 'Loading Studio...' : 'Loading Workspaces...'}</p></div>;
  }
  if (!currentUser && !authLoading) { 
     return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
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
            <p className="text-stone-600 text-center mb-4">A workspace is required to use the studio.</p>
             <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-4">Create Your First Workspace</button>
            <p className="text-stone-500 text-center text-sm">If the problem persists, contact support. User: {currentUser.email}</p>
            <button onClick={() => logout().catch(e => console.error("Logout error",e))} className="btn-danger mt-6">Logout and Try Again</button>
        </div>
    );
  }


  return (
    <div className="flex h-screen bg-slate-50">
      <aside className={`flex flex-col shadow-lg transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'} bg-gradient-to-b from-purple-700 to-indigo-700 text-white`}>
        {/* Sidebar content here */}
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
          {/* Modal content here */}
        </Modal>
      )}
    </div>
  );
};

const rootElement = document.getElementById('root');
if (rootElement) {
  const root = createRoot(rootElement);
  root.render(
    <React.StrictMode>
      <AuthProvider>
        <App />
      </AuthProvider>
    </React.StrictMode>
  );
}
