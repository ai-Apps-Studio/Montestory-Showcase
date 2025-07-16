/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { createContext, useContext, useState, ReactNode, useMemo, useCallback } from 'react';
import {
  doc,
  addDoc,
  updateDoc,
  collection,
  serverTimestamp,
  getDocs,
  query,
  where,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useProjects } from '../hooks/useProjects';
import { useUserProfile } from '../hooks/useUserProfile';
import { useTaxonomies } from '../hooks/useTaxonomies';
import { useWorkspaces } from '../hooks/useWorkspaces';
import { useGlobalAppSettings } from '../hooks/useGlobalAppSettings';
import type {
  ActiveView,
  Project,
  UserProfile,
  UserWorkspace,
  WorkshopCategory,
  WorkshopTag,
  VisualStyle,
  PersonalizationData,
  AppSettings
} from '../types';
import { useAuth } from '../AuthContext';

const MAX_FREE_PROJECTS = 3;

interface AppContextType {
  // State
  userProfile: UserProfile | null;
  isLoadingProfile: boolean;
  activeWorkspace: UserWorkspace | null;
  userWorkspaces: UserWorkspace[];
  isLoadingWorkspaces: boolean;
  projects: Project[];
  isLoadingProjects: boolean;
  categories: WorkshopCategory[];
  tags: WorkshopTag[];
  visualStyles: VisualStyle[];
  selectedVisualStyle: VisualStyle | null;
  isLoadingTaxonomies: boolean;
  currentProject: Project | null;
  activeView: ActiveView;
  isGiftModeActive: boolean;
  personalizationData: PersonalizationData;
  isLoading: boolean; // General purpose loading
  errorMessage: string | null;
  infoMessage: string | null;
  recentlyDeletedProject: {id: string; undoTimeout: NodeJS.Timeout} | null;
  appSettings: AppSettings;

  // State Setters & Handlers
  setActiveWorkspace: (workspace: UserWorkspace | null) => void;
  setSelectedVisualStyle: (style: VisualStyle | null) => void;
  setCurrentProject: (project: Project | null) => void;
  setActiveView: (view: ActiveView) => void;
  setIsGiftModeActive: (active: boolean) => void;
  setPersonalizationData: (data: PersonalizationData) => void;
  setIsLoading: (loading: boolean) => void;
  setErrorMessage: (message: string | null) => void;
  setInfoMessage: (message: string | null) => void;
  handleUndoDelete: () => Promise<void>;
  
  // Handlers from main app
  handleDeleteProject: (projectId: string) => Promise<void>;
  handleUpdateProject: (updatedProjectData: Partial<Project>) => Promise<void>;
  handleCreateProject: (productType: string, initialConfig: Record<string, any>) => Promise<void>;
  handleSaveGlobalSettings: (newSettings: AppSettings) => void;
  // ... other handlers will be added here
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const { userProfile, isLoading: isLoadingProfile } = useUserProfile();
  const { 
      workspaces: userWorkspaces, 
      activeWorkspace, 
      setActiveWorkspace,
      isLoading: isLoadingWorkspaces 
  } = useWorkspaces(userProfile);
  const { projects, isLoading: isLoadingProjects, deleteProject } = useProjects(activeWorkspace);
  const { 
      categories, tags, visualStyles, selectedVisualStyle, 
      setSelectedVisualStyle, isLoading: isLoadingTaxonomies 
  } = useTaxonomies(activeWorkspace);
  const [appSettings, setAppSettings] = useGlobalAppSettings();

  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [isGiftModeActive, setIsGiftModeActive] = useState(false);
  const [personalizationData, setPersonalizationData] = useState<PersonalizationData>({ recipient_name: "", recipient_age: "", event: "Birthday", gift_message: "", gifter_name: "", photo_main_url: undefined, photo_list_urls: [], });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [recentlyDeletedProject, setRecentlyDeletedProject] = useState<{id: string; undoTimeout: NodeJS.Timeout} | null>(null);
  const [upgradeReason, setUpgradeReason] = useState<'ai_limit' | 'project_limit' | 'premium_module' | null>(null);

  const handleCreateProject = useCallback(async (productType: string, initialConfig: Record<string, any>) => {
    if (!currentUser || !activeWorkspace) { setErrorMessage("User or active workspace not found."); return; }
    if (userProfile?.plan === 'free' && projects.length >= MAX_FREE_PROJECTS) {
      setUpgradeReason('project_limit');
      setErrorMessage(`Free plan limit reached (${MAX_FREE_PROJECTS} projects). Please upgrade to Premium.`);
      setActiveView('upgradeToPremium');
      return;
    }
    const tempTitle = `${productType} - New Project`;
    setIsLoading(true); setErrorMessage(null);
    
    const projectsCollRef = collection(db, "workspaces", activeWorkspace.id, "projects");
    const duplicateTitleQuery = query(projectsCollRef, where("title", "==", tempTitle));
    const duplicateSnapshot = await getDocs(duplicateTitleQuery);

    if (!duplicateSnapshot.empty) {
      setErrorMessage(`A project with the title "${tempTitle}" already exists. Please create a new project and rename it if needed.`);
      setIsLoading(false);
      return;
    }
    
    const newProject: Omit<Project, 'id'> = {
      title: tempTitle,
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
      const projectRef = await addDoc(projectsCollRef, newProject);
      const createdProject = { id: projectRef.id, ...newProject } as Project; 
      setCurrentProject(createdProject);
      setActiveView('editProject');
      setInfoMessage("Project created successfully!");
    } catch (error) {
      console.error("Error creating project:", error);
      setErrorMessage("Failed to create project.");
    }
    setIsLoading(false);
  }, [currentUser, activeWorkspace, userProfile, projects, selectedVisualStyle]);
  
  const handleUpdateProject = useCallback(async (updatedProjectData: Partial<Project>) => {
    if (!currentProject || !activeWorkspace) { setErrorMessage("No project selected or workspace missing."); return; }
    setIsLoading(true);
    try {
      const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", currentProject.id);
      await updateDoc(projectRef, { ...updatedProjectData, updatedDate: serverTimestamp() });
      setCurrentProject(prev => prev ? { ...prev, ...updatedProjectData, updatedDate: new Date() } : null); 
      setInfoMessage("Project updated successfully.");
    } catch (error) {
      console.error("Error updating project:", error);
      setErrorMessage("Failed to update project.");
    }
    setIsLoading(false);
  }, [currentProject, activeWorkspace]);

  const handleDeleteProject = useCallback(async (projectId: string) => {
    try {
      if (recentlyDeletedProject) clearTimeout(recentlyDeletedProject.undoTimeout);
      await deleteProject(projectId);
      setInfoMessage("Project moved to trash.");
      const undoTimeout = setTimeout(() => setRecentlyDeletedProject(null), 7000);
      setRecentlyDeletedProject({ id: projectId, undoTimeout });
    } catch (error) {
      console.error("Error deleting project:", error);
      setErrorMessage("Failed to delete project.");
    }
  }, [deleteProject, recentlyDeletedProject]);

  const handleUndoDelete = async () => {
    if (!recentlyDeletedProject) return;
    clearTimeout(recentlyDeletedProject.undoTimeout);
    // This would call a `restoreProject(projectId)` function in the `useProjects` hook
    setErrorMessage("Undo functionality is not fully implemented yet."); 
    setRecentlyDeletedProject(null);
  };
  
  const handleSaveGlobalSettings = (newSettings: AppSettings) => {
    setAppSettings(newSettings);
    setInfoMessage("Global settings saved.");
  };

  const value = useMemo(() => ({
    userProfile, isLoadingProfile, activeWorkspace, userWorkspaces, isLoadingWorkspaces,
    projects, isLoadingProjects, categories, tags, visualStyles, selectedVisualStyle,
    isLoadingTaxonomies, currentProject, activeView, isGiftModeActive, personalizationData, isLoading, 
    errorMessage, infoMessage, recentlyDeletedProject, appSettings,
    setActiveWorkspace, setSelectedVisualStyle, setCurrentProject, setActiveView,
    setIsGiftModeActive, setPersonalizationData, setIsLoading, setErrorMessage, setInfoMessage,
    handleCreateProject, handleUpdateProject, handleDeleteProject, handleUndoDelete, handleSaveGlobalSettings
  }), [
      userProfile, isLoadingProfile, activeWorkspace, userWorkspaces, isLoadingWorkspaces,
      projects, isLoadingProjects, categories, tags, visualStyles, selectedVisualStyle,
      isLoadingTaxonomies, currentProject, activeView, isGiftModeActive, personalizationData,
      isLoading, errorMessage, infoMessage, recentlyDeletedProject, appSettings,
      handleCreateProject, handleUpdateProject, handleDeleteProject, handleUndoDelete, handleSaveGlobalSettings
  ]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useAppContext = (): AppContextType => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};