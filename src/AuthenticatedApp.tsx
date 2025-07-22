/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState } from './contexts/AppContext';
import { StudioContainer } from './components/containers/StudioContainer';
import { SettingsContainer } from './components/containers/SettingsContainer';

/**
 * Renders the application views for an authenticated user.
 * It acts as a router, switching between different containers
 * based on the `activeView` state.
 */
export function AuthenticatedApp() {
  const { activeView } = useAppState();

  switch (activeView) {
    case 'settings':
      return <SettingsContainer />;
    case 'studio':
    default:
      return <StudioContainer />;
  }
}
