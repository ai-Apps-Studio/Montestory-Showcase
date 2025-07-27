/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  onAuthStateChanged,
  User,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  updateProfile,
  updatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser as firebaseDeleteUser,
  GoogleAuthProvider,
  signInWithPopup,
} from 'firebase/auth';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { httpsCallable } from 'firebase/functions';
import { auth, functions, storage } from '@/firebase.ts';

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: { displayName?: string; photoURL?: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  uploadProfilePicture: (file: File) => Promise<void>;
  revokeAllSessions: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        // Best practice: Use custom claims for roles instead of hardcoded UIDs.
        // An admin role can be set on the user's token from a backend function.
        const idTokenResult = await user.getIdTokenResult();
        setIsAdmin(idTokenResult.claims.admin === true);
        setCurrentUser(user);
      } else {
        setIsAdmin(false);
        setCurrentUser(null);
      }
      setLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = (email: string, password: string) => {
    return signInWithEmailAndPassword(auth, email, password).then(() => {});
  };

  const loginWithGoogle = () => {
    const provider = new GoogleAuthProvider();
    return signInWithPopup(auth, provider).then(() => {});
  };

  const signup = async (email: string, password: string, displayName?: string) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    if (displayName) {
      await updateProfile(userCredential.user, { displayName });
    }
  };

  const logout = async () => {
    await signOut(auth);
  };

  const reauthenticate = async (password: string) => {
    if (!currentUser || !currentUser.email) throw new Error("User not found or email is missing.");
    const credential = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, credential);
  };

  const updateUserProfile = async (profileData: { displayName?: string; photoURL?: string }) => {
    if (!currentUser) throw new Error("User not authenticated");
    await updateProfile(currentUser, profileData);
    await currentUser.reload();
    setCurrentUser(auth.currentUser);
  };

  const uploadProfilePicture = async (file: File) => {
    if (!currentUser) throw new Error("User not authenticated");
    const storageRef = ref(storage, `profilePictures/${currentUser.uid}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const photoURL = await getDownloadURL(snapshot.ref);
    await updateUserProfile({ photoURL });
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    await reauthenticate(currentPassword);
    await updatePassword(currentUser, newPassword);
  };

  const deleteAccount = async (password: string) => {
    if (!currentUser) throw new Error("User not authenticated");
    await reauthenticate(password);
    await firebaseDeleteUser(currentUser);
  };

  const revokeAllSessions = async () => {
    if (!currentUser) throw new Error("No user is currently signed in.");
    const revoke = httpsCallable(functions, 'revokeAllUserSessions');
    await revoke();
  };

  const value = {
    currentUser,
    loading,
    isAdmin,
    login,
    loginWithGoogle,
    signup,
    logout,
    updateUserProfile,
    changePassword,
    deleteAccount,
    uploadProfilePicture,
    revokeAllSessions,
  };

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
