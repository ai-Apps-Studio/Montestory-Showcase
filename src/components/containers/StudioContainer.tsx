/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AuthenticatedLayout } from '../layout/AuthenticatedLayout';

/**
 * The main container for the "studio" view, which is the primary
 * dashboard for logged-in users.
 */
export function StudioContainer() {
  return (
    <AuthenticatedLayout>
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800">Welcome to the Studio!</h1>
        <p className="mt-4 text-gray-600">This is your authenticated dashboard. You can start building amazing things here.</p>
      </div>
    </AuthenticatedLayout>
  );
}