/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { Studio } from '@/components/views/Studio';
import { AdminView } from '@/components/views/AdminView';
import { ProjectDetailView } from '@/components/views/ProjectDetailView';

export function MainContent() {
  const { isAdmin } = useAuth();

  return (
    <main className="flex-1 overflow-auto p-4 lg:p-6">
      <Routes>
        <Route path="/studio" element={<Studio />} />
        {isAdmin && <Route path="/admin" element={<AdminView />} />}
        <Route path="/project/:projectId" element={<ProjectDetailView />} />
        <Route path="*" element={<Navigate to="/studio" replace />} />
      </Routes>
    </main>
  );
}

