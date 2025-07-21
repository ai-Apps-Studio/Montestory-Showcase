/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AuthenticatedLayout } from '../layout/AuthenticatedLayout';

/**
 * Container for the user settings page.
 */
export function SettingsContainer() {
  return (
    <AuthenticatedLayout>
      <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
      <p className="mt-4 text-gray-600">Manage your account settings here.</p>
    </AuthenticatedLayout>
  );
}