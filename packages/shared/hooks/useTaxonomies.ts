/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import {
  collection,
  query,
  onSnapshot,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/firebase';
import { Category, Tag, VisualStyle, UserWorkspace } from 'packages/studio/src/types';
import { initialWorkshopCategoriesGlobal, initialVisualStylesGlobal } from '@/config/constants';

/**
 * Custom hook to manage fetching taxonomies (categories, tags, visual styles) for a workspace.
 * @param activeWorkspace The currently active user workspace.
 * @returns An object containing categories, tags, visual styles, and loading state.
 */
export function useTaxonomies(activeWorkspace: UserWorkspace | null) {
  const [categories, setCategories] = useState<Category[]>(initialWorkshopCategoriesGlobal);
  const [tags, setTags] = useState<Tag[]>([]);
  const [visualStyles, setVisualStyles] = useState<VisualStyle[]>(initialVisualStylesGlobal);
  const [selectedVisualStyle, setSelectedVisualStyle] = useState<VisualStyle>(initialVisualStylesGlobal[0]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!activeWorkspace) {
      // Reset to global defaults if no workspace is active
      setCategories(initialWorkshopCategoriesGlobal);
      setTags([]);
      setVisualStyles(initialVisualStylesGlobal);
      setSelectedVisualStyle(initialVisualStylesGlobal[0]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    let listenersInitialized = 0;
    const totalListeners = 3;

    const taxonomies = [
      { name: 'workshopCategories', setter: setCategories, initial: initialWorkshopCategoriesGlobal },
      { name: 'workshopTags', setter: setTags, initial: [] },
      { name: 'visualStyles', setter: setVisualStyles, initial: initialVisualStylesGlobal },
    ];

    const unsubscribes = taxonomies.map(({ name, setter, initial }) => {
      const q = query(collection(db, 'workspaces', activeWorkspace.id, name), orderBy('name', 'asc'));
      return onSnapshot(q, (snapshot) => {
        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
        setter(items.length > 0 ? items : initial);
        if (listenersInitialized < totalListeners) {
            listenersInitialized++;
            if (listenersInitialized === totalListeners) {
                setIsLoading(false);
            }
        }
      }, (error) => {
        console.error(`Error fetching ${name}:`, error);
        setter(initial); // Revert to initial on error
        if (listenersInitialized < totalListeners) {
            listenersInitialized++;
            if (listenersInitialized === totalListeners) {
                setIsLoading(false);
            }
        }
      });
    });

    // Cleanup all listeners on unmount or when workspace changes
    return () => unsubscribes.forEach(unsub => unsub());
  }, [activeWorkspace]);

  return { categories, tags, visualStyles, selectedVisualStyle, setSelectedVisualStyle, isLoading };
}
