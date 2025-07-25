/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppState, useAppDispatch } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import {
  Package2,
  LayoutDashboard,
  ShieldCheck,
  FolderKanban,
  PlusCircle,
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select';
import { cn } from '@/lib/utils';

interface AppSidebarContentProps {
  onOpenCreateWorkspaceModal: () => void;
}

export function AppSidebarContent({
  onOpenCreateWorkspaceModal,
}: AppSidebarContentProps) {
  const { workspaces, activeWorkspace, isLoadingWorkspaces } = useAppState();
  const dispatch = useAppDispatch();
  const { isAdmin } = useAuth();
  const location = useLocation();

  const handleWorkspaceChange = (workspaceId: string) => {
    if (workspaceId === 'create-new') {
      onOpenCreateWorkspaceModal();
      return;
    }
    const workspace = workspaces.find((w) => w.id === workspaceId);
    if (workspace) {
      dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: workspace });
    }
  };

  const isLinkActive = (path: string) => {
    if (path === '/studio') {
      // Studio is active for its own route and any project detail pages
      return (
        location.pathname.startsWith('/studio') ||
        location.pathname.startsWith('/project')
      );
    }
    return location.pathname.startsWith(path);
  };

  const linkClasses =
    'flex items-center gap-3 rounded-lg px-3 py-2 transition-all text-sm font-medium';
  const activeClasses =
    'bg-stone-200 dark:bg-stone-800 text-stone-900 dark:text-stone-50';
  const inactiveClasses =
    'text-stone-500 dark:text-stone-400 hover:text-stone-900 dark:hover:text-stone-50 hover:bg-stone-100 dark:hover:bg-stone-800/50';

  return (
    <div className="flex h-full max-h-screen flex-col">
      <div className="flex h-14 items-center border-b px-4 lg:h-[60px] lg:px-6">
        <Link
          to="/studio"
          className="flex items-center gap-2 font-semibold text-stone-900 dark:text-stone-50"
        >
          <Package2 className="h-6 w-6 text-purple-600" />
          <span className="">Sparky Studio</span>
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto py-2">
        <nav className="grid items-start px-2 text-sm font-medium lg:px-4">
          <Link
            to="/studio"
            className={cn(
              linkClasses,
              isLinkActive('/studio') ? activeClasses : inactiveClasses
            )}
          >
            <LayoutDashboard className="h-4 w-4" />
            Studio
          </Link>
          {isAdmin && (
            <Link
              to="/admin"
              className={cn(
                linkClasses,
                isLinkActive('/admin') ? activeClasses : inactiveClasses
              )}
            >
              <ShieldCheck className="h-4 w-4" />
              Admin
            </Link>
          )}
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
            <SelectValue
              placeholder={
                isLoadingWorkspaces ? 'Loading...' : 'Select workspace'
              }
            />
          </SelectTrigger>
          <SelectContent>
            {workspaces.map((workspace) => (
              <SelectItem key={workspace.id} value={workspace.id}>
                {workspace.name}
              </SelectItem>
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
      <AppSidebarContent
        onOpenCreateWorkspaceModal={onOpenCreateWorkspaceModal}
      />
    </div>
  );
}
