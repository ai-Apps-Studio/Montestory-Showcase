/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAuth } from './AuthContext';
import { Workspace } from '@/types';

type ActiveView = 'studio' | 'admin' | 'dashboard' | 'login' | 'signup';

interface AppStateContextType {
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  workspaces: Workspace[];
  activeWorkspace: Workspace | null;
  setActiveWorkspace: (workspace: Workspace | null) => void;
  isLoadingWorkspaces: boolean;
}

const AppStateContext = createContext<AppStateContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { currentUser } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('studio');
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<Workspace | null>(null);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);

  useEffect(() => {
    if (currentUser) {
      setIsLoadingWorkspaces(true);
      const q = query(collection(db, 'workspaces'), where('memberIds', 'array-contains', currentUser.uid), orderBy('name'));

      const unsubscribe = onSnapshot(q, (querySnapshot) => {
        const fetchedWorkspaces: Workspace[] = [];
        querySnapshot.forEach((doc) => {
          fetchedWorkspaces.push({ id: doc.id, ...doc.data() } as Workspace);
        });

        setWorkspaces(fetchedWorkspaces);

        // Set the first workspace as active by default, if not already set
        if (fetchedWorkspaces.length > 0) {
          if (!activeWorkspace || !fetchedWorkspaces.some(ws => ws.id === activeWorkspace.id)) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setActiveWorkspace(null);
        }
        setIsLoadingWorkspaces(false);
      }, (error) => {
        console.error("Error fetching workspaces: ", error);
        setIsLoadingWorkspaces(false);
      });

      return () => unsubscribe();
    } else {
      // Reset state when user logs out
      setWorkspaces([]);
      setActiveWorkspace(null);
      setIsLoadingWorkspaces(false);
    }
  }, [currentUser]); // Dependency array updated to re-run only on user change

  const value = {
    activeView,
    setActiveView,
    workspaces,
    activeWorkspace,
    setActiveWorkspace,
    isLoadingWorkspaces,
  };

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>;
};

export const useAppState = (): AppStateContextType => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};
