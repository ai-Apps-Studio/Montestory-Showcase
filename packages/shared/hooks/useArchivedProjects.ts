/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { db } from '@/firebase';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
} from 'firebase/firestore';
import { Workspace, Project } from 'packages/studio/src/types';
import toast from 'react-hot-toast';

export function useArchivedProjects(activeWorkspace: Workspace | null) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!activeWorkspace) {
            setProjects([]);
            setIsLoading(false);
            return;
        }

        setIsLoading(true);
        setError(null);
        const projectsRef = collection(db, 'workspaces', activeWorkspace.id, 'projects');
        const q = query(
            projectsRef,
            where("isArchived", "==", true),
            orderBy('modifiedDate', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedProjects: Project[] = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
            setProjects(fetchedProjects);
            setIsLoading(false);
        }, (err) => {
            console.error("Error fetching archived projects: ", err);
            toast.error("Failed to load archived projects.");
            setError(err);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [activeWorkspace]);

    return { projects, isLoading, error };
}