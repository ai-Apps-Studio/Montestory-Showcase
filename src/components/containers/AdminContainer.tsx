/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { ProjectsManagementPanel } from '../admin/ProjectsManagementPanel';

/**
 * A container component that renders the admin-only views.
 */
export function AdminContainer() {
  return (
    <div className="container mx-auto p-4 sm:p-6">
        <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-200 mb-6">Admin Dashboard</h1>
        <ProjectsManagementPanel />
    </div>
  );
}