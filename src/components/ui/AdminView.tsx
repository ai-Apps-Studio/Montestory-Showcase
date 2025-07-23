/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AdminPanel } from './AdminPanel';
import { SeederControlPanel } from './SeederControlPanel';
import { ProjectsManagementPanel } from './ProjectsManagementPanel';
import { useAuth } from '../../contexts/AuthContext';

export function AdminView() {
  const { isAdmin } = useAuth();

  if (!isAdmin) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-2xl font-bold text-red-600">Access Denied</h1>
        <p className="mt-2 text-gray-600">You do not have permission to view this page.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-4 sm:p-6 lg:p-8 h-full overflow-y-auto">
      <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-8">Admin Dashboard</h1>
      <div className="space-y-12">
        <ProjectsManagementPanel />
        <AdminPanel />
        <SeederControlPanel />
      </div>
    </div>
  );
}