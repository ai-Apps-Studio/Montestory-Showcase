/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { PlusCircle, Settings, LayoutDashboard, Rocket, Library, Tag, FolderKanban } from 'lucide-react';
import { ProjectList } from './ProjectList';
import { Project, ActiveView } from '../types';

interface AppSidebarProps {
  onViewChange: (view: ActiveView) => void;
  onProjectSelect: (project: Project) => void;
  onNewProject: () => void;
}

const AppSidebarComponent = ({ onViewChange, onProjectSelect, onNewProject }: AppSidebarProps) => {
  return (
    <aside className="w-64 bg-stone-800 text-stone-200 flex flex-col p-4 space-y-4">
      {/* ... existing component code ... */}
    </aside>
  );
};

export const AppSidebar = memo(AppSidebarComponent);