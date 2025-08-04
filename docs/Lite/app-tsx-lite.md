/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { useAuth } from './context/AuthContext';
import { db, app as firebaseApp } from './lib/firebase';
import { getFunctions, httpsCallable, Functions } from 'firebase/functions';
import { collection, doc, getDocs, writeBatch, query, where, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, serverTimestamp, Timestamp, setDoc, getDoc, increment } from "firebase/firestore";
import { loadStripe, Stripe } from '@stripe/stripe-js';
import {
  Sparkles, LayoutDashboard, Tags, Settings, PlusCircle, Trash2, Save, X, ChevronLeft, ChevronRight, LogOut, Palette, CheckCircle, Info as InfoIcon, Library, ShieldCheck, PartyPopper, Gift as GiftIcon, ToyBrick, NotebookText, Puzzle, Loader2, BookOpen, Download, Zap, Brain, Video, AlertTriangle, Paintbrush, Briefcase, ChevronDown, Crown, XCircle, Play as PlayIcon, ChevronsUpDown
} from 'lucide-react';

import { 
    UserProfile, Project, WorkshopCategory, WorkshopTag, VisualStyle, AppSettings, WorkshopComponent, PersonalizationData,
    ActiveView, UpgradeReason, UserWorkspace, UserWorkspaceMembership
} from './types';
import { AVAILABLE_MODULES } from './modules.tsx';
import { 
    MAX_FREE_PROJECTS, MAX_FREE_AI_GENERATIONS_PER_MONTH, initialPersonalizationData, 
    initialWorkshopCategoriesGlobal, initialVisualStylesGlobal, STRIPE_PUBLISHABLE_KEY, STRIPE_PREMIUM_PRICE_ID_PLACEHOLDER
} from './config/constants';
import { AVAILABLE_COMPONENT_TYPES, DashboardView, CreateProjectView, WorkshopEditorView, GlobalSettingsView, WorkspacesView, TaxonomiesManagerView, PricingPageView } from './views';
import { Modal, UpgradeToPremiumView, UpgradeReasonContext } from './components';
import { exportAsZip } from './lib/ExportEngine';
import { addPdfBrandingFooter, parseJsonFromAiResponse } from './lib/utils';
import { generateTextContent } from './firebaseFunctions';

// Tipuri pentru răspunsurile Callable Functions
export interface CheckAiUsageResult {
  canProceed: boolean;
  reason?: string;
}
export interface GenerateTextContentResult {
  text: string;
}

// Lazy Loaded Pages
const AdminPanelLazy = lazy(() => import('./pages/AdminPanel'));
const ClientEditPageLazy = lazy(() => import('./pages/ClientEditPage').then(module => ({ default: module.ClientEditPage })).catch(err => { console.error("ClientEditPage chunk failed to load", err); return { default: () => <p>Error loading Client Edit Page. Check console.</p> }; }));
const ProductPipelineEngineLazy = lazy(() => import('./pages/ProductPipelineEngine').then(module => ({ default: module.ProductPipelineEngine })).catch(err => { console.error("ProductPipelineEngine chunk failed to load", err); return { default: () => <p>Error loading Product Pipeline Engine. Check console.</p> }; }));
const LiteColoringPageGeneratorLazy = lazy(() => import('./pages/LiteColoringPageGenerator').then(module => ({ default: module.LiteColoringPageGenerator })).catch(err => { console.error("LiteColoringPageGenerator chunk failed to load", err); return { default: () => <p>Error loading Lite Coloring Page Generator. Check console.</p> }; }));
const LiteMemoryGameGeneratorLazy = lazy(() => import('./pages/LiteMemoryGameGenerator').then(module => ({ default: module.LiteMemoryGameGenerator })).catch(err => { console.error("LiteMemoryGameGenerator chunk failed to load", err); return { default: () => <p>Error loading Lite Memory Game Generator. Check console.</p> }; }));
const Login = lazy(() => import('./pages/Login'));
const SignUp = lazy(() => import('./pages/SignUp'));


const globalInitialAppSettings: AppSettings = { apiKey: '', brandName: 'AI Creative Studio', defaultLanguage: 'en', };

const useGlobalAppSettings = () => {
  const [storedValue, setStoredValue] = useState<AppSettings>(() => { try { const item = window.localStorage.getItem('appSettings_aiwp_v4_global'); return item ? JSON.parse(item) : globalInitialAppSettings; } catch (error) { return globalInitialAppSettings; } });
  const setValue = (value: AppSettings | ((val: AppSettings) => AppSettings)) => { try { const valueToStore = value instanceof Function ? value(storedValue) : value; setStoredValue(valueToStore); window.localStorage.setItem('appSettings_aiwp_v4_global', JSON.stringify(valueToStore)); } catch (error) { console.error('Error setting appSettings in localStorage:', error); } };
  return [storedValue, setValue] as const;
};

const App: React.FC = () => {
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

  const stripePromise = useRef<Promise<Stripe | null> | null>(null);
  const functionsInstance = useRef(getFunctions(firebaseApp));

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
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setUserWorkspaces([]);
          setActiveWorkspace(null);
          console.warn("User has no workspace memberships.");
        }
        setIsLoadingWorkspaces(false);
      }, (error) => {
        console.error("Error fetching user workspace memberships: ", error);
        setErrorMessage("Could not load your workspace memberships.");
        setIsLoadingWorkspaces(false);
      });

      if (activeView === 'login' || activeView === 'signup') setActiveView('dashboard');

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
    if (appSettings.apiKey) {
      try {
        // aiRef.current = new GoogleGenAI({ apiKey: appSettings.apiKey });
        setInfoMessage("AI Client initialized successfully.");
      } catch (error) {
        console.error("Error initializing GoogleGenAI:", error);
        setErrorMessage(`Failed to initialize AI client. ${(error as Error).message}`);
        // aiRef.current = null;
      }
    } else {
      setErrorMessage("Gemini API Key is not set. Please configure it in Global Settings.");
      // aiRef.current = null;
    }
  }, [appSettings.apiKey]);

  useEffect(() => { initializeAiClient(); }, [initializeAiClient]);
  useEffect(() => { if (!stripePromise.current && STRIPE_PUBLISHABLE_KEY) { stripePromise.current = loadStripe(STRIPE_PUBLISHABLE_KEY); } }, []);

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
      marketplaceData: { publicDescription: '', price: 0, coverImageUrl: '' },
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
      await updateDoc(userDocRef, { aiGenerationsCount: 0, lastResetAiGenerations: serverTimestamp() });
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
      setUserProfile(prev => prev ? { ...prev, aiGenerationsCount: (prev.aiGenerationsCount || 0) + 1 } : null);
      return true;
    } catch (error) {
      console.error("Error incrementing AI usage count:", error);
      setErrorMessage("Failed to update AI usage count. Please try again.");
      return false;
    }
  };
    
  // --- AI Proxy Call Helper ---
  const callVertexAIProxy = async (payload: any) => {
    const response = await fetch('/vertex-ai-proxy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!response.ok) throw new Error(`Proxy error: ${response.status}`);
    return response.json();
  };

  // --- Update handleGenerateBlueprint to use Firebase Callable Functions (robust variant) ---
  const handleGenerateBlueprint = async () => {
    if (!currentProject || !AVAILABLE_MODULES[currentProject.productType]) {
      setErrorMessage("Project or module not ready."); return;
    }

    setIsLoading(true);
    setErrorMessage(null);
    setInfoMessage("Generating blueprint via Vertex AI (Firebase)...");
    try {
      // 1. Verifică și incrementează usage AI
      const checkAiUsageFunction = httpsCallable<unknown, CheckAiUsageResult>(functionsInstance.current as Functions, 'checkAndIncrementAiUsage');
      const usageResult = await checkAiUsageFunction();
      const reason = usageResult.data.reason as UpgradeReason | undefined;
      if (!usageResult.data.canProceed) {
        setUpgradeReason(reason || null);
        setErrorMessage(
          reason === 'ai_limit'
            ? 'Limită utilizare AI atinsă: Fără generări gratuite rămase.'
            : 'Eroare de utilizator.'
        );
        setActiveView('upgradeToPremium');
        setIsLoading(false);
        return;
      }

      // 2. Construiește prompt-ul pentru AI
      const prompt = `You are a creative director for a children's educational content company.\nProject Title: "${currentProject.title}"\nTheme: "${currentProject.configData.theme}"\nTarget Age: "${currentProject.configData.targetAge}"\n...`;

      // 3. Apelează funcția Firebase pentru generare text
      const generateTextFunction = httpsCallable<
        { prompt: string; model: string },
        GenerateTextContentResult
      >(functionsInstance.current as Functions, 'generateTextContent');
      const response = await generateTextFunction({
        prompt: prompt,
        model: 'gemini-1.5-flash-001'
      });

      // 4. Parsează răspunsul AI
      const parsedData = parseJsonFromAiResponse(response.data.text);
      await handleUpdateProject({ generatedData: { ...currentProject.generatedData, ...parsedData } });
      setInfoMessage("Blueprint generated via Vertex AI!");
    } catch (error: any) {
      setErrorMessage(
        error?.message ||
        (typeof error === 'object' && 'data' in error && (error as any).data?.message) ||
        'Eroare la generarea blueprint-ului. Încearcă din nou.'
      );
    } finally {
      setIsLoading(false);
    }
  };

  // --- Update handleGenerateFinalAssets to use proxy if needed ---
  const handleGenerateFinalAssets = async () => {
    if (!currentProject || !AVAILABLE_MODULES[currentProject.productType] || !currentProject.generatedData) {
      setErrorMessage("Project, module, or blueprint not ready."); return;
    }

    setIsLoading(true); setErrorMessage(null); setInfoMessage("Generating final assets... this may take a moment.");
    try {
      const projectComponents = currentProject.components || [];
      const currentVisualStylePrompt = visualStyles.find(vs => vs.id === currentProject.visualStyleId)?.prompt;
      // Instead of module.generateFinalAssets(...), call backend if AI is needed
      const payload = {
        url: 'https://vertex-ai-endpoint-url', // Replace with actual Vertex AI endpoint
        data: {
          config: currentProject.configData,
          blueprint: currentProject.generatedData,
          projectComponents,
          projectTitle: currentProject.title,
          visualStylePrompt: currentVisualStylePrompt,
          brandName: appSettings.brandName,
          defaultLanguage: appSettings.defaultLanguage,
          userPlan: userProfile?.plan
        }
      };
      const files = await callVertexAIProxy(payload);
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
  
  const handleGenerateVideoScript = async () => { /* ... implementation ... */ };
  const handleConceptualVeoGeneration = () => { /* ... implementation ... */ };
  const handleSaveGlobalSettings = (newSettings: AppSettings) => {
    setAppSettings(newSettings);
    setInfoMessage("Global settings saved.");
    if (newSettings.apiKey !== appSettings.apiKey) {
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

    currentProject.generatedData.suggested_component_list.forEach((suggestion: { name: string, type: string, config?: Record<string, any> }) => {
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
  const handleMarketplaceDataChange = (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => { /* ... implementation ... */ };
  const handlePublishToMarketplace = (status: 'live' | 'private') => { /* ... implementation ... */ };

  interface SidebarActionItem { view?: ActiveView; label: string; icon: React.ElementType; action?: () => void; workspaceRequired?: boolean; isMainAction?: boolean; isDynamicCreate?: boolean; }
  interface SidebarSectionItem { section: string; workspaceRequired?: boolean; }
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
    { view: 'workspaces', label: 'Manage Workspaces', icon: Briefcase, workspaceRequired: false },
  ];
    
  const renderActiveView = () => {
    if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Workspaces...'}</p></div>;
    
    // Handle URL based routing for client page first
    const urlParams = new URLSearchParams(window.location.search);
    const clientKeyFromUrl = urlParams.get('key');
    if (clientKeyFromUrl && activeClientAccessKey !== clientKeyFromUrl) {
      setActiveClientAccessKey(clientKeyFromUrl);
      setActiveView('clientEditPage');
    }
    if (activeView === 'clientEditPage' && activeClientAccessKey) {
       return <Suspense fallback={<Loader2 className="animate-spin" />}><ClientEditPageLazy accessKey={activeClientAccessKey} /></Suspense>;
    }

    if (!currentUser && activeView !== 'login' && activeView !== 'signup') {
        setActiveView('login');
        return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
    }
    
    switch (activeView) {
      case 'login': return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'signup': return <Suspense fallback={<Loader2/>}><SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
      case 'dashboard': return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
      case 'createProject': return <CreateProjectView userProfile={userProfile} isLoading={isLoading} setActiveView={setActiveView} setUpgradeReason={setUpgradeReason} setErrorMessage={setErrorMessage} handleCreateProject={handleCreateProject} />;
      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setCurrentProject, setActiveView, setShowAddComponentModal, userProfile, visualStyles, projects, isGiftModeActive, personalizationData, handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents, handleRemoveComponent, isLoading }} /> : (<DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />);
      case 'globalSettings': return <GlobalSettingsView appSettings={appSettings} handleSaveGlobalSettings={handleSaveGlobalSettings} />;
      case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
      case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><UpgradeToPremiumView setIsLoading={setIsLoading} setErrorMessage={setErrorMessage} stripePromise={stripePromise} functionsInstance={functionsInstance} /></UpgradeReasonContext.Provider>;
      case 'adminPanel': return <Suspense fallback={<Loader2 />}><AdminPanelLazy /></Suspense>;
      case 'productPipeline': return <Suspense fallback={<Loader2 />}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} /></Suspense>;
      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
      case 'liteColoringPage': return <Suspense fallback={<Loader2 />}><LiteColoringPageGeneratorLazy userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} brandName={appSettings.brandName} /></Suspense>;
      case 'liteMemoryGame': return <Suspense fallback={<Loader2 />}><LiteMemoryGameGeneratorLazy userProfile={userProfile} infoMessage={infoMessage} setErrorMessage={setErrorMessage} setInfoMessage={setInfoMessage} checkAndIncrementAiUsage={checkAndIncrementAiUsage} /></Suspense>;
      case 'pricing': return <PricingPageView setActiveView={setActiveView} />;
      default: setActiveView('dashboard'); return <DashboardView projects={projects} isLoading={isLoading} setCurrentProject={setCurrentProject} setActiveView={setActiveView} handleDeleteProject={handleDeleteProject} />;
    }
  };

  // Main App Structure
  if (authLoading || isLoadingWorkspaces) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">{authLoading ? 'Loading Studio...' : 'Loading Workspaces...'}</p></div>;
  if (!currentUser && !authLoading) return <Suspense fallback={<Loader2/>}><Login setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} /></Suspense>;
  if (currentUser && !activeWorkspace && userWorkspaces.length > 0 && !isLoadingWorkspaces) { setActiveWorkspace(userWorkspaces[0]); return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">Initializing Workspace...</p></div>; }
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
        {/* Sidebar Content */}
        <div className={`p-5 border-b border-purple-600 transition-all ${isSidebarCollapsed ? 'flex justify-center' : ''}`}>
          <h1 className="text-2xl font-bold flex items-center gap-2"><Sparkles size={28}/> {!isSidebarCollapsed && 'AI Play Studio'}</h1>
        </div>
        <nav className="flex-grow p-3 space-y-1 overflow-y-auto">
          {sidebarItems.map((item, index) => {
            if ('section' in item) return isSidebarCollapsed ? <div key={`section-${index}`} className="my-3 border-t border-purple-600"></div> : <h4 key={`section-${index}`} className="px-2 pt-3 pb-1 text-xs font-semibold text-purple-300 uppercase tracking-wider">{item.section}</h4>;
            if (item.workspaceRequired && !activeWorkspace) return null; 
            const Icon = item.icon;
            const isActive = activeView === item.view;
            return (
              <button key={item.view || `action-${index}`} onClick={item.action || (() => item.view && setActiveView(item.view))} title={item.label} className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'} ${isActive ? 'bg-white/20 text-white shadow-inner' : 'hover:bg-white/10 text-purple-200'}`}>
                {Icon && <Icon size={18} />} {!isSidebarCollapsed && <span>{item.label}</span>}
              </button>
            );
          })}
          {userProfile?.isAdmin && <button onClick={() => setActiveView('adminPanel')} title="Admin Tools" className={`w-full flex items-center px-3 py-2.5 rounded-md text-sm font-medium transition-all ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'} ${activeView === 'adminPanel' ? 'bg-white/20' : 'hover:bg-white/10'}`}><ShieldCheck size={18}/>{!isSidebarCollapsed && <span>Admin Tools</span>}</button>}
        </nav>
        <div className="p-4 border-t border-purple-600">
           <button onClick={() => logout().catch(e => console.error("Logout error:", e))} title={`Logout (${currentUser?.email})`} className={`w-full flex items-center px-3 py-2 rounded-md text-sm font-medium bg-red-500 hover:bg-red-600 text-white transition-colors ${isSidebarCollapsed ? 'justify-center' : 'space-x-3'}`}><LogOut size={18}/>{!isSidebarCollapsed && <span>Logout</span>}</button>
           <button onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)} className="w-full flex items-center justify-center p-2 rounded-md hover:bg-white/10 text-purple-200 mt-3" title={isSidebarCollapsed ? 'Expand' : 'Collapse'}>{isSidebarCollapsed ? <ChevronRight size={20} /> : <ChevronLeft size={20} />}</button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto p-0">
        {errorMessage && <div className="m-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm flex justify-between items-center"><AlertTriangle size={18} className="mr-2"/>{errorMessage} <button onClick={()=>setErrorMessage(null)}><XCircle size={18}/></button></div>}
        {infoMessage && <div className="m-4 p-3 bg-sky-100 border border-sky-400 text-sky-700 rounded-md text-sm flex justify-between items-center"><InfoIcon size={18} className="mr-2"/>{infoMessage} <button onClick={()=>setInfoMessage(null)}><XCircle size={18}/></button></div>}
        <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 size={32} className="animate-spin text-purple-600" /> <p className="ml-2">Loading View...</p></div>}>
          {renderActiveView()}
        </Suspense>
      </main>

      {showCreateWorkspaceModal && <Modal title="Create New Workspace" onClose={() => setShowCreateWorkspaceModal(false)}><div className="space-y-4"><div><label htmlFor="newWorkspaceName" className="form-label">Workspace Name *</label><input type="text" id="newWorkspaceName" value={newWorkspaceName} onChange={(e) => setNewWorkspaceName(e.target.value)} className="form-input mt-1" required /></div><div className="flex justify-end space-x-2"><button onClick={() => setShowCreateWorkspaceModal(false)} className="btn-secondary-outline">Cancel</button><button onClick={handleCreateWorkspace} className="btn-primary" disabled={isLoading || !newWorkspaceName.trim()}>{isLoading ? <Loader2 className="animate-spin" /> : "Create"}</button></div></div></Modal>}
      {showAddComponentModal && <Modal title="Add New Component" onClose={() => setShowAddComponentModal(false)}><div className="space-y-4"><div><label htmlFor="newComponentName" className="form-label">Component Name *</label><input type="text" id="newComponentName" value={newComponentName} onChange={(e) => setNewComponentName(e.target.value)} className="form-input mt-1" required/></div><div><label htmlFor="newComponentType" className="form-label">Component Type *</label><select id="newComponentType" value={newComponentType} onChange={(e) => setNewComponentType(e.target.value)} className="form-select mt-1 bg-white">{AVAILABLE_COMPONENT_TYPES.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}</select></div><div className="flex justify-end space-x-2"><button onClick={() => setShowAddComponentModal(false)} className="btn-secondary-outline">Cancel</button><button onClick={handleAddComponent} className="btn-primary">Add</button></div></div></Modal>}
      {showComponentConfigModal && componentToConfigure && <Modal title={`Configure: ${componentToConfigure.name}`} onClose={() => { setShowComponentConfigModal(false); setComponentToConfigure(null); }}><div className="space-y-4">{AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === componentToConfigure.type)?.renderConfigEditor?.(currentConfigForModal, (field, value) => setCurrentConfigForModal(prev => ({ ...prev, [field]: value }))) || <p>No configuration needed.</p>}<div className="flex justify-end space-x-2"><button onClick={() => setShowComponentConfigModal(false)} className="btn-secondary-outline">Cancel</button><button onClick={handleSaveComponentConfiguration} className="btn-primary">Save</button></div></div></Modal>}
    </div>
  );
};

export default App;
