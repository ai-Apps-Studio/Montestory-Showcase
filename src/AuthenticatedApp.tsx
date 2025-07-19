/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { AppSidebar } from './components/AppSidebar';
import { ErrorBar } from './components/ErrorBar';
import { InfoBar } from './components/InfoBar';
import { useAppState, useAppDispatch } from './contexts/AppContext';
import { ActiveView, Project } from './types';
import { useProjectDeepLink } from './hooks/useProjectDeepLink';
import { AppRouter } from './components/AppRouter';

export function AuthenticatedApp() {
  const { infoMessage, errorMessage, isLoading } = useAppState();
  const {
    setCurrentProject,
    setActiveView,
    setInfoMessage,
    setErrorMessage,
  } = useAppDispatch();

  // Handle deep links to projects from URL
  useProjectDeepLink();

  const handleProjectSelect = useCallback((project: Project) => {
    setCurrentProject(project);
    setActiveView('workshop-editor');
  }, [setCurrentProject, setActiveView]);

  const handleViewChange = useCallback((view: ActiveView) => {
    setActiveView(view);
  }, [setActiveView]);

  const handleNewProject = useCallback(() => {
    setActiveView('create-project');
  }, [setActiveView]);

  const handleDismissInfo = useCallback(() => {
    setInfoMessage(null);
  }, [setInfoMessage]);

  const handleDismissError = useCallback(() => {
    setErrorMessage(null);
  }, [setErrorMessage]);

  return (
    <div className="flex h-screen bg-stone-100">
      <AppSidebar
        onViewChange={handleViewChange}
        onProjectSelect={handleProjectSelect}
        onNewProject={handleNewProject}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {infoMessage && <InfoBar message={infoMessage} onDismiss={handleDismissInfo} />}
        {errorMessage && <ErrorBar message={errorMessage} onDismiss={handleDismissError} />}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin text-purple-500" size={48} /></div> : <AppRouter onProjectCreated={handleProjectSelect} />}
        </div>
      </main>
    </div>
  );
}