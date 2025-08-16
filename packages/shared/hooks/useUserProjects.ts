/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebaseConfig'; // Presupunem că firebaseConfig.ts exportă db
import { useAuth } from '../contexts/AuthContext';
import { Project } from 'packages/studio/src/types';

export function useUserProjects() {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    const projectsQuery = query(
      collection(db, 'projects'),
      where('ownerId', '==', currentUser.uid),
      orderBy('order', 'asc') // Sort by the new 'order' field
    );

    const unsubscribe = onSnapshot(projectsQuery, (querySnapshot) => {
      const userProjects = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(userProjects);
      setIsLoading(false);
    }, (err) => {
      console.error("Error fetching user projects:", err);
      setError("Failed to load your projects.");
      setIsLoading(false);
    });

    return () => unsubscribe(); // Curățăm listener-ul la demontare
  }, [currentUser]);

  return { projects, isLoading, error };
}