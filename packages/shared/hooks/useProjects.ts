/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { db } from '@/firebase';
import {
  collection,
  query,
  where,
  orderBy,
  onSnapshot,
  getDocs,
  limit,
  startAfter,
  QueryDocumentSnapshot,
  DocumentData,
} from 'firebase/firestore';
import { Workspace, Project } from 'packages/studio/src/types';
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

    const loadMore = useCallback(async () => {
        if (isLoadingMore || !hasMore || !lastVisible || !activeWorkspace) {
            return;
        }

        setIsLoadingMore(true);
        try {
            const projectsRef = collection(db, 'workspaces', activeWorkspace.id, 'projects');
            const sortField = sortBy === 'name' ? 'name' : 'modifiedDate';
            const sortDirection = sortBy === 'name' ? 'asc' : 'desc';

            const q = query(
                projectsRef,
                where("isArchived", "==", false),
                orderBy(sortField, sortDirection),
                startAfter(lastVisible),
                limit(PROJECTS_PER_PAGE)
            );

            const documentSnapshots = await getDocs(q);
            const newProjects = documentSnapshots.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));

            setProjects(prevProjects => [...prevProjects, ...newProjects]);
            setLastVisible(documentSnapshots.docs[documentSnapshots.docs.length - 1]);
            setHasMore(documentSnapshots.docs.length === PROJECTS_PER_PAGE);
        } catch (err: any) {
            console.error("Error loading more projects: ", err);
            toast.error("Failed to load more projects.");
            setError(err);
        } finally {
            setIsLoadingMore(false);
        }
    }, [isLoadingMore, hasMore, lastVisible, activeWorkspace, sortBy]);

    return { projects, isLoadingProjects, error, hasMore, loadMore, isLoadingMore };
}
