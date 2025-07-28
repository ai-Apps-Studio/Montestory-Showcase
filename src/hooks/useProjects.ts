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
  Timestamp,
} from 'firebase/firestore';
import { Workspace, Project } from '@/types';
import toast from 'react-hot-toast';

export function useProjects(activeWorkspace: Workspace | null) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoadingProjects, setIsLoadingProjects] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!activeWorkspace) {
            setProjects([]);
            setIsLoadingProjects(false);
            return;
        }

        setIsLoadingProjects(true);
        setError(null);
        const projectsRef = collection(db, 'workspaces', activeWorkspace.id, 'projects');
        const q = query(
            projectsRef,
            where("isArchived", "==", false), // Only fetch projects that are not archived
            orderBy('createdDate', 'desc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedProjects: Project[] = [];
            snapshot.forEach((doc) => {
                const data = doc.data();
                if (!data.createdDate) {
                    data.createdDate = Timestamp.now();
                }
                fetchedProjects.push({ id: doc.id, ...data } as Project);
            });
            setProjects(fetchedProjects);
            setIsLoadingProjects(false);
        }, (err) => {
            console.error("Error fetching projects: ", err);
            toast.error("Failed to load projects for the workspace.");
            setError(err);
            setIsLoadingProjects(false);
        });

        return () => unsubscribe();
    }, [activeWorkspace]);

    return { projects, isLoadingProjects, error };
}