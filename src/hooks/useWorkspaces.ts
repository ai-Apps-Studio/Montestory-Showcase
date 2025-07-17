/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import type { User } from 'firebase/auth';
import type { UserWorkspace, UserWorkspaceMembership } from '../types';
import { useAppContext } from '../contexts/AppContext';

export const useWorkspaces = (currentUser: User | null) => {
  const { activeWorkspace, setActiveWorkspace, setErrorMessage } = useAppContext();
  const [userWorkspaces, setUserWorkspaces] = useState<UserWorkspace[]>([]);
  const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);

  useEffect(() => {
    if (currentUser) {
      setIsLoadingWorkspaces(true);
      const membershipsQuery = query(collection(db, "workspace_members"), where("userId", "==", currentUser.uid));
      const unsubscribe = onSnapshot(membershipsQuery, async (membershipSnapshot) => {
        const workspaceIds = membershipSnapshot.docs.map(doc => (doc.data() as UserWorkspaceMembership).workspaceId);
        
        if (workspaceIds.length > 0) {
          const fetchedWorkspaces: UserWorkspace[] = [];
          for (const wsId of workspaceIds) {
            try {
              const workspaceDocRef = doc(db, "workspaces", wsId);
              const workspaceDocSnap = await getDoc(workspaceDocRef);
              if (workspaceDocSnap.exists()) {
                fetchedWorkspaces.push({ id: workspaceDocSnap.id, ...workspaceDocSnap.data() } as UserWorkspace);
              }
            } catch (error) {
              console.error(`Error fetching workspace ${wsId}:`, error);
            }
          }
          setUserWorkspaces(fetchedWorkspaces);
          if (fetchedWorkspaces.length > 0 && !activeWorkspace) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          } else if (fetchedWorkspaces.length > 0 && activeWorkspace && !fetchedWorkspaces.find(ws => ws.id === activeWorkspace.id)) {
            setActiveWorkspace(fetchedWorkspaces[0]);
          }
        } else {
          setUserWorkspaces([]);
          setActiveWorkspace(null);
        }
        setIsLoadingWorkspaces(false);
      }, (error) => {
          console.error("Error fetching user workspace memberships: ", error);
          setErrorMessage("Could not load your workspace memberships.");
          setIsLoadingWorkspaces(false);
      });

      return () => unsubscribe();
    }
  }, [currentUser, activeWorkspace, setActiveWorkspace, setErrorMessage]);

  return { userWorkspaces, isLoadingWorkspaces, setUserWorkspaces };
};