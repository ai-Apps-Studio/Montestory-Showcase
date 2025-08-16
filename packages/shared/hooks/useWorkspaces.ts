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
import { Workspace } from 'packages/studio/src/types';
import { User } from 'firebase/auth';
import toast from 'react-hot-toast';

export function useWorkspaces(currentUser: User | null) {
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [isLoadingWorkspaces, setIsLoadingWorkspaces] = useState(true);
    const [isAdmin, setIsAdmin] = useState(false);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!currentUser) {
            setWorkspaces([]);
            setIsAdmin(false);
            setIsLoadingWorkspaces(false);
            return;
        }

        setIsLoadingWorkspaces(true);
        setError(null);

        let unsubscribe = () => {};

        const setupListener = async () => {
            try {
                const idTokenResult = await currentUser.getIdTokenResult();
                const userIsAdmin = !!idTokenResult.claims.admin;
                setIsAdmin(userIsAdmin);

                const workspacesRef = collection(db, 'workspaces');
                const q = userIsAdmin
                    ? query(workspacesRef, orderBy('name'))
                    : query(workspacesRef, where('memberIds', 'array-contains', currentUser.uid), orderBy('name'));

                unsubscribe = onSnapshot(q, (querySnapshot) => {
                    const fetchedWorkspaces: Workspace[] = [];
                    querySnapshot.forEach((doc) => {
                        fetchedWorkspaces.push({ id: doc.id, ...doc.data() } as Workspace);
                    });
                    setWorkspaces(fetchedWorkspaces);
                    setIsLoadingWorkspaces(false);
                }, (err) => {
                    console.error("Error fetching workspaces: ", err);
                    toast.error("Failed to load workspaces.");
                    setError(err);
                    setIsLoadingWorkspaces(false);
                });
            } catch (err: any) {
                console.error("Error setting up workspace listener:", err);
                toast.error("Failed to get user role.");
                setError(err);
                setIsLoadingWorkspaces(false);
            }
        };

        setupListener();

        return () => unsubscribe();
    }, [currentUser]);

    return { workspaces, isLoadingWorkspaces, isAdmin, error };
}