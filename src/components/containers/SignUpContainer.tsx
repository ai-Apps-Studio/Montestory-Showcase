/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppDispatch, useAppState } from '../../contexts/AppContext';
import { SignUp } from '../common/SignUp';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../firebase';

/**
 * This is a "container" component for the Sign Up view.
 * It handles all the business logic for user registration, including
 * creating the auth user and their corresponding Firestore profile.
 */
export const SignUpContainer: React.FC = () => {
  const { signUp } = useAuth();
  const { errorMessage } = useAppState();
  const { setActiveView, setErrorMessage, setInfoMessage } = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async (email: string, password: string) => {
    setErrorMessage(null);
    setIsLoading(true);
    try {
      const userCredential = await signUp(email, password);
      // Create a user profile document in Firestore
      await setDoc(doc(db, "users", userCredential.uid), {
        email: userCredential.email,
        displayName: userCredential.email?.split('@')[0] || 'New User',
        plan: 'free',
        isAdmin: false,
        createdAt: serverTimestamp(),
      });
      setInfoMessage("Account created successfully! Please log in.");
      setActiveView('login');
    } catch (err: any) {
      let friendlyMessage = 'Failed to create an account. Please try again.';
      if (err.code === 'auth/email-already-in-use') {
        friendlyMessage = 'An account with this email address already exists.';
      } else if (err.code === 'auth/weak-password') {
        friendlyMessage = 'The password is too weak. Please use at least 6 characters.';
      }
      setErrorMessage(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToLogin = () => {
    setErrorMessage(null); // Clear errors when navigating away
    setActiveView('login');
  };

  return (
    <SignUp
      onSignUp={handleSignUp}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onNavigateToLogin={handleNavigateToLogin}
    />
  );
};