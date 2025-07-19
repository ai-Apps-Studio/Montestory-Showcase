/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import { AppProvider, useAppContext } from './src/contexts/AppContext';
import { AuthProvider, useAuth } from './src/contexts/AuthContext';
import { AppSidebar } from './src/components/AppSidebar';
import { WorkshopEditorView } from './src/views/WorkshopEditorView';
import { DashboardView } from './src/views/DashboardView';
import { ProjectPreviewView } from './src/views/ProjectPreviewView';
import { TemplateDetailView } from './src/views/TemplateDetailView';
import { CreateProjectView } from './src/views/CreateProjectView';
import { ShowcaseView } from './src/views/ShowcaseView';
import { GlobalSettingsView } from './src/views/GlobalSettingsView';
import { TaxonomiesManagerView } from './src/views/TaxonomiesManagerView';
import { WorkspacesView } from './src/views/WorkspacesView';
import { Login } from './src/components/Login';
import { SignUp } from './src/components/SignUp';
import { InfoBar } from './src/components/InfoBar';
import { GeminiCanvasView } from './src/views/GeminiCanvasView';
import { ErrorBar } from './src/components/ErrorBar';
import { Project, ActiveView, Template } from './src/types';
import { Loader2 } from 'lucide-react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from './src/firebase';

function AIPlayLearnStudioApp() {
  const {
    currentProject,
    setCurrentProject,
    currentTemplate,
    setCurrentTemplate,
    activeView,
    setActiveView,
    infoMessage,
    setInfoMessage,
    errorMessage,
    setErrorMessage,
    isLoading,
    setIsLoading,
  } = useAppContext();

  const handleProjectSelect = useCallback((project: Project) => {
    setCurrentProject(project);
    setActiveView('workshop-editor');
  }, [setCurrentProject, setActiveView]);

  // Handle direct links to projects
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const projectId = urlParams.get('projectId');
    if (projectId && !currentProject) {
      setIsLoading(true);
      const projectRef = doc(db, 'projects', projectId);
      getDoc(projectRef).then(docSnap => {
        if (docSnap.exists()) {
          handleProjectSelect({ id: docSnap.id, ...docSnap.data() } as Project);
        } else {
          setErrorMessage("Project from link not found.");
        }
      }).finally(() => setIsLoading(false));
    }
  }, [currentProject, handleProjectSelect, setErrorMessage, setIsLoading]);

  const handleViewChange = (view: ActiveView) => {
    setActiveView(view);
  };

  const handleViewChange = (view: ActiveView) => {
    setActiveView(view);
  };

  const renderActiveView = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardView />;
      case 'create-project':
        return <CreateProjectView onProjectCreated={handleProjectSelect} />;
      case 'workshop-editor': // This view now represents the main creative interface
        return <GeminiCanvasView />;
      case 'project-preview':
        if (currentProject) return <ProjectPreviewView project={currentProject} />;
        return <DashboardView />; // Fallback
      case 'showcase':
        return <ShowcaseView />;
      case 'template-detail':
        if (currentTemplate) return <TemplateDetailView />;
        return <ShowcaseView />; // Fallback to showcase list
      case 'settings':
        return <GlobalSettingsView />;
      case 'taxonomies':
        return <TaxonomiesManagerView />;
      case 'workspaces':
        return <WorkspacesView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-stone-100">
      <AppSidebar
        onViewChange={handleViewChange}
        onProjectSelect={handleProjectSelect}
        onNewProject={() => setActiveView('create-project')}
      />
      <main className="flex-1 flex flex-col overflow-hidden">
        {infoMessage && <InfoBar message={infoMessage} onDismiss={() => setInfoMessage(null)} />}
        {errorMessage && <ErrorBar message={errorMessage} onDismiss={() => setErrorMessage(null)} />}
        <div className="flex-1 overflow-y-auto">
          {isLoading ? <div className="flex justify-center items-center h-full"><Loader2 className="animate-spin text-purple-500" size={48} /></div> : renderActiveView()}
        </div>
      </main>
    </div>
  );
}

function App() {
  const { currentUser, isLoading: isAuthLoading } = useAuth();
  const [activeView, setActiveView] = useState<ActiveView>('login');

  useEffect(() => {
    if (currentUser) {
      setActiveView('dashboard');
    } else {
      setActiveView('login');
    }
  }, [currentUser]);

  if (isAuthLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <Loader2 size={48} className="animate-spin text-purple-600" />
      </div>
    );
  }

  if (!currentUser) {
    if (activeView === 'signup') {
      return <SignUp setActiveView={setActiveView} setAppInfoMessage={() => {}} />;
    }
    return <Login setActiveView={setActiveView} />;
  }

  return (
    <AppProvider>
      <AIPlayLearnStudioApp />
    </AppProvider>
  );
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element');
const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>
);