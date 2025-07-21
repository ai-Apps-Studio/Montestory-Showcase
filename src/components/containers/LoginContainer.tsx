/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useAppDispatch, useAppState } from '../../contexts/AppContext';
import { Login } from '../common/Login';

/**
 * This is a "container" component for the Login view.
 * It handles all the business logic, state management, and API calls
 * related to user authentication, and then passes the necessary data
 * and callbacks down to the pure `Login` presentational component.
 */
export const LoginContainer: React.FC = () => {
  const { login } = useAuth();
  const { errorMessage } = useAppState();
  const { setActiveView, setErrorMessage } = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (email: string, password: string) => {
    if (!email || !password) {
      setErrorMessage("Please enter both email and password.");
      return;
    }
    setErrorMessage(null); // Clear previous errors
    setIsLoading(true);
    try {
      await login(email, password);
      // On successful login, the main App component's useEffect will handle
      // changing the view to 'studio'.
    } catch (err: any) {
      // Map common Firebase error codes to user-friendly messages
      let friendlyMessage = 'Failed to log in. Please check your credentials.';
      if (err.code === 'auth/user-not-found' || err.code === 'auth/wrong-password' || err.code === 'auth/invalid-credential') {
        friendlyMessage = 'Invalid email or password.';
      }
      setErrorMessage(friendlyMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleNavigateToSignUp = () => {
    setErrorMessage(null); // Clear errors when navigating away
    setActiveView('signup');
  };

  return (
    <Login
      onLogin={handleLogin}
      isLoading={isLoading}
      errorMessage={errorMessage}
      onNavigateToSignUp={handleNavigateToSignUp}
    />
  );
};