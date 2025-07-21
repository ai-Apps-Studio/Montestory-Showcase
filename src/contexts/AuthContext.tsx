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
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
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
  deleteAccount: (currentPassword: string) => Promise<void>;
  uploadProfilePicture: (file: File) => Promise<void>;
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
              photoURL: profileData?.photoURL || firebaseUser.photoURL,
              isAdmin: isAdminFromToken, // Use the secure value from the token
            };
            setCurrentUser(appUser);
            setIsLoading(false);
          }, (error) => {
            console.error("Error fetching user profile:", error);
            setCurrentUser({
              uid: firebaseUser.uid,
              email: firebaseUser.email,
              displayName: firebaseUser.displayName,
              photoURL: firebaseUser.photoURL,
              isAdmin: isAdminFromToken
            });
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

  const updateUserProfile = async (data: { displayName: string }) => {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("User not authenticated for profile update.");
    }
    // Update Firebase Auth profile for consistency
    await updateProfile(user, data);

    // Update the document in Firestore. The onSnapshot listener will then
    // automatically update the currentUser state across the app.
    const userProfileRef = doc(db, "users", user.uid);
    await setDoc(userProfileRef, { displayName: data.displayName }, { merge: true });
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error("User not authenticated or email not available.");
    }

    // Create a credential with the user's email and current password
    const credential = EmailAuthProvider.credential(user.email, currentPassword);

    // Re-authenticate the user to confirm their identity
    await reauthenticateWithCredential(user, credential);

    // If re-authentication is successful, update the password
    await updatePassword(user, newPassword);
  };

  const deleteAccount = async (currentPassword: string) => {
    const user = auth.currentUser;
    if (!user || !user.email) {
      throw new Error("User not authenticated or email not available.");
    }

    // Re-authenticate the user to confirm their identity before deletion
    const credential = EmailAuthProvider.credential(user.email, currentPassword);
    await reauthenticateWithCredential(user, credential);

    // If re-authentication is successful, delete the user.
    // Note: You might want to delete user data from Firestore as well.
    // This can be done here or with a Firebase Function triggered on user deletion.
    await deleteUser(user);
  };

  const uploadProfilePicture = async (file: File) => {
    const user = auth.currentUser;
    if (!user) {
      throw new Error("User not authenticated for profile picture upload.");
    }

    // 1. Create a storage reference
    const storage = getStorage();
    // It's good practice to include the user's UID in the path to avoid name collisions
    const storageRef = ref(storage, `profile_pictures/${user.uid}/${file.name}`);

    // 2. Upload the file
    await uploadBytes(storageRef, file);

    // 3. Get the download URL
    const downloadURL = await getDownloadURL(storageRef);

    // 4. Update the user's profile in both Firebase Auth and Firestore
    await updateProfile(user, { photoURL: downloadURL });
    const userProfileRef = doc(db, "users", user.uid);
    await updateDoc(userProfileRef, { photoURL: downloadURL });
    // The onSnapshot listener will automatically update the local currentUser state.
  };

  const value = { currentUser, isLoading, signUp, login, logout, updateUserProfile, changePassword, deleteAccount, uploadProfilePicture };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};