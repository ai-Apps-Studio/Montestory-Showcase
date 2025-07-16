/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useEffect } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../AuthContext';
import type { UserProfile } from '../types';

export const useUserProfile = () => {
  const { currentUser } = useAuth();
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setIsLoading(true);
      const userDocRef = doc(db, 'users', currentUser.uid);
      
      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserProfile(docSnap.data() as UserProfile);
        } else {
          // This can happen briefly on first login if the user doc is created by a function
          setUserProfile(null);
        }
        setIsLoading(false);
      }, (err) => {
        console.error("Error fetching user profile:", err);
        setError("Failed to load user profile.");
        setIsLoading(false);
      });

      return () => unsubscribe();
    } else {
      setUserProfile(null);
      setIsLoading(false);
    }
  }, [currentUser]);

  return { userProfile, isLoading, error };
};