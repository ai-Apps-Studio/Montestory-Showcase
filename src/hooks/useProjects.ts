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
  limit,
  startAfter,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { Workspace, Project } from '@/types';
import toast from 'react-hot-toast';

const PROJECTS_PER_PAGE = 8;

export function useProjects(activeWorkspace: Workspace | null, sortBy: string) {
    const [projects, setProjects] = useState<Project[]>([]);
    const [isLoadingProjects, setIsLoadingProjects] = useState(true);
    const [error, setError] = useState<Error | null>(null);
    const [lastVisible, setLastVisible] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
    const [isLoadingMore, setIsLoadingMore] = useState(false);
    const [hasMore, setHasMore] = useState(true);

    useEffect(() => {
        if (!activeWorkspace) {
            setProjects([]);
            setIsLoadingProjects(false);
            setHasMore(false);
            return;
        }

        setIsLoadingProjects(true);
        setError(null);
        const projectsRef = collection(db, 'workspaces', activeWorkspace.id, 'projects');

        const sortField = sortBy === 'name' ? 'name' : 'modifiedDate';
        const sortDirection = sortBy === 'name' ? 'asc' : 'desc';

        const q = query(
            projectsRef,
            where("isArchived", "==", false),
            orderBy(sortField, sortDirection),
            limit(PROJECTS_PER_PAGE)
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedProjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
            setProjects(fetchedProjects);
            setLastVisible(snapshot.docs[snapshot.docs.length - 1]);
            setHasMore(snapshot.docs.length === PROJECTS_PER_PAGE);
            setIsLoadingProjects(false);
        }, (err) => {
            console.error("Error fetching projects: ", err);
            toast.error("Failed to load projects for the workspace.");
            setError(err);
            setIsLoadingProjects(false);
        });

        return () => unsubscribe();
    }, [activeWorkspace, sortBy]);

    const loadMore = async () => {
        // Logica pentru a încărca pagina următoare va fi implementată în pasul următor.
        console.log("Loading more projects...");
    };

    return { projects, isLoadingProjects, error, hasMore, loadMore, isLoadingMore };
}
