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
import { collection, onSnapshot, query, where, orderBy, Timestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from './AuthContext';
import { Workspace, Project } from '@/types';
import toast from 'react-hot-toast';

interface AppState {
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  isLoadingWorkspaces: boolean;
  isAdmin: boolean;
  projects: Project[];
  isLoadingProjects: boolean;
}

type AppAction =
  | { type: 'SET_WORKSPACES'; payload: Workspace[] }
  | { type: 'SET_ACTIVE_WORKSPACE'; payload: Workspace | null }
  | { type: 'SET_IS_LOADING_WORKSPACES'; payload: boolean }
  | { type: 'SET_IS_ADMIN'; payload: boolean }
  | { type: 'SET_PROJECTS'; payload: Project[] }
  | { type: 'SET_IS_LOADING_PROJECTS'; payload: boolean }
  | { type: 'RESET_STATE' };

const initialState: AppState = {
  workspaces: [],
  activeWorkspace: null,
  isLoadingWorkspaces: true,
  isAdmin: false,
  projects: [],
  isLoadingProjects: true,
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
    case 'SET_PROJECTS':
      return { ...state, projects: action.payload };
    case 'SET_IS_LOADING_PROJECTS':
      return { ...state, isLoadingProjects: action.payload };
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
    if (!currentUser) {
      dispatch({ type: 'RESET_STATE' });
      return;
    }

    // This will hold the listener cleanup function
    let unsubscribe = () => {};

    const setupWorkspaceListener = async () => {
      try {
        // Await the token result to ensure we have the latest claims
        const idTokenResult = await currentUser.getIdTokenResult();
        const userIsAdmin = !!idTokenResult.claims.admin;
        dispatch({ type: 'SET_IS_ADMIN', payload: userIsAdmin });
        dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: true });

        // Build the query based on the user's role.
        const workspacesRef = collection(db, 'workspaces');
        const q = userIsAdmin
          ? query(workspacesRef, orderBy('name')) // Admins see all workspaces
          : query( // Regular users see only their workspaces
              workspacesRef,
              where('memberIds', 'array-contains', currentUser.uid),
              orderBy('name')
            );

        // Assign the listener to the unsubscribe variable in the outer scope
        unsubscribe = onSnapshot(
          q,
          (querySnapshot) => {
            const fetchedWorkspaces: Workspace[] = [];
            querySnapshot.forEach((doc) => {
              fetchedWorkspaces.push({ id: doc.id, ...doc.data() } as Workspace);
            });
            dispatch({ type: 'SET_WORKSPACES', payload: fetchedWorkspaces });

            const lastActiveId = localStorage.getItem('activeWorkspaceId');
            const lastActiveWorkspace = fetchedWorkspaces.find(ws => ws.id === lastActiveId);
            const newActiveWorkspace = lastActiveWorkspace || fetchedWorkspaces[0] || null;
            dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: newActiveWorkspace });
            dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: false });
          },
          (error) => {
            console.error('Error fetching workspaces: ', error);
            dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: false });
          }
        );
      } catch (error) {
        console.error("Error setting up workspace listener:", error);
        dispatch({ type: 'SET_IS_LOADING_WORKSPACES', payload: false });
      }
    };

    setupWorkspaceListener();

    // The effect cleanup function, which will be called on unmount
    return () => unsubscribe();
  }, [currentUser]);

  // Effect to fetch projects for the active workspace
  useEffect(() => {
    if (!state.activeWorkspace) {
      dispatch({ type: 'SET_PROJECTS', payload: [] });
      dispatch({ type: 'SET_IS_LOADING_PROJECTS', payload: false });
      return;
    }

    dispatch({ type: 'SET_IS_LOADING_PROJECTS', payload: true });
    const projectsRef = collection(db, 'workspaces', state.activeWorkspace.id, 'projects');
    const q = query(projectsRef, orderBy('createdDate', 'desc'));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const fetchedProjects: Project[] = [];
        snapshot.forEach((doc) => {
          // Ensure createdDate is a valid Timestamp, defaulting if necessary
          const data = doc.data();
          if (!data.createdDate) {
            data.createdDate = Timestamp.now();
          }
          fetchedProjects.push({ id: doc.id, ...data } as Project);
        });
        dispatch({ type: 'SET_PROJECTS', payload: fetchedProjects });
        dispatch({ type: 'SET_IS_LOADING_PROJECTS', payload: false });
      }, (error) => {
        console.error("Error fetching projects: ", error);
        toast.error("Failed to load projects for the workspace.");
        dispatch({ type: 'SET_IS_LOADING_PROJECTS', payload: false });
      });

    return () => unsubscribe();
  }, [state.activeWorkspace]);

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
