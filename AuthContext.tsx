/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth } from './firebase'; 
import { User, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from 'firebase/auth'; 

interface AuthContextType {
  currentUser: User | null;
  loading: boolean;
  signUp: (email_param: string, password_param: string) => Promise<any>;
  login: (email_param: string, password_param: string) => Promise<any>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true); // Initial state is true

  useEffect(() => {
    console.log("[AuthContext] Mounting and setting up onAuthStateChanged listener.");
    const unsubscribe = onAuthStateChanged(auth, 
      (user) => {
        console.log("[AuthContext] onAuthStateChanged callback fired. User:", user);
        setCurrentUser(user);
        setLoading(false);
        console.log("[AuthContext] setLoading(false) executed. Loading state should now be false.");
      },
      (error) => {
        // Error callback for onAuthStateChanged
        console.error("[AuthContext] Error in onAuthStateChanged listener:", error);
        // Optionally, set an app-wide error message here if you have such a system
        setCurrentUser(null); // Ensure user is null on auth error
        setLoading(false); // Ensure loading is false even on auth error to allow UI to render an error state
        console.warn("[AuthContext] Auth listener error. Forced setLoading(false).");
      }
    );
    
    // Safety net: If Firebase takes too long, log a warning.
    // This doesn't fix the root cause but helps identify hangs.
    const authTimeout = setTimeout(() => {
      if (loading) { // Check if still loading
        console.warn("[AuthContext] Auth state still loading after 7 seconds. This might indicate an issue with Firebase setup or network connectivity.");
      }
    }, 7000);

    return () => {
      console.log("[AuthContext] Unmounting and cleaning up onAuthStateChanged listener.");
      unsubscribe();
      clearTimeout(authTimeout);
    };
  }, []); // Empty dependency array ensures this runs only once on mount and unmount

  const signUp = (email_param: string, password_param: string): Promise<any> => {
    return createUserWithEmailAndPassword(auth, email_param, password_param);
  };

  const login = (email_param: string, password_param: string): Promise<any> => {
    return signInWithEmailAndPassword(auth, email_param, password_param);
  };

  const logout = (): Promise<void> => {
    return signOut(auth);
  };

  const value: AuthContextType = {
    currentUser,
    loading,
    signUp,
    login,
    logout,
  };

  if (loading) {
    console.log("[AuthContext] Still loading, rendering null (or a global loader if preferred here).");
  } else {
    console.log("[AuthContext] Loading complete, rendering children.");
  }

  return (
    <AuthContext.Provider value={value}>
      {/* If loading is true, children (the rest of the app) are not rendered. 
          This is often the cause of a "blank screen" if loading never becomes false.
          Alternatively, a global minimal loader could be rendered here instead of AIPlayLearnStudioApp's loader.
      */}
      {!loading && children}
    </AuthContext.Provider>
  );
};