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
import { addPdfBrandingFooter } from './pdfUtils';
import { AuthProvider, useAuth } from './AuthContext';
import { AppProvider, useAppContext } from './src/contexts/AppContext';
import { useUserProfile } from './src/hooks/useUserProfile';
import Login from './Login';
import SignUp from './SignUp';
import { WorkshopEditorView } from './src/views/WorkshopEditorView';
import { CreateProjectView } from './src/views/CreateProjectView';
import { DashboardView } from './src/views/DashboardView';
import { db, app as firebaseApp } from './src/firebase'; // Functions are now in apiService
import * as apiService from './apiService';
import { parseJsonFromAiResponse } from './src/utils';
import { AVAILABLE_COMPONENT_TYPES } from './src/constants';
import { AVAILABLE_MODULES } from './src/modules';
import type { UserProfile, Project, UserWorkspace, WorkshopCategory, WorkshopTag, VisualStyle, AppSettings, WorkshopKitConfig, WorkshopKitBlueprint, StorySparkConfig, StorySparkBlueprint, UltimatePartyPlannerConfig, UltimatePartyPlannerBlueprint, BoardGameConfig, BoardGameBlueprint, MarketingContentEngineConfig, MarketingContentEngineBlueprint, PersonalizationData, WorkshopModule, ComponentTypeDefinition, WorkshopComponent, UserWorkspaceMembership } from './src/types';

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
  deleteField,
  limit,
  increment,
  runTransaction
} from "firebase/firestore";
import { loadStripe, Stripe, StripeElementsOptions } from '@stripe/stripe-js';

const globalInitialAppSettings: AppSettings = { apiKey: '', brandName: 'AI Creative Studio', defaultLanguage: 'en', };

const useGlobalAppSettings = () => {
  const [storedValue, setStoredValue] = useState<AppSettings>(() => { try { const item = window.localStorage.getItem('appSettings_aiwp_v4_global'); return item ? JSON.parse(item) : globalInitialAppSettings; } catch (error) { return globalInitialAppSettings; } });
  const setValue = (value: AppSettings | ((val: AppSettings) => AppSettings)) => { try { const valueToStore = value instanceof Function ? value(storedValue) : value; setStoredValue(valueToStore); window.localStorage.setItem('appSettings_aiwp_v4_global', JSON.stringify(valueToStore)); } catch (error) { console.error('Error setting appSettings in localStorage:', error); } };
  return [storedValue, setValue] as const;
};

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

  // Most state is now in AppContext, we only need a few local states here.
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true); // Specific for workspace loading
  const [showAddComponentModal, setShowAddComponentModal] = useState(false);
  const [newComponentName, setNewComponentName] = useState('');
  const [newComponentType, setNewComponentType] = useState<string>(AVAILABLE_COMPONENT_TYPES[0]?.id || '');
  const [appSettings, setAppSettings] = useGlobalAppSettings();
  const [componentToConfigure, setComponentToConfigure] = useState<Omit<WorkshopComponent, 'id'> | null>(null);
  const [currentConfigForModal, setCurrentConfigForModal] = useState<Record<string, any>>({});
  const [showComponentConfigModal, setShowComponentConfigModal] = useState(false);
  const [activeClientAccessKey, setActiveClientAccessKey] = useState<string | null>(null); 
  const [userWorkspaces, setUserWorkspaces] = useState<UserWorkspace[]>([]);
  const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>(null);
  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState(false);
  const [newWorkspaceName, setNewWorkspaceName] = useState('');
  const [isWorkspaceSwitcherOpen, setIsWorkspaceSwitcherOpen] = useState(false);
  const [recentlyDeletedProject, setRecentlyDeletedProject] = useState<{id: string; undoTimeout: NodeJS.Timeout} | null>(null);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  
  // Using the central context
  const {
    userProfile, isLoadingProfile, activeWorkspace, setActiveWorkspace, isLoadingWorkspaces: isLoadingWorkspacesFromCtx,
    projects, isLoadingProjects, categories, tags, visualStyles, selectedVisualStyle, setSelectedVisualStyle,
    isLoadingTaxonomies, currentProject, setCurrentProject, activeView, setActiveView, isGiftModeActive,
    setIsGiftModeActive, personalizationData, setPersonalizationData, isLoading, setIsLoading,
    errorMessage, setErrorMessage, infoMessage, setInfoMessage
  } = useAppContext();

  const aiRef = useRef<GoogleGenAI | null>(null);
  const stripePromise = useRef<Promise<Stripe | null> | null>(null);

  useEffect(() => {
    if (projectsError) setErrorMessage(projectsError);
  }, [projectsError]);

  useEffect(() => {
    if (currentUser) {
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

      return () => { unsubscribeMemberships(); };
    } else if (!authLoading) { 
      setActiveView('login');
      setActiveWorkspace(null);
      setUserWorkspaces([]);
      setIsLoadingWorkspaces(false);
    }
  }, [currentUser, authLoading]);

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
    try {
      if (!activeWorkspace) {
        setErrorMessage("Workspace missing.");
        return;
      }

      // Clear any previous undo timeout to avoid conflicts
      if (recentlyDeletedProject) {
        clearTimeout(recentlyDeletedProject.undoTimeout);
      }

      const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", projectId);

      // Set an 'archivedUntil' timestamp 5 minutes in the future.
      // A scheduled Cloud Function can later use this to permanently delete the document.
      const archiveDurationMinutes = 5;
      const archivedUntil = Timestamp.fromMillis(Date.now() + archiveDurationMinutes * 60 * 1000);

      // Perform a "soft delete" by updating the status
      await updateDoc(projectRef, { status: 'archived', archivedUntil: archivedUntil });

      // Set up the undo notification
      setInfoMessage("Project moved to trash.");
      const undoTimeout = setTimeout(() => {
        setRecentlyDeletedProject(null);
      }, 7000); // The "Undo" button will be visible for 7 seconds

      setRecentlyDeletedProject({ id: projectId, undoTimeout });

      }
      setInfoMessage("Project deleted successfully.");
    } catch (error) {
      console.error("Error deleting project:", error);
      setErrorMessage("Failed to delete project.");
    }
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
      // The info message is now handled by handleAwardPoints for better user feedback
      handleAwardPoints('generate_project_blueprint').catch(console.error);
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
      const response: any = await apiService.generateTextContent({ prompt });
      const scriptText = (response.data.text || '').trim();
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

  // Placeholder for a function that might be defined in ./utils
  const addPageIfNeeded = (doc: any, yPos: number, spaceNeeded: number, pageCounter: {current:number}, totalPages: number): number => {
      if (yPos + spaceNeeded > doc.internal.pageSize.getHeight() - 20) { // 20 for footer
          doc.addPage();
          pageCounter.current++;
          return 20; // new yPos on new page
      }
      return yPos;
  };

  const handleUndoDelete = async () => {
    if (!recentlyDeletedProject || !activeWorkspace) return;
    
    // Immediately clear the timeout and hide the undo bar
    clearTimeout(recentlyDeletedProject.undoTimeout);
    
    const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", recentlyDeletedProject.id);
    try {
      // Restore the project by setting status back to 'draft' and removing the 'archivedUntil' field
      await updateDoc(projectRef, { status: 'draft', archivedUntil: deleteField() });
      setInfoMessage("Project restored.");
    } catch (error) {
      setErrorMessage("Failed to restore project.");
    }
    setRecentlyDeletedProject(null); // Hide the undo notification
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
    if (authLoading || isLoadingWorkspacesFromCtx || isLoadingTaxonomies || isLoadingProfile) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Studio Data...'}</p></div>;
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
      case 'dashboard': return <DashboardView />;
      case 'createProject': return <CreateProjectView />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setShowAddComponentModal, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace, handleGenerateVideoScript, handleConceptualVeoGeneration, isLoading, aiRef }} /> : (<DashboardView />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={handleSaveGlobalSettings} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><RenderUpgradeToPremiumView /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 className="animate-spin" />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 className="animate-spin" />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} aiRef={aiRef} allProjects={projects} /></Suspense>;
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
      default: setActiveView('dashboard'); return <DashboardView />;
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
        if (!stripePromise.current || !currentUser) {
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
            const result: any = await apiService.createCheckoutSession({ priceId: STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER });
            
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
  if (authLoading || isLoadingWorkspacesFromCtx || isLoadingTaxonomies || isLoadingProfile) { 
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
        {recentlyDeletedProject && (
           <div className="m-4 p-3 bg-slate-700 text-white rounded-md text-sm flex justify-between items-center shadow-lg animate-fade-in" role="alert">
               <span>Project moved to trash. It will be permanently deleted later.</span>
               <button onClick={handleUndoDelete} className="font-semibold uppercase tracking-wider text-yellow-400 hover:text-yellow-300">Undo</button>
           </div>
        )}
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
        <AppProvider>
          <AIPlayLearnStudioApp />
        </AppProvider>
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
