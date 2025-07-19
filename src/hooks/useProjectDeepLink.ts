/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { useAppContext } from '../contexts/AppContext';
import { db } from '../firebase';
import { Project } from '../types';

/**
 * A custom hook to handle deep-linking to a specific project from a URL query parameter.
 * It checks for a `projectId` in the URL, and if found, fetches the project
 * and sets it as the current project in the app context.
 */
export function useProjectDeepLink() {
  const {
    currentProject,
    setCurrentProject,
    setActiveView,
    setErrorMessage,
    setIsLoading,
  } = useAppContext();
  const { currentUser } = useAuth();

  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('projectId');

    // Only run if a projectId is in the URL, a user is logged in,
    // and no project is currently active (to avoid re-fetching).
    if (projectId && currentUser && !currentProject) {
      setIsLoading(true);
      const projectRef = doc(db, 'projects', projectId);

      getDoc(projectRef)
        .then(docSnap => {
          if (docSnap.exists()) {
            setCurrentProject({ id: docSnap.id, ...docSnap.data() } as Project);
            setActiveView('workshop-editor');
          } else {
            setErrorMessage("Project from link not found.");
          }
        })
        .catch(error => {
            console.error("Error fetching deep-linked project:", error);
            setErrorMessage("Error loading project from link.");
        })
        .finally(() => {
          setIsLoading(false);
        });
    }
  }, [currentUser, currentProject, setCurrentProject, setActiveView, setErrorMessage, setIsLoading]);
}