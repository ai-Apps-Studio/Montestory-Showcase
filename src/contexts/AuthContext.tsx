/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  User as FirebaseUser,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { User, UserProfile } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string) => Promise<FirebaseUser>;
  login: (email: string, password: string) => Promise<FirebaseUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // This listener handles auth state changes (login/logout)
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      // This will be defined in the scope below to unsubscribe from profile changes on logout
      let unsubscribeProfile: (() => void) | undefined;

      if (firebaseUser) {
        const userProfileRef = doc(db, "users", firebaseUser.uid);
        // Listen for real-time updates on the user's profile
        unsubscribeProfile = onSnapshot(userProfileRef, (profileDoc) => {
          const profileData = profileDoc.data() as UserProfile | undefined;

          // Combine auth data with Firestore profile data
          const appUser: User = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
            displayName: firebaseUser.displayName,
            isAdmin: profileData?.isAdmin || false,
          };
          setCurrentUser(appUser);
          setIsLoading(false);
        }, (error) => {
          console.error("Error fetching user profile:", error);
          // If profile fails to load, still log the user in with basic info
          setCurrentUser({ uid: firebaseUser.uid, email: firebaseUser.email, displayName: firebaseUser.displayName, isAdmin: false });
          setIsLoading(false);
        });
      } else {
        // User is logged out
        setCurrentUser(null);
        setIsLoading(false);
      }

      // Return a cleanup function that unsubscribes from both auth and profile listeners
      return () => {
        unsubscribeAuth();
        if (unsubscribeProfile) {
          unsubscribeProfile();
        }
      };
    });
  }, []);

  const signUp = async (email: string, password: string): Promise<FirebaseUser> => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  };

  const login = async (email: string, password: string): Promise<FirebaseUser> => {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    return userCredential.user;
  };

  const logout = (): Promise<void> => {
    return signOut(auth);
  };

  const value = { currentUser, isLoading, signUp, login, logout };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};