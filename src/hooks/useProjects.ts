/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy, where } from 'firebase/firestore';
import { db } from '../firebase';
import type { Project, UserWorkspace } from '../types';

export const useProjects = (activeWorkspace: UserWorkspace | null) => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoadingProjects, setIsLoadingProjects] = useState(true);

  useEffect(() => {
    if (!activeWorkspace) {
      setProjects([]);
      setIsLoadingProjects(false);
      return;
    }

    setIsLoadingProjects(true);
    const projectsRef = collection(db, "workspaces", activeWorkspace.id, "projects");
    
    // This query fetches all projects that are not archived.
    const q = query(projectsRef, where("status", "!=", "archived"), orderBy("status"), orderBy("updatedDate", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedProjects = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
      })) as Project[];
      
      setProjects(fetchedProjects);
      setIsLoadingProjects(false);
    }, (error) => {
      console.error("Error fetching projects:", error);
      setIsLoadingProjects(false);
    });

    return () => unsubscribe();
  }, [activeWorkspace]);

  return { projects, isLoadingProjects, setProjects };
};