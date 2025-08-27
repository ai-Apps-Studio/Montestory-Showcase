// Initialize Firebase from the shared package. This must be the first import.
import '@/shared/services/firebase';

import React from 'react';
// Import the shared AuthProvider
import { AuthProvider } from '@/shared/hooks/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}