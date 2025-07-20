/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState } from '../contexts/AppContext';
import { StudioView } from './StudioView';
import { AdminView } from './AdminView';
import { WorkshopEditor } from './WorkshopEditor';
import { Project } from '../types';

interface AppRouterProps {
  onProjectCreated: (project: Project) => void;
}

export function AppRouter({ onProjectCreated }: AppRouterProps) {
  const { activeView, currentProject } = useAppState();

  switch (activeView) {
    case 'studio':
      return <StudioView />;

    case 'admin':
      return <AdminView />;

    case 'workshop-editor':
      if (currentProject) {
        return <WorkshopEditor project={currentProject} />;
      }
      return <div>Please select a project to edit.</div>;

    default:
      // 'studio' este acum pagina principală implicită pentru utilizatorii autentificați.
      return <StudioView />;
  }
}