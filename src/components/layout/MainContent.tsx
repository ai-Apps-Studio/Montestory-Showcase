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
import { EditorView } from '@/components/views/EditorView';


export function MainContent() {
  const { isAdmin } = useAuth();

  return (
    <main className="flex-1 overflow-auto bg-white dark:bg-stone-900">
      <Routes>
      <Route path="/studio" element={<div className="p-4 lg:p-6"><Studio /></div>} />
        {isAdmin && <Route path="/admin" element={<div className="p-4 lg:p-6"><AdminView /></div>} />}
        <Route path="/editor" element={<EditorView />} />
        <Route path="/project/:projectId" element={<div className="p-4 lg:p-6"><ProjectDetailView /></div>} />
        <Route path="*" element={<Navigate to="/studio" replace />} />
      </Routes>
    </main>
  );
}

