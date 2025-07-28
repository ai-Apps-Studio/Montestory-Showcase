/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';
import { Project } from '@/types';

/**
 * Custom hook to manage fetching and archiving projects for the active workspace.
 * @returns An object containing projects, loading state, error state, and an archive function.
 */
export function useProjects() {
  const { activeWorkspace } = useAppState();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!activeWorkspace) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setError(null);

    const projectsRef = collection(db, "workspaces", activeWorkspace.id, "projects");
    const q = query(projectsRef, where("status", "!=", "archived"), orderBy("status"), orderBy("updatedDate", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedProjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(fetchedProjects);
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching projects in useProjects hook:", err);
      setError("Failed to load projects.");
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [activeWorkspace]);

  const archiveProject = useCallback(async (projectId: string) => {
    if (!activeWorkspace) {
        throw new Error("No active workspace to archive project from.");
    }
    const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", projectId);
    await updateDoc(projectRef, { status: 'archived' });
  }, [activeWorkspace]);

  return { projects, isLoading, error, archiveProject };
}
