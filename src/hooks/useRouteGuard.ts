/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useAppState, useAppDispatch } from '../contexts/AppContext';

/**
 * A custom hook that acts as a route guard. It handles view changes
 * based on the user's authentication state.
 *
 * - If a user is logged in and on a public page, it redirects them to the 'studio'.
 * - If a user is not logged in and on a private page, it redirects them to 'login'.
 */
export function useRouteGuard() {
  const { activeView } = useAppState();
  const { setActiveView } = useAppDispatch();
  const { currentUser, isLoading: isAuthLoading } = useAuth();

  useEffect(() => {
    if (isAuthLoading) {
      return; // Wait until authentication status is resolved
    }

    const publicViews = ['login', 'signup'];
    const isPublicView = publicViews.includes(activeView);

    if (currentUser && isPublicView) {
      setActiveView('studio');
    } else if (!currentUser && !isPublicView) {
      setActiveView('login');
    }
  }, [currentUser, isAuthLoading, activeView, setActiveView]);
}