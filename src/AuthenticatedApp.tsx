/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState, useAppDispatch } from './contexts/AppContext';
import { AppSidebar } from './components/AppSidebar';
import { AdminPanelContainer } from './components/containers/AdminPanelContainer';
import { AlertCircle, Info, XCircle } from 'lucide-react';

/**
 * A placeholder for the main studio view.
 */
const StudioView: React.FC = () => (
  <div className="p-8">
    <h1 className="text-3xl font-bold">Welcome to the Studio</h1>
    <p className="text-slate-600">Your creative workspace.</p>
  </div>
);

/**
 * The main component rendered when a user is authenticated.
 * It sets up the main layout with a sidebar and a content area,
 * and acts as a router to display the correct view based on the activeView state.
 */
export const AuthenticatedApp: React.FC = () => {
  const { activeView, infoMessage, errorMessage } = useAppState();
  const { setInfoMessage, setErrorMessage } = useAppDispatch();

  const renderActiveView = () => {
    switch (activeView) {
      case 'admin':
        return <AdminPanelContainer />;
      case 'studio':
      default:
        return <StudioView />;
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