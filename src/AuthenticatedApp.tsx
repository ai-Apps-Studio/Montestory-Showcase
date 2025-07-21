/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState, useAppDispatch } from './contexts/AppContext';
import { AppSidebar } from './components/AppSidebar';
import { AdminPanelContainer } from './components/containers/AdminPanelContainer';
import { ProjectListContainer } from './components/containers/ProjectListContainer';
import { CreateProjectContainer } from './components/containers/CreateProjectContainer';
import { WorkshopEditorContainer } from './components/containers/WorkshopEditorContainer';
import { AlertCircle, Info, XCircle } from 'lucide-react';

/**
 * The main component rendered when a user is authenticated.
 * It sets up the main layout with a sidebar and a content area,
 * and acts as a router to display the correct view based on the activeView state.
 */
export const AuthenticatedApp: React.FC = () => {
  const { activeView, activeProjectId, infoMessage, errorMessage } = useAppState();
  const { setInfoMessage, setErrorMessage } = useAppDispatch();

  const renderActiveView = () => {
    switch (activeView) {
      case 'admin':
        return <AdminPanelContainer />;
      case 'create-project':
        return <CreateProjectContainer />;
      case 'workshop-editor':
        // Ensure we have a project ID before rendering the editor, otherwise show the project list.
        return activeProjectId ? <WorkshopEditorContainer projectId={activeProjectId} /> : <div className="p-4 sm:p-6 lg:p-8"><ProjectListContainer /></div>;
      case 'studio':
      default:
        return <div className="p-4 sm:p-6 lg:p-8"><ProjectListContainer /></div>;
    }
  };

  return (
    <div className="flex h-screen bg-slate-100">
      <AppSidebar />
      <main className="flex-1 overflow-y-auto">
        {infoMessage && <div role="status" className="m-4 p-3 bg-sky-100 border border-sky-400 text-sky-700 rounded-md flex items-center gap-2"><Info size={20}/>{infoMessage} <button onClick={()=>setInfoMessage(null)} className="ml-auto"><XCircle size={18}/></button></div>}
        {errorMessage && <div role="alert" className="m-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-md flex items-center gap-2"><AlertCircle size={20}/>{errorMessage} <button onClick={()=>setErrorMessage(null)} className="ml-auto"><XCircle size={18}/></button></div>}
        {renderActiveView()}
      </main>
    </div>
  );
};