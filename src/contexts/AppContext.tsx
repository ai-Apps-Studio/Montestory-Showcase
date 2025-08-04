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

interface AppState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoadingWorkspaces: boolean;
  isAdmin: boolean;
  projects: Project[];
  isLoadingProjects: boolean;
  // New properties for server-side pagination
  hasMore: boolean;
  loadMore: () => Promise<void>;
  isLoadingMore: boolean;
  sortBy: string;
}

// The reducer now manages the active workspace and project sorting
type AppAction =
  | { type: 'SET_ACTIVE_WORKSPACE'; payload: Workspace | null }
  | { type: 'RESET_STATE' }
  | { type: 'SET_SORT_BY'; payload: string };

interface ReducerState {
  activeWorkspace: Workspace | null;
  sortBy: string;
}

const initialReducerState: ReducerState = {
  activeWorkspace: null,
  sortBy: 'modifiedDate', // Default sort order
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
    case 'RESET_STATE':
      localStorage.removeItem('activeWorkspaceId');
      return initialReducerState;
    default:
      return state;
  }
}

const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<Dispatch<AppAction> | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { currentUser } = useAuth();
  const [state, dispatch] = useReducer(appReducer, initialReducerState);

  // Fetch workspaces and admin status using the new custom hook
  const { workspaces, isLoadingWorkspaces, isAdmin } = useWorkspaces(currentUser);

  // Fetch projects using the custom hook, driven by the active workspace from the state
  const { projects, isLoadingProjects, hasMore, loadMore, isLoadingMore } = useProjects(state.activeWorkspace, state.sortBy);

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

export const useAppState = (): AppState => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};

export const useAppDispatch = (): Dispatch<AppAction> => {
  const context = useContext(AppDispatchContext);
  if (context === undefined) {
    throw new Error('useAppDispatch must be used within an AppProvider');
  }
  return context;
};
