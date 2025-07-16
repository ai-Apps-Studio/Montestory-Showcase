/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { createContext, useContext, useState, ReactNode, useMemo } from 'react';
import { GoogleGenAI } from '@google/genai';
import { useProjects } from '../hooks/useProjects';
import { useUserProfile } from '../hooks/useUserProfile';
import { useTaxonomies } from '../hooks/useTaxonomies';
import { useWorkspaces } from '../hooks/useWorkspaces';
import type {
  ActiveView,
  Project,
  UserProfile,
  UserWorkspace,
  WorkshopCategory,
  WorkshopTag,
  VisualStyle,
  PersonalizationData
} from '../types';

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
  
  // Handlers from main app
  handleDeleteProject: (projectId: string) => Promise<void>;
  handleUpdateProject: (updatedProjectData: Partial<Project>) => Promise<void>;
  handleCreateProject: (productType: string, initialConfig: Record<string, any>) => void;
  // ... other handlers will be added here
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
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

  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [isGiftModeActive, setIsGiftModeActive] = useState(false);
  const [personalizationData, setPersonalizationData] = useState<PersonalizationData>({ recipient_name: "", recipient_age: "", event: "Birthday", gift_message: "", gifter_name: "", photo_main_url: undefined, photo_list_urls: [], });
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);

  // Placeholder handlers - these will be replaced with the real logic from index.tsx
  const handleDeleteProject = async (projectId: string) => { console.log('Deleting project', projectId); };
  const handleUpdateProject = async (data: Partial<Project>) => { console.log('Updating project', data); };
  const handleCreateProject = (productType: string, config: Record<string, any>) => { console.log('Creating project', productType, config); };


  const value = useMemo(() => ({
    userProfile, isLoadingProfile, activeWorkspace, userWorkspaces, isLoadingWorkspaces,
    projects, isLoadingProjects, categories, tags, visualStyles, selectedVisualStyle,
    isLoadingTaxonomies, currentProject, activeView, isGiftModeActive, personalizationData,
    isLoading, errorMessage, infoMessage,
    setActiveWorkspace, setSelectedVisualStyle, setCurrentProject, setActiveView,
    setIsGiftModeActive, setPersonalizationData, setIsLoading, setErrorMessage, setInfoMessage,
    handleDeleteProject, handleUpdateProject, handleCreateProject
  }), [
      userProfile, isLoadingProfile, activeWorkspace, userWorkspaces, isLoadingWorkspaces,
      projects, isLoadingProjects, categories, tags, visualStyles, selectedVisualStyle,
      isLoadingTaxonomies, currentProject, activeView, isGiftModeActive, personalizationData,
      isLoading, errorMessage, infoMessage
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