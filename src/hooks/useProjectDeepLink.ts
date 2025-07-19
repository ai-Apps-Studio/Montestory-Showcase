/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { Project } from '../types';
import { useAppDispatch, useAppState } from '../contexts/AppContext';

/**
 * A custom hook to handle deep-linking to a specific project from a URL query parameter.
 * It checks for a `projectId` in the URL, and if found, fetches the project
 * and sets it as the current project in the app context.
 */
export function useProjectDeepLink() {
  const { currentProject } = useAppState();
  const { setCurrentProject, setActiveView, setErrorMessage, setIsLoading } =
    useAppDispatch();
  const { currentUser } = useAuth();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('projectId');

    // Guard clause: Only run if a projectId is in the URL, a user is logged in,
    // and no project is currently active (to avoid re-fetching on navigation).
    if (!projectId || !currentUser || currentProject) {
      return;
    }

    const loadProjectFromLink = async () => {
      setIsLoading(true);
      try {
        const projectRef = doc(db, 'projects', projectId);
        const docSnap = await getDoc(projectRef);

        if (docSnap.exists()) {
          setCurrentProject({ id: docSnap.id, ...docSnap.data() } as Project);
          setActiveView('workshop-editor');
        } else {
          setErrorMessage('Project from link not found.');
        }
      } catch (error) {
        console.error('Error fetching deep-linked project:', error);
        setErrorMessage('Error loading project from link.');
      } finally {
        setIsLoading(false);
      }
    };

    loadProjectFromLink();
  }, [currentUser, currentProject, setActiveView, setCurrentProject, setErrorMessage, setIsLoading]);
}