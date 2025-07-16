/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect } from 'react';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import type { UserWorkspace, WorkshopCategory, WorkshopTag, VisualStyle } from '../types';

export const useTaxonomies = (activeWorkspace: UserWorkspace | null) => {
  const [categories, setCategories] = useState<WorkshopCategory[]>([]);
  const [tags, setTags] = useState<WorkshopTag[]>([]);
  const [visualStyles, setVisualStyles] = useState<VisualStyle[]>([]);
  const [selectedVisualStyle, setSelectedVisualStyle] = useState<VisualStyle | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!activeWorkspace) {
      setCategories([]);
      setTags([]);
      setVisualStyles([]);
      setSelectedVisualStyle(null);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const categoriesRef = collection(db, "workspaces", activeWorkspace.id, "workshopCategories");
    const unsubscribeCategories = onSnapshot(query(categoriesRef, orderBy("name")), (snapshot) => {
        setCategories(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkshopCategory)));
    }, (error) => console.error("Error fetching categories:", error));

    const tagsRef = collection(db, "workspaces", activeWorkspace.id, "workshopTags");
    const unsubscribeTags = onSnapshot(query(tagsRef, orderBy("name")), (snapshot) => {
        setTags(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as WorkshopTag)));
    }, (error) => console.error("Error fetching tags:", error));

    const visualStylesRef = collection(db, "workspaces", activeWorkspace.id, "visualStyles");
    const unsubscribeVisualStyles = onSnapshot(query(visualStylesRef, orderBy("name")), (snapshot) => {
        const styles = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as VisualStyle));
        setVisualStyles(styles);
        const defaultStyle = styles.find(s => s.isDefault) || styles[0] || null;
        setSelectedVisualStyle(defaultStyle);
        setIsLoading(false); 
    }, (error) => { console.error("Error fetching visual styles:", error); setIsLoading(false); });
    
    return () => { unsubscribeCategories(); unsubscribeTags(); unsubscribeVisualStyles(); };
  }, [activeWorkspace]);

  return { categories, tags, visualStyles, selectedVisualStyle, setSelectedVisualStyle, isLoading };
};