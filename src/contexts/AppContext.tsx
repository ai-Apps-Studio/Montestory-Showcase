/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  ReactNode,
  Dispatch,
} from 'react';
import { useAuth } from './AuthContext';
import { Workspace, Project } from '@/types';
import { useWorkspaces } from '@/core/hooks/useWorkspaces';
import { useProjects } from '@/core/hooks/useProjects';

export interface AppState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoadingWorkspaces: boolean;
  isAdmin: boolean;
  projects: Project[];
  isLoadingProjects: boolean;
  // New properties for server-side pagination
  hasMore: boolean;
  error: string | null;
  archiveProject: (projectId: string) => Promise<void>;
  loadMore: () => Promise<void>;
  isLoadingMore: boolean;
  sortBy: string;
  isCreateWorkspaceModalOpen: boolean;
}

// The reducer now manages the active workspace and project sorting
export type AppAction =
  | { type: 'SET_ACTIVE_WORKSPACE'; payload: Workspace | null }
  | { type: 'RESET_STATE' }
  | { type: 'SET_SORT_BY'; payload: string }
  | { type: 'SET_CREATE_WORKSPACE_MODAL_OPEN'; payload: boolean };

export interface ReducerState {
  activeWorkspace: Workspace | null;
  sortBy: string;
  isCreateWorkspaceModalOpen: boolean;
}

const initialReducerState: ReducerState = {
  activeWorkspace: null,
  sortBy: 'modifiedDate', // Default sort order
  isCreateWorkspaceModalOpen: false,
};

function appReducer(state: ReducerState, action: AppAction): ReducerState {
  switch (action.type) {
    case 'SET_ACTIVE_WORKSPACE':
      if (action.payload) {
        localStorage.setItem('activeWorkspaceId', action.payload.id);
      } else {
        localStorage.removeItem('activeWorkspaceId');
      }
      return { ...state, activeWorkspace: action.payload };
    case 'SET_SORT_BY':
      return { ...state, sortBy: action.payload };
    case 'SET_CREATE_WORKSPACE_MODAL_OPEN':
      return { ...state, isCreateWorkspaceModalOpen: action.payload };
    case 'RESET_STATE':
      localStorage.removeItem('activeWorkspaceId');
      return initialReducerState;
    default:
      return state;
  }
}

export const AppStateContext = createContext<AppState | undefined>(undefined);
export const AppDispatchContext = createContext<Dispatch<AppAction> | undefined>(
  undefined,
);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { currentUser, isAdmin } = useAuth(); // Get the real isAdmin status from the source of truth
  const [state, dispatch] = useReducer(appReducer, initialReducerState);

  const { workspaces, isLoadingWorkspaces } = useWorkspaces(currentUser);
  const { projects, isLoadingProjects, hasMore, loadMore, isLoadingMore, error, archiveProject } = useProjects(state.activeWorkspace, state.sortBy);

  useEffect(() => {
    if (!currentUser) {
      dispatch({ type: 'RESET_STATE' });
      return;
    }
    if (isLoadingWorkspaces) {
      return;
    }

    const lastActiveId = localStorage.getItem('activeWorkspaceId');
    const lastActiveWorkspace = workspaces.find(ws => ws.id === lastActiveId);
    const newActiveWorkspace = lastActiveWorkspace || workspaces[0] || null;

    if (newActiveWorkspace?.id !== state.activeWorkspace?.id) {
      dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: newActiveWorkspace });
    }
  }, [currentUser, workspaces, isLoadingWorkspaces, state.activeWorkspace]);

  const fullState: AppState = {
    ...state,
    workspaces,
    isLoadingWorkspaces,
    isAdmin,
    projects,
    isLoadingProjects,
    // Add new properties to the context value
    error,
    archiveProject,
    hasMore,
    loadMore,
    isLoadingMore,
  };

  return (
    <AppStateContext.Provider value={fullState}>
      <AppDispatchContext.Provider value={dispatch}>
        {children}
      </AppDispatchContext.Provider>
    </AppStateContext.Provider>
  );
};
