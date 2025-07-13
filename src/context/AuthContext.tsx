
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { auth } from '../lib/firebase';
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, 
      (user) => {
        setCurrentUser(user);
        setLoading(false);
      },
      (error) => {
        console.error("Auth listener error:", error);
        setCurrentUser(null);
        setLoading(false);
      }
    );
    return unsubscribe;
  }, []);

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

  return (
    <AuthContext.Provider value={value}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
