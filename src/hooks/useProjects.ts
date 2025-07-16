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
  Timestamp,
  doc,
  updateDoc,
} from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import type { Project, UserWorkspace } from '../types';

export const useProjects = (activeWorkspace: UserWorkspace | null) => {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (activeWorkspace && currentUser) {
      setIsLoading(true);
      setError(null);

      const projectsQuery = query(
        collection(db, "workspaces", activeWorkspace.id, "projects"),
        where("userId", "==", currentUser.uid),
        where("status", "!=", "archived") // Exclude soft-deleted projects
      );

      const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
        const fetchedProjects: Project[] = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() } as Project))
          .sort((a, b) => {
            const timeA = a.creationDate?.toMillis() || 0;
            const timeB = b.creationDate?.toMillis() || 0;
            return timeB - timeA;
          });
        
        setProjects(fetchedProjects);
        setIsLoading(false);
      }, (err) => {
        console.error("Error fetching projects:", err);
        setError("Failed to load projects.");
        setIsLoading(false);
      });

      return () => unsubscribe();
    } else {
      setProjects([]);
      setIsLoading(false);
    }
  }, [activeWorkspace, currentUser]);

  const deleteProject = async (projectId: string) => {
    if (!activeWorkspace) {
      throw new Error("Cannot delete project without an active workspace.");
    }
    const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", projectId);
    const archiveDurationMinutes = 5;
    const archivedUntil = Timestamp.fromMillis(Date.now() + archiveDurationMinutes * 60 * 1000);
    await updateDoc(projectRef, { status: 'archived', archivedUntil });
  };

  return { projects, isLoading, error, deleteProject };
};