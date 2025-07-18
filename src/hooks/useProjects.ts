/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  where,
  onSnapshot,
  orderBy,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Project, UserWorkspace } from '../types';

/**
 * Custom hook to manage fetching and deleting projects for a given workspace.
 * @param activeWorkspace The currently active user workspace.
 * @returns An object containing projects, loading state, and a delete function.
 */
export function useProjects(activeWorkspace: UserWorkspace | null) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!activeWorkspace) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const projectsRef = collection(db, "workspaces", activeWorkspace.id, "projects");
    const q = query(projectsRef, where("status", "!=", "archived"), orderBy("status"), orderBy("updatedDate", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedProjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Project[];
      setProjects(fetchedProjects);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [activeWorkspace]);

  const deleteProject = async (projectId: string) => {
    if (!activeWorkspace) throw new Error("No active workspace to delete project from.");
    const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", projectId);
    await updateDoc(projectRef, { status: 'archived' });
  };

  return { projects, isLoading, deleteProject };
}