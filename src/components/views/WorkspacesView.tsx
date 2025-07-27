/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Loader2, PlusCircle, CheckCircle } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import type { UserWorkspace } from '../types';

export const WorkspacesView: React.FC<{
    userWorkspaces: UserWorkspace[];
    isLoadingWorkspaces: boolean;
    setShowCreateWorkspaceModal: (show: boolean) => void;
}> = ({ userWorkspaces, isLoadingWorkspaces, setShowCreateWorkspaceModal }) => {
    const { activeWorkspace, setActiveWorkspace } = useAppContext();
    return (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-purple-700 mb-6">Your Workspaces</h2>
       <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-6 flex items-center gap-1.5">
          <PlusCircle size={16}/> Create New Workspace
      </button>
      {isLoadingWorkspaces && <Loader2 className="animate-spin text-purple-500 mb-4" />}
      <div className="space-y-4">
        {userWorkspaces.map(ws => (
          <div key={ws.id} 
               className={`p-4 rounded-lg border cursor-pointer transition-all ${activeWorkspace?.id === ws.id ? 'bg-purple-100 border-purple-500 shadow-md' : 'bg-white border-stone-200 hover:border-purple-300'}`}
               onClick={() => setActiveWorkspace(ws)}>
            <h3 className={`font-semibold ${activeWorkspace?.id === ws.id ? 'text-purple-700' : 'text-stone-800'}`}>{ws.workspace_name}</h3>
            <p className="text-xs text-stone-500">Owner: {ws.user_email || ws.owner_user_id.substring(0,10)}...</p>
            {activeWorkspace?.id === ws.id && <CheckCircle size={18} className="text-purple-600 inline-block ml-2"/>}
          </div>
        ))}
        {userWorkspaces.length === 0 && !isLoadingWorkspaces && <p>No workspaces found. Create one to get started!</p>}
      </div>
    </div>
    );
};
