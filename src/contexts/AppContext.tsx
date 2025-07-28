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
import { collection, onSnapshot, query, where, orderBy } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from './AuthContext';
import { Workspace } from '@/types';

interface AppState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoadingWorkspaces: boolean;
  isAdmin: boolean;
}

type AppAction =
  | { type: 'SET_WORKSPACES'; payload: Workspace[] }
  | { type: 'SET_ACTIVE_WORKSPACE'; payload: Workspace | null }
  | { type: 'SET_IS_LOADING_WORKSPACES'; payload: boolean }
  | { type: 'SET_IS_ADMIN'; payload: boolean }
  | { type: 'RESET_STATE' };

const initialState: AppState = {
  workspaces: [],
  activeWorkspace: null,
  isLoadingWorkspaces: true,
  isAdmin: false,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_WORKSPACES':
      return { ...state, workspaces: action.payload };
    case 'SET_ACTIVE_WORKSPACE':
      // Persist the active workspace ID to localStorage
      if (action.payload) {
        localStorage.setItem('activeWorkspaceId', action.payload.id);
      } else {
        localStorage.removeItem('activeWorkspaceId');
      }
      return { ...state, activeWorkspace: action.payload };
    case 'SET_IS_LOADING_WORKSPACES':
      return { ...state, isLoadingWorkspaces: action.payload };
    case 'SET_IS_ADMIN':
      return { ...state, isAdmin: action.payload };
    case 'RESET_STATE':
      localStorage.removeItem('activeWorkspaceId');
      return { ...initialState, isLoadingWorkspaces: false };
    default:
      return state;
  }
}

const AppStateContext = createContext<AppState | undefined>(undefined);
const AppDispatchContext = createContext<Dispatch<AppAction> | undefined>(
  undefined
);

export const AppProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const { currentUser } = useAuth();
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    if (currentUser) {
      // First, check for admin claims to determine the user's role.
      currentUser.getIdTokenResult().then((idTokenResult) => {
        const userIsAdmin = !!idTokenResult.claims.admin;
        dispatch({ type: 'SET_IS_ADMIN', payload: userIsAdmin });
        dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: true });

        // Build the query based on the user's role.
        const workspacesRef = collection(db, 'workspaces');
        let q;

        if (userIsAdmin) {
          // Admins can see all workspaces.
          q = query(workspacesRef, orderBy('name'));
        } else {
          // Regular users only see workspaces they are members of.
          q = query(
            workspacesRef,
            where('memberIds', 'array-contains', currentUser.uid),
            orderBy('name')
          );
        }

        const unsubscribe = onSnapshot(
          q,
          (querySnapshot) => {
            const fetchedWorkspaces: Workspace[] = [];
            querySnapshot.forEach((doc) => {
              fetchedWorkspaces.push({ id: doc.id, ...doc.data() } as Workspace);
            });

            dispatch({ type: 'SET_WORKSPACES', payload: fetchedWorkspaces });

            const lastActiveId = localStorage.getItem('activeWorkspaceId');
            const lastActiveWorkspace = fetchedWorkspaces.find(ws => ws.id === lastActiveId);

            if (lastActiveWorkspace) {
              dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: lastActiveWorkspace });
            } else if (fetchedWorkspaces.length > 0) {
              dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: fetchedWorkspaces[0] });
            } else {
              dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: null });
            }
            
            dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: false });
          },
          (error) => {
            console.error('Error fetching workspaces: ', error);
            dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: false });
          }
        );
        return () => unsubscribe();
      });
    } else {
      dispatch({ type: 'RESET_STATE' });
    }
  }, [currentUser]);

  return (
    <AppStateContext.Provider value={state}>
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
