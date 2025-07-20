/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AdminPanel } from './AdminPanel';
import { SeederControlPanel } from './SeederControlPanel';
import { useAuth } from '../contexts/AuthContext';

export function AdminView() {
  const { idTokenResult } = useAuth();
  const isAdmin = idTokenResult?.claims.admin;

  if (!isAdmin) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="mt-2 text-gray-600">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto space-y-8">
      <AdminPanel />
      <SeederControlPanel />
    </div>
  );
}