/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { db } from '../../firebase';
import type { Project } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import { useAppDispatch } from '../../contexts/AppContext';
import { ProjectList } from '../common/ProjectList';

/**
 * This is a "container" component for the ProjectList view.
 * It handles all the business logic, state management, and API calls
 * related to fetching and managing a user's projects.
 */
export const ProjectListContainer: React.FC = () => {
  const { currentUser } = useAuth();
  const { setErrorMessage, setInfoMessage, setActiveView } = useAppDispatch();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Explicitly define the region for the functions to ensure auth context is passed.
  const functionsInRegion = useMemo(() => getFunctions(undefined, 'us-central1'), []);
  // Memoize the callable function. Firebase normalizes names to all lowercase.
  const deleteProjectFn = useMemo(() => httpsCallable<{ projectId: string }, { success: boolean }>(functionsInRegion, 'deleteproject'), [functionsInRegion]);

  useEffect(() => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', currentUser.uid),
      orderBy('order', 'asc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const userProjects = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      } as Project));
      setProjects(userProjects);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching projects: ", error);
      setErrorMessage("Failed to load your projects. Please try again later.");
      setIsLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, [currentUser, setErrorMessage]);

  const handleDeleteProject = useCallback(async (projectId: string) => {
    if (!window.confirm("Are you sure you want to permanently delete this project? This action cannot be undone.")) {
      return;
    }
    try {
      await deleteProjectFn({ projectId });
      setInfoMessage("Project deleted successfully.");
      // The onSnapshot listener will automatically handle the UI update.
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to delete project.");
    }
  }, [deleteProjectFn, setInfoMessage, setErrorMessage]);

  const handleOpenProject = useCallback((projectId: string) => {
    setInfoMessage(`Opening project ${projectId}... (Feature not yet implemented)`);
  }, [setInfoMessage]);

  const handleCreateNewProject = useCallback(() => {
    setActiveView('create-project');
  }, [setActiveView]);

  return (
    <ProjectList
      projects={projects}
      isLoading={isLoading}
      onDeleteProject={handleDeleteProject}
      onOpenProject={handleOpenProject}
      onCreateNewProject={handleCreateNewProject}
    />
  );
};