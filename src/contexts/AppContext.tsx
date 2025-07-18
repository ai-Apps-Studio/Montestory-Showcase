/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
import { doc, addDoc, updateDoc, collection, serverTimestamp, getDocs, query, where, Timestamp, increment, getDoc, deleteField } from 'firebase/firestore';
import { GoogleGenAI } from "@google/genai";
import { jsPDF } from 'jspdf';
import { db } from '../firebase';
import { Project, Category, Tag, VisualStyle, UserWorkspace, WorkshopComponent, UserWorkspaceMembership, ActiveView, AppSettings } from '../types';
import { useUserProfile } from '../hooks/useUserProfile';
import { useWorkspaces } from '../hooks/useWorkspaces';
import { useProjects } from '../hooks/useProjects';
import { useTaxonomies } from '../hooks/useTaxonomies';
import { useGlobalAppSettings, initialWorkshopCategoriesGlobal, initialVisualStylesGlobal } from '../hooks/useGlobalAppSettings';
import { AVAILABLE_COMPONENT_TYPES } from '../src/constants';
import { useAuth } from './AuthContext';
import { useSubscriptionStatus } from '../hooks/useSubscriptionStatus';
import { UpgradeReason } from '../types';

interface AppContextType {
  // States
  projects: Project[];
  isLoadingProjects: boolean;
  userWorkspaces: UserWorkspace[];
  activeWorkspace: UserWorkspace | null;
  isLoadingWorkspaces: boolean;
  categories: Category[];
  tags: Tag[];
  visualStyles: VisualStyle[];
  selectedVisualStyle: VisualStyle;
  isLoadingTaxonomies: boolean;
  appSettings: AppSettings;
  currentProject: Project | null;
  currentTemplate: Template | null;
  activeView: ActiveView;
  isGiftModeActive: boolean;
  isLoading: boolean;
  errorMessage: string | null;
  infoMessage: string | null;
  recentlyDeletedProject: {id: string; undoTimeout: NodeJS.Timeout} | null;
  
  // Setters and Handlers
  setActiveWorkspace: (workspace: UserWorkspace | null) => void;
  setSelectedVisualStyle: (style: VisualStyle) => void;
  handleSaveGlobalSettings: (settings: AppSettings) => void;
  setCurrentProject: (project: Project | null) => void;
  setCurrentTemplate: (template: Template | null) => void;
  setActiveView: (view: ActiveView) => void;
  setIsGiftModeActive: (active: boolean) => void;
  setIsLoading: (loading: boolean) => void;
  setErrorMessage: (message: string | null) => void;
  setInfoMessage: (message: string | null) => void;
  handleDeleteProject: (projectId: string) => Promise<void>;
  handleUndoDelete: () => Promise<void>;
  createProject: (projectData: Omit<Project, 'id' | 'createdDate' | 'updatedDate' | 'status' | 'ownerId'>) => Promise<void>;
  createProjectFromTemplate: (template: Template) => Promise<void>;
  publishProjectAsTemplate: (project: Project, templateData: { description: string; price: number; }) => Promise<string>;
  updateProject: (projectId: string, data: Partial<Project>) => Promise<void>;
  generatePdf: (content: string) => Promise<void>;
  generateAndStoreImage: (prompt: string) => Promise<string>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};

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
  const [currentTemplate, setCurrentTemplate] = useState<Template | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
  const [isGiftModeActive, setIsGiftModeActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [recentlyDeletedProject, setRecentlyDeletedProject] = useState<{id: string; undoTimeout: NodeJS.Timeout} | null>(null);
  const aiRef = useRef<GoogleGenAI | null>(null);

  const initializeAiClient = useCallback(() => {
    if (appSettings.apiKey && !aiRef.current) {
      aiRef.current = new GoogleGenAI(appSettings.apiKey);
    }
  }, [appSettings.apiKey]);

  useEffect(() => {
    initializeAiClient();
  }, [initializeAiClient]);

  const handleSaveGlobalSettings = (settings: AppSettings) => {
    setAppSettings(settings);
    setInfoMessage("Global settings saved.");
  };

  const handleDeleteProject = async (projectId: string) => {
    if (!activeWorkspace) return;
    if (recentlyDeletedProject) clearTimeout(recentlyDeletedProject.undoTimeout);
    try {
      await deleteProject(projectId);
      setInfoMessage("Project moved to trash.");
      const timeoutId = setTimeout(() => setRecentlyDeletedProject(null), 7000);
      setRecentlyDeletedProject({ id: projectId, undoTimeout: timeoutId });
    } catch (error) {
      setErrorMessage("Failed to delete project.");
    }
  };

  const handleUndoDelete = async () => {
    if (!recentlyDeletedProject || !activeWorkspace) return;
    clearTimeout(recentlyDeletedProject.undoTimeout);
    const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", recentlyDeletedProject.id);
    try {
      await updateDoc(projectRef, { status: 'draft' });
      setInfoMessage("Project restored.");
    } catch (error) {
      setErrorMessage("Failed to restore project.");
    }
    setRecentlyDeletedProject(null);
  };

  const updateProject = async (projectId: string, data: Partial<Project>) => {
    if (!activeWorkspace) {
      const err = "Cannot update project: No active workspace.";
      setErrorMessage(err);
      throw new Error(err);
    }
    const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", projectId);
    try {
      await updateDoc(projectRef, { ...data, updatedDate: serverTimestamp() });
    } catch (error) {
      console.error("Error updating project:", error);
      setErrorMessage("Failed to update project.");
      throw error;
    }
  };

  const createProject = async (projectData: Omit<Project, 'id' | 'createdDate' | 'updatedDate' | 'status' | 'ownerId'>) => {
    if (!currentUser || !activeWorkspace) {
      setErrorMessage("You must be logged in and have an active workspace to create a project.");
      return;
    }
    setIsLoading(true);
    try {
      const newProjectData = {
        ...projectData,
        ownerId: currentUser.uid,
        createdDate: serverTimestamp(),
        updatedDate: serverTimestamp(),
        status: 'draft',
      };
      const projectRef = await addDoc(collection(db, "workspaces", activeWorkspace.id, "projects"), newProjectData);
      const newProjectDoc = await getDoc(projectRef);
      const newProject = { id: newProjectDoc.id, ...newProjectDoc.data() } as Project;
      setCurrentProject(newProject);
      setActiveView('workshop-editor');
      setInfoMessage("Project created successfully!");
    } catch (error) {
      console.error("Error creating project:", error);
      setErrorMessage("Failed to create project.");
    } finally {
      setIsLoading(false);
    }
  };

  const publishProjectAsTemplate = async (project: Project, templateData: { description: string; price: number; }) => {
    if (!currentUser || !userProfile) {
      throw new Error("You must be logged in to publish a template.");
    }
    const { id, ownerId, ...projectContent } = project;
    const newTemplate = {
      ...projectContent,
      ...templateData,
      creatorId: currentUser.uid,
      creatorName: userProfile.displayName || currentUser.email || 'Anonymous Creator',
      originalProjectId: project.id,
      status: 'pending_review',
      createdAt: serverTimestamp(),
      numberOfUses: 0,
      averageRating: 0,
    };
    const templateRef = await addDoc(collection(db, "templates"), newTemplate);
    setInfoMessage("Template submitted for review successfully!");
    return templateRef.id;
  };

  const createProjectFromTemplate = async (template: Template) => {
    if (!currentUser || !activeWorkspace) {
      setErrorMessage("You must be logged in and have an active workspace to use a template.");
      return;
    }

    // 1. Prepare project data from the template, excluding template-specific fields
    const {
      id,
      creatorId,
      creatorName,
      originalProjectId,
      status,
      createdAt,
      numberOfUses,
      averageRating,
      price,
      ...projectData
    } = template;

    projectData.title = `${projectData.title} (from Template)`;

    // 2. Call the existing createProject function which handles navigation and feedback
    await createProject(projectData);

    // 3. Increment the usage counter on the template in the background
    const templateRef = doc(db, "templates", template.id);
    await updateDoc(templateRef, {
      numberOfUses: increment(1)
    }).catch(err => console.error("Failed to increment template usage count:", err)); // Non-critical error
  };

  const generatePdf = async (content: string) => {
    setInfoMessage("PDF generation is a placeholder.");
    const doc = new jsPDF();
    doc.text(content, 10, 10);
    doc.save("workshop.pdf");
  };

  const generateAndStoreImage = async (prompt: string) => {
    setInfoMessage("Image generation is a placeholder.");
    return "https://via.placeholder.com/300";
  };

  const value = {
    projects,
    isLoadingProjects,
    userWorkspaces,
    activeWorkspace,
    isLoadingWorkspaces,
    categories,
    tags,
    visualStyles,
    selectedVisualStyle,
    isLoadingTaxonomies,
    appSettings,
    currentProject,
    currentTemplate,
    activeView,
    isGiftModeActive,
    isLoading,
    errorMessage,
    infoMessage,
    recentlyDeletedProject,
    setActiveWorkspace,
    setSelectedVisualStyle,
    handleSaveGlobalSettings,
    setCurrentProject,
    setCurrentTemplate,
    setActiveView,
    setIsGiftModeActive,
    setIsLoading,
    setErrorMessage,
    setInfoMessage,
    handleDeleteProject,
    handleUndoDelete,
    createProject,
    createProjectFromTemplate,
    publishProjectAsTemplate,
    updateProject,
    generatePdf,
    generateAndStoreImage,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};