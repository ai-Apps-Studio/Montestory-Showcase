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
import { useWorkspaces } from '@/hooks/useWorkspaces';
import { useProjects } from '@/hooks/useProjects';

interface AppState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoadingWorkspaces: boolean;
  isAdmin: boolean;
  projects: Project[];
  isLoadingProjects: boolean;
}

// The reducer now only manages the active workspace
type AppAction =
  | { type: 'SET_ACTIVE_WORKSPACE'; payload: Workspace | null }
  | { type: 'RESET_STATE' };

interface ReducerState {
  activeWorkspace: Workspace | null;
}

const initialReducerState: ReducerState = {
  activeWorkspace: null,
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
  const { projects, isLoadingProjects } = useProjects(state.activeWorkspace);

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
