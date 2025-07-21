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
  signOut,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential
} from 'firebase/auth';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';
import { User, UserProfile } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  signUp: (email: string, password: string) => Promise<FirebaseUser>;
  login: (email: string, password: string) => Promise<FirebaseUser>;
  logout: () => Promise<void>;
  updateUserProfile: (data: { displayName: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let unsubscribeProfile: (() => void) | undefined;

    // This listener handles auth state changes (login/logout)
    const unsubscribeAuth = onAuthStateChanged(auth, (firebaseUser: FirebaseUser | null) => {
      // Clean up previous profile listener if it exists
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }

      if (firebaseUser) {
        // Get the token claims to determine the real admin status.
        // By passing `true`, we force a token refresh to get the latest custom claims.
        // This is the definitive fix for stale permissions after a role change.
        firebaseUser.getIdTokenResult(true).then((idTokenResult) => {
          const isAdminFromToken = !!idTokenResult.claims.admin;

          // We still listen to the Firestore profile for non-permission data (like plan, display name, etc.)
          const userProfileRef = doc(db, "users", firebaseUser.uid);
          unsubscribeProfile = onSnapshot(userProfileRef, (profileDoc) => {
            const profileData = profileDoc.data() as UserProfile | undefined;

            const appUser: User = {
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: profileData?.displayName || firebaseUser.displayName,
              isAdmin: isAdminFromToken, // Use the secure value from the token
            };
            setCurrentUser(appUser);
            setIsLoading(false);
          }, (error) => {
            console.error("Error fetching user profile:", error);
            setCurrentUser({ uid: firebaseUser.uid, email: firebaseUser.email, displayName: firebaseUser.displayName, isAdmin: isAdminFromToken });
            setIsLoading(false);
          });
        }, (error) => {
          console.error("Error getting ID token result:", error);
          setIsLoading(false);
        });
      } else {
        // User is logged out
        setCurrentUser(null);
        setIsLoading(false);
      }
    });

    return () => {
      unsubscribeAuth();
      if (unsubscribeProfile) {
        unsubscribeProfile();
      }
    };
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