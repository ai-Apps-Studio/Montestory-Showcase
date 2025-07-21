/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useState, useContext, useMemo, ReactNode } from 'react';
import { Project, Template, ActiveView } from '../types';

// The shape of our application state
interface AppState {
  currentProject: Project | null;
  activeProjectId: string | null;
  currentTemplate: Template | null;
  activeView: ActiveView;
  infoMessage: string | null;
  errorMessage: string | null;
  canvasContent: string | null;
  isLoading: boolean;
}

// The shape of our state update functions
interface AppDispatch {
  setCurrentProject: (project: Project | null) => void;
  setActiveProjectId: (id: string | null) => void;
  setCurrentTemplate: (template: Template | null) => void;
  setActiveView: (view: ActiveView) => void;
  setInfoMessage: (message: string | null) => void;
  setErrorMessage: (message: string | null) => void;
  setIsLoading: (loading: boolean) => void;
  setCanvasContent: (content: string | null) => void;
}

// Create two separate contexts
const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<AppDispatch | undefined>(undefined);

// The main provider component that holds the state logic
export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [currentProject, setCurrentProject] = useState<Project | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [currentTemplate, setCurrentTemplate] = useState<Template | null>(null);
  const [activeView, setActiveView] = useState<ActiveView>('login');
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [canvasContent, setCanvasContent] = useState<string | null>(null);

  // Memoize the state object to prevent re-renders if state values are the same
  const state: AppState = useMemo(() => ({
    currentProject,
    activeProjectId,
    currentTemplate,
    activeView,
    infoMessage,
    errorMessage,
    canvasContent,
    isLoading,
  }), [currentProject, activeProjectId, currentTemplate, activeView, infoMessage, errorMessage, canvasContent, isLoading]);

  // Memoize the dispatch object. It's stable and will never change.
  const dispatch: AppDispatch = useMemo(() => ({
    setCurrentProject,
    setActiveProjectId,
    setCurrentTemplate,
    setActiveView,
    setInfoMessage,
    setErrorMessage,
    setIsLoading,
    setCanvasContent,
  }), []);

  return (
    <AppStateContext.Provider value={state}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
};

// Custom hook to consume only the state
export const useAppState = () => {
  const context = useContext(AppStateContext);
  if (context === undefined) throw new Error('useAppState must be used within an AppProvider');
  return context;
};

// Custom hook to consume only the dispatch functions
export const useAppDispatch = () => {
  const context = useContext(AppDispatchContext);
  if (context === undefined) throw new Error('useAppDispatch must be used within an AppProvider');
  return context;
};

// Custom hook to consume both state and dispatch for convenience.
export const useAppContext = () => {
  const state = useAppState();
  const dispatch = useAppDispatch();
  return { ...state, ...dispatch };
};