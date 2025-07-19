/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { useAppState } from '../contexts/AppContext';
import { Project } from '../types';
import { CreateProjectView } from '../views/CreateProjectView';
import { WelcomeView } from '../views/WelcomeView';
import { DashboardView } from '../views/DashboardView';
import { GeminiCanvasView } from '../views/GeminiCanvasView';
import { GlobalSettingsView } from '../views/GlobalSettingsView';
import { ProjectPreviewView } from '../views/ProjectPreviewView';
import { ShowcaseView } from '../views/ShowcaseView';
import { TaxonomiesManagerView } from '../views/TaxonomiesManagerView';
import { TemplateDetailView } from '../views/TemplateDetailView';
import { WorkspacesView } from '../views/WorkspacesView';

interface AppRouterProps {
  onProjectCreated: (project: Project) => void;
}

/**
 * Renders the active view based on the `activeView` state from AppContext.
 */
const AppRouterComponent = ({ onProjectCreated }: AppRouterProps) => {
  const { activeView, currentProject, currentTemplate } = useAppState();

  switch (activeView) {
    case 'welcome':
      return <WelcomeView />;
    case 'dashboard':
      return <DashboardView />;
    case 'create-project':
      return <CreateProjectView onProjectCreated={onProjectCreated} />;
    case 'workshop-editor': // This view now represents the main creative interface
      return <GeminiCanvasView />;
    case 'project-preview':
      if (currentProject) {
        return <ProjectPreviewView project={currentProject} />;
      }
      return <DashboardView />; // Fallback
    case 'showcase':
      return <ShowcaseView />;
    case 'template-detail':
      if (currentTemplate) {
        return <TemplateDetailView />;
      }
      return <ShowcaseView />; // Fallback to showcase list
    case 'settings':
      return <GlobalSettingsView />;
    case 'taxonomies':
      return <TaxonomiesManagerView />;
    case 'workspaces':
      return <WorkspacesView />;
    default:
      // The login/signup views are handled in the top-level App component.
      // This router only deals with authenticated views.
      if (activeView === 'login' || activeView === 'signup') {
        return null;
      }
      // Fallback to the dashboard for any other unknown view.
      return <DashboardView />;
  }
};

export const AppRouter = memo(AppRouterComponent);