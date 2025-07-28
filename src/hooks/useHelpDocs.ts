/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { db } from '@/firebase';
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import toast from 'react-hot-toast';

export interface HelpDoc {
    id: string;
    title: string;
    content: string;
    createdAt: Timestamp;
}

export function useHelpDocs(isAdmin: boolean) {
    const [docs, setDocs] = useState<HelpDoc[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    useEffect(() => {
        if (!isAdmin) {
            setIsLoading(false);
            return;
        }

        const docsCollectionRef = collection(db, 'docs');
        const q = query(docsCollectionRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedDocs = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as HelpDoc));
            setDocs(fetchedDocs);
            setIsLoading(false);
        }, (err) => {
            console.error("Error fetching documents: ", err);
            toast.error("Failed to fetch documentation.");
            setError(err);
            setIsLoading(false);
        });

        return () => unsubscribe();
    }, [isAdmin]);

    return { docs, isLoading, error };
}