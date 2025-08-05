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
  orderBy,
} from 'firebase/firestore';
import { db } from '../firebase';
import { Template } from '../types';

/**
 * Custom hook to fetch approved templates from the Showcase.
 * @returns An object containing templates, loading state, and error state.
 */
export function useTemplates() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const templatesRef = collection(db, "templates");
    const q = query(templatesRef, where("status", "==", "approved"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedTemplates = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })) as Template[];
      setTemplates(fetchedTemplates);
      setIsLoading(false);
    }, (err) => {
      console.error("Failed to fetch templates:", err);
      setError(err);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  return { templates, isLoading, error };
}