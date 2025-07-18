/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { UserProfile, UserWorkspace } from '../types';

/**
 * Custom hook to manage fetching and setting user workspaces.
 * It listens to real-time updates from Firestore.
 * @param userProfile The profile of the currently authenticated user.
 * @returns An object containing workspaces, the active workspace, setters, and loading state.
 */
export function useWorkspaces(userProfile: UserProfile | null) {
  const [workspaces, setWorkspaces] = useState<UserWorkspace[]>([]);
  const [activeWorkspace, setActiveWorkspace] = useState<UserWorkspace | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // If there is no user, clear workspaces and stop loading.
    if (!userProfile?.uid) {
      setWorkspaces([]);
      setActiveWorkspace(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const workspacesRef = collection(db, 'workspaces');
    const q = query(
      workspacesRef,
      where('member_uids', 'array-contains', userProfile.uid),
      orderBy('created_at', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedWorkspaces = snapshot.docs.map(doc => doc.data() as UserWorkspace);
      setWorkspaces(fetchedWorkspaces);

      // Set the first workspace as active if no active one is set or if the current one was deleted.
      setActiveWorkspace(currentActive => {
        const currentActiveExists = fetchedWorkspaces.some(ws => ws.id === currentActive?.id);
        if (currentActive && currentActiveExists) {
          return currentActive;
        }
        return fetchedWorkspaces[0] || null;
      });
      
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching workspaces:", error);
      setIsLoading(false);
    });

    // Clean up the listener when the component unmounts or the user changes.
    return () => unsubscribe();
  }, [userProfile?.uid]); // Only re-run the effect if the user ID changes.

  return {
    workspaces,
    activeWorkspace,
    setUserWorkspaces: setWorkspaces,
    setActiveWorkspace,
    isLoading,
  };
}