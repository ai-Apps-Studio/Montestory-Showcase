/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { useAppState, useAppDispatch } from "@/contexts/AppContext";
import { useAuth } from '@/contexts/AuthContext';
import { Package2, LayoutDashboard, ShieldCheck, FolderKanban, PlusCircle } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/Select";

interface NavLinkProps {
  icon: React.ElementType;
  label: string;
  isActive: boolean;
  onClick: () => void;
}

const NavLink: React.FC<NavLinkProps> = ({ icon: Icon, label, isActive, onClick }) => {
  const activeClasses = 'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-50';
  const inactiveClasses = 'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-50 hover:bg-stone-100 dark:hover:bg-stone-800/50';

  return (
    <a
      href="#"
      onClick={(e) => {
        e.preventDefault();
        onClick();
      }}
      className={`flex items-center gap-3 rounded-lg px-3 py-2 transition-all text-sm font-medium ${isActive ? activeClasses : inactiveClasses}`}
    >
      <Icon className="h-4 w-4" />
      {label}
    </a>
  );
};

interface AppSidebarContentProps {
  onOpenCreateWorkspaceModal: () => void;
}

export function AppSidebarContent({ onOpenCreateWorkspaceModal }: AppSidebarContentProps) {
  const { activeView, workspaces, activeWorkspace, isLoadingWorkspaces } =
    useAppState();
  const dispatch = useAppDispatch();
  const { isAdmin } = useAuth();

  const handleWorkspaceChange = (workspaceId: string) => {
    if (workspaceId === "create-new") {
      onOpenCreateWorkspaceModal();
      return;
    }
    const workspace = workspaces.find((w) => w.id === workspaceId);
    if (workspace) {
      dispatch({ type: "SET_ACTIVE_WORKSPACE", payload: workspace });
    }
  };

  return (
    <div className="flex h-full max-h-screen flex-col">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <a href="/" className="flex items-center gap-2 font-semibold text-stone-900 dark:text-stone-50">
          <Package2 className="h-6 w-6 text-purple-600" />
          <span className="">Sparky Studio</span>
        </a>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
          <NavLink icon={LayoutDashboard} label="Studio" isActive={activeView === 'studio' || activeView === 'dashboard'} onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'studio' })} />
          {isAdmin && (<NavLink icon={ShieldCheck} label="Admin" isActive={activeView === 'admin'} onClick={() => dispatch({ type: 'SET_ACTIVE_VIEW', payload: 'admin' })} />)}
        </nav>
      </div>
      <div className="border-t p-4">
        <div className="flex items-center gap-2 text-sm font-semibold mb-2 text-stone-600 dark:text-stone-400">
          <FolderKanban className="h-4 w-4" />
          <span>Workspace</span>
        </div>
        <Select
          value={activeWorkspace?.id || ''}
          onValueChange={handleWorkspaceChange}
          disabled={isLoadingWorkspaces}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder={isLoadingWorkspaces ? "Loading..." : "Select workspace"} />
          </SelectTrigger>
          <SelectContent>
            {workspaces.map((workspace) => (
              <SelectItem key={workspace.id} value={workspace.id}>{workspace.name}</SelectItem>
            ))}
            {workspaces.length > 0 && <SelectSeparator />}
            <SelectItem value="create-new">
              <div className="flex items-center gap-2">
                <PlusCircle className="h-4 w-4" />
                <span>Create New Workspace</span>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

interface AppSidebarProps {
  onOpenCreateWorkspaceModal: () => void;
}

export function AppSidebar({ onOpenCreateWorkspaceModal }: AppSidebarProps) {
  return (
    <div className="hidden border-r bg-stone-100/40 dark:bg-stone-800/40 md:block">
      <AppSidebarContent onOpenCreateWorkspaceModal={onOpenCreateWorkspaceModal} />
    </div>
  );
}
        </div>
      </div>
    </>
  );
}