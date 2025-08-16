/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Sheet, SheetContent, SheetTrigger } from 'packages/studio/src/components/ui/Sheet';
import { LogOut, Menu } from 'lucide-react';
import { AppSidebarContent } from '@/components/ui/AppSidebar';

interface AppHeaderProps {
  onOpenCreateWorkspaceModal: () => void;
}

export function AppHeader({ onOpenCreateWorkspaceModal }: AppHeaderProps) {
  const { activeWorkspace } = useAppState();
  const { currentUser, logout } = useAuth();

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-stone-100/40 px-4 dark:bg-stone-800/40 lg:h-[60px] lg:px-6">
      <div className="md:hidden">
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="icon">
              <Menu className="h-5 w-5" />
              <span className="sr-only">Toggle navigation menu</span>
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="flex flex-col p-0">
            <AppSidebarContent onOpenCreateWorkspaceModal={onOpenCreateWorkspaceModal} />
          </SheetContent>
        </Sheet>
      </div>
      <div className="w-full flex-1 text-right">
        {activeWorkspace && <span className="text-sm text-muted-foreground hidden sm:inline mr-4">
          Workspace: {activeWorkspace.name}
        </span>}
        <span className="text-sm mr-4">Welcome, {currentUser?.displayName || currentUser?.email}</span>
        <Button variant="outline" size="icon" onClick={logout}><LogOut className="h-5 w-5" /><span className="sr-only">Logout</span></Button>
      </div>
    </header>
  );
}

