/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { collection, getDocs, doc, updateDoc, query, orderBy, getDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import type { UserProfile } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import AdminPanel from '../common/AdminPanel';
import { useAppDispatch } from '../../contexts/AppContext';
import { getFunctions, httpsCallable } from 'firebase/functions';

/**
 * This is a "container" component. Its sole purpose is to manage the logic,
 * state, and data fetching for the AdminPanel, and then pass that data
 * down to the "pure" AdminPanel presentation component.
 */
export const AdminPanelContainer: React.FC = () => {
  const { currentUser } = useAuth();
  const { setInfoMessage, setErrorMessage } = useAppDispatch();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModelLoading, setIsModelLoading] = useState(true);
  const [currentModel, setCurrentModel] = useState('');

  // Fetch all users from Firestore
  const fetchUsers = useCallback(async () => {
    setIsLoading(true);
    try {
      const usersQuery = query(collection(db, "users"), orderBy("createdAt", "desc"));
      const querySnapshot = await getDocs(usersQuery);
      const fetchedUsers = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as UserProfile));
      setUsers(fetchedUsers);
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to fetch users.");
    } finally {
      setIsLoading(false);
    }
  }, [setErrorMessage]);

  // Fetch the current AI model endpoint from config
  const fetchModelEndpoint = useCallback(async () => {
    setIsModelLoading(true);
    try {
      const configRef = doc(db, "config", "app_settings");
      const docSnap = await getDoc(configRef);
      if (docSnap.exists()) {
        setCurrentModel(docSnap.data().tunedModelEndpoint || '');
      }
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to fetch model config.");
    } finally {
      setIsModelLoading(false);
    }
  }, [setErrorMessage]);

  useEffect(() => {
    fetchUsers();
    fetchModelEndpoint();
  }, [fetchUsers]);

  // Handle saving plan changes to Firestore
  const handleSaveChanges = async (changes: Record<string, 'free' | 'premium' | 'creator'>): Promise<boolean> => {
    if (Object.keys(changes).length === 0) return true;
    
    setIsLoading(true);
    setInfoMessage("Applying changes...");

    try {
      const promises = Object.entries(changes).map(([userId, newPlan]) => {
        const userDocRef = doc(db, "users", userId);
        return updateDoc(userDocRef, { plan: newPlan });
      });
      await Promise.all(promises);
      
      // Refresh the user list to show the new data
      await fetchUsers(); 
      setInfoMessage("All pending changes have been applied successfully.");
      return true;
    } catch (err: any) {
      setErrorMessage(`Failed to apply changes: ${err.message}`);
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Memoize the callable function to avoid re-creation on every render
  // Explicitly define the region for the functions to remove any ambiguity.
  // This is a critical fix for ensuring auth context is passed correctly.
  const functionsInRegion = useMemo(() => getFunctions(undefined, 'us-central1'), []);

  // Firebase normalizes callable function names to all lowercase.
  const updateModelFunction = useMemo(() => httpsCallable(functionsInRegion, 'sparky-tuner-updateactivemodelendpoint'), [functionsInRegion]);
  const seedDataFunction = useMemo(() => httpsCallable(functionsInRegion, 'sparky-tuner-seedgoldenexamples'), [functionsInRegion]);

  const handleUpdateModel = async (newEndpoint: string): Promise<boolean> => {
    setIsModelLoading(true);
    setInfoMessage("Updating model endpoint...");
    try {
      await updateModelFunction({ newEndpoint });
      await fetchModelEndpoint(); // Re-fetch to confirm
      setInfoMessage("Model endpoint updated successfully!");
      return true;
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to update model endpoint.");
      return false;
    } finally {
      setIsModelLoading(false);
    }
  };

  const handleSeedData = async (filePath: string): Promise<boolean> => {
    setIsLoading(true); // Use the main loading indicator
    setInfoMessage(`Starting data seeding from ${filePath}...`);
    try {
      const result = await seedDataFunction({ filePath });
      setInfoMessage(result.data.message || "Seeding completed successfully!");
      return true;
    } catch (err: any) {
      setErrorMessage(err.message || "Failed to seed data.");
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  // Pass all the data and functions down to the pure UI component
  return (
    <AdminPanel
      users={users}
      isLoading={isLoading}
      onSaveChanges={handleSaveChanges}
      currentUserId={currentUser?.uid}
      currentModelEndpoint={currentModel}
      isModelLoading={isModelLoading}
      onUpdateModel={handleUpdateModel}
      onSeedData={handleSeedData}
    />
  );
};