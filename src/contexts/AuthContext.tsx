/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  getAuth,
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
} from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import {
  getFirestore,
  collection,
  addDoc,
  getDocs,
  query,
  where,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { getFunctions, httpsCallable, HttpsCallableResult } from 'firebase/functions';
import { app } from '../firebase.config.ts'; // Path updated to resolve from within the src directory
import { Template, Project } from '../types';

interface AuthContextType {
  currentUser: User | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, displayName: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUserProfile: (profileData: { displayName?: string; photoURL?: string }) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  deleteAccount: (password: string) => Promise<void>;
  uploadProfilePicture: (file: File) => Promise<void>;
  revokeAllSessions: () => Promise<void>;
  generateContent: (prompt: string) => Promise<HttpsCallableResult<{text: string}>>;
  createProjectFromBlueprint: (blueprint: object) => Promise<string>;
  getShowcaseTemplates: () => Promise<Template[]>;
  getUserProjects: () => Promise<Project[]>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const auth = getAuth(app);
const storage = getStorage(app);
const db = getFirestore(app);
const functions = getFunctions(app);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      setIsLoading(false);
    });
    return unsubscribe;
  }, []);

  const login = async (email, password) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const signup = async (email, password, displayName) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName });
  };

  const logout = async () => {
    await signOut(auth);
  };

  const reauthenticate = async (password: string) => {
    if (!currentUser || !currentUser.email) throw new Error("User not found or email is missing.");
    const credential = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, credential);
  };

  const updateUserProfile = async (profileData) => {
    if (!currentUser) throw new Error("User not authenticated");
    await updateProfile(currentUser, profileData);
    await currentUser.reload();
    setCurrentUser(auth.currentUser);
  };

  const uploadProfilePicture = async (file) => {
    if (!currentUser) throw new Error("User not authenticated");
    const storageRef = ref(storage, `profilePictures/${currentUser.uid}/${file.name}`);
    const snapshot = await uploadBytes(storageRef, file);
    const photoURL = await getDownloadURL(snapshot.ref);
    await updateUserProfile({ photoURL });
  };

  const changePassword = async (currentPassword, newPassword) => {
    if (!currentUser) throw new Error("User not authenticated");
    await reauthenticate(currentPassword);
    await updatePassword(currentUser, newPassword);
  };

  const deleteAccount = async (password) => {
    if (!currentUser) throw new Error("User not authenticated");
    await reauthenticate(password);
    await firebaseDeleteUser(currentUser);
  };

  const revokeAllSessions = async () => {
    if (!currentUser) throw new Error("No user is currently signed in.");
    const revoke = httpsCallable(functions, 'revokeAllUserSessions');
    await revoke();
  };

  const generateContent = (prompt: string) => {
    if (!currentUser) {
      throw new Error('User not authenticated to generate content.');
    }
    const callGenerate = httpsCallable<{prompt: string}, {text: string}>(functions, 'generateContent');
    return callGenerate({ prompt });
  };

  const createProjectFromBlueprint = async (blueprint: object): Promise<string> => {
    if (!currentUser) {
      throw new Error('User not authenticated to create a project.');
    }
    const projectsCollection = collection(db, 'projects');
    const newProjectDoc = await addDoc(projectsCollection, {
      ...blueprint,
      ownerId: currentUser.uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return newProjectDoc.id;
  };

  const getShowcaseTemplates = async (): Promise<Template[]> => {
    const templatesCollection = collection(db, 'templates');
    const q = query(templatesCollection, where('status', '==', 'approved'));
    const querySnapshot = await getDocs(q);
    const templates = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Template[];
    return templates;
  };

  const getUserProjects = async (): Promise<Project[]> => {
    if (!currentUser) {
      throw new Error('User not authenticated to fetch projects.');
    }
    const projectsCollection = collection(db, 'projects');
    const q = query(projectsCollection, where('ownerId', '==', currentUser.uid), orderBy('createdAt', 'desc'));
    const querySnapshot = await getDocs(q);
    const projects = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
    })) as Project[];
    return projects;
  };

  const value = {
    currentUser,
    isLoading,
    login,
    signup,
    logout,
    updateUserProfile,
    changePassword,
    deleteAccount,
    uploadProfilePicture,
    revokeAllSessions,
    generateContent,
    createProjectFromBlueprint,
    getShowcaseTemplates,
    getUserProjects,
  };

  return (
    <AuthContext.Provider value={value}>
      {!isLoading && children}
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