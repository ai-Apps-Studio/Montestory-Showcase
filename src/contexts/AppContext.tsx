--- a/home/user/sparky-studio-work/src/contexts/AppContext.tsx
+++ b/home/user/sparky-studio-work/src/contexts/AppContext.tsx
@@ -1,18 +1,11 @@
 /**
  * @license
  * SPDX-License-Identifier: Apache-2.0
  */
 
 import React, { createContext, useContext, useState, useEffect, ReactNode, useCallback, useRef } from 'react';
-import { doc, addDoc, updateDoc,
-  collection,
-  serverTimestamp,
-  getDocs,
-  query,
-  where,
-  Timestamp,
-  increment,
-  getDoc,
-  deleteField } from 'firebase/firestore';
+import { doc, addDoc, updateDoc, collection, serverTimestamp, getDocs, query, where, Timestamp, increment, getDoc, deleteField } from 'firebase/firestore';
 import { GoogleGenAI } from "@google/genai";
 import { jsPDF } from 'jspdf';
 import { db } from '../firebase';
@@ -23,7 +16,6 @@
 import { useProjects } from '../hooks/useProjects';
 import { useUserProfile } from '../hooks/useUserProfile';
 import { useWorkspaces } from '../hooks/useWorkspaces';
-import { useTaxonomies } from '../hooks/useTaxonomies';
 import { useGlobalAppSettings, initialWorkshopCategoriesGlobal, initialVisualStylesGlobal } from '../hooks/useGlobalAppSettings';
 import { AVAILABLE_COMPONENT_TYPES } from '../src/constants';
 import { useAuth } from './AuthContext';
@@ -102,17 +94,6 @@
       setActiveWorkspace,
       isLoading: isLoadingWorkspaces 
   } = useWorkspaces(userProfile);
-  const { projects, isLoading: isLoadingProjects, deleteProject, restoreProject } = useProjects(activeWorkspace);
-  const { 
-      categories, tags, visualStyles, selectedVisualStyle, 
-      setSelectedVisualStyle, isLoading: isLoadingTaxonomies 
-  } = useTaxonomies(activeWorkspace);
-  const [appSettings, setAppSettings] = useGlobalAppSettings();
-
-  const [currentProject, setCurrentProject] = useState<Project | null>(null);
-  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
-  const [isGiftModeActive, setIsGiftModeActive] = useState(false);
-  const [isLoading, setIsLoading] = useState(false);
   const { projects, isLoading: isLoadingProjects, deleteProject } = useProjects(activeWorkspace);
   const { 
       categories, tags, visualStyles, selectedVisualStyle, 
@@ -120,6 +101,13 @@
   } = useTaxonomies(activeWorkspace);
   const [appSettings, setAppSettings] = useGlobalAppSettings();
 
+  const [currentProject, setCurrentProject] = useState<Project | null>(null);
+  const [activeView, setActiveView] = useState<ActiveView>('dashboard');
+  const [isGiftModeActive, setIsGiftModeActive] = useState(false);
+  const [isLoading, setIsLoading] = useState(false);
   const [errorMessage, setErrorMessage] = useState<string | null>(null);
   const [infoMessage, setInfoMessage] = useState<string | null>(null);
   const [recentlyDeletedProject, setRecentlyDeletedProject] = useState<{id: string; undoTimeout: NodeJS.Timeout} | null>(null);
@@ -131,31 +119,6 @@
       aiRef.current = new GoogleGenAI(appSettings.apiKey);
     }
   }, [appSettings.apiKey]);
-
-  const [categories, setCategories] = useState<Category[]>(initialWorkshopCategoriesGlobal);
-  const [tags, setTags] = useState<Tag[]>([]);
-  const [visualStyles, setVisualStyles] = useState<VisualStyle[]>(initialVisualStylesGlobal);
-  const [selectedVisualStyle, setSelectedVisualStyle] = useState<VisualStyle>(initialVisualStylesGlobal[0]);
-  const [isLoadingTaxonomies, setIsLoadingTaxonomies] = useState(true);
-
-  useEffect(() => {
-    if (!activeWorkspace) {
-      setCategories(initialWorkshopCategoriesGlobal);
-      setTags([]);
-      setVisualStyles(initialVisualStylesGlobal);
-      setSelectedVisualStyle(initialVisualStylesGlobal[0]);
-      setIsLoadingTaxonomies(false);
-      return;
-    }
-
-    const taxonomies = [
-      { name: 'categories', setter: setCategories, initial: initialWorkshopCategoriesGlobal },
-      { name: 'tags', setter: setTags, initial: [] },
-      { name: 'visual_styles', setter: setVisualStyles, initial: initialVisualStylesGlobal },
-    ];
-
-    const unsubscribes = taxonomies.map(({ name, setter, initial }) => {
-      const q = query(collection(db, 'workspaces', activeWorkspace.id, name), orderBy('name', 'asc'));
-      return onSnapshot(q, (snapshot) => {
-        const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
-        setter(items.length > 0 ? items : initial);
-      });
-    });
-
-    setIsLoadingTaxonomies(false);
-    return () => unsubscribes.forEach(unsub => unsub());
-  }, [activeWorkspace]);
 
   useEffect(() => {
     initializeAiClient();

