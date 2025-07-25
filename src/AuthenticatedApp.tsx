/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAppState } from './contexts/AppContext';
import { Studio } from '@/components/views/Studio';
import { AdminView } from '@/components/views/AdminView';
import { ProjectDetailView } from '@/components/views/ProjectDetailView';
import { AppSidebar, AppSidebarContent } from './components/ui/AppSidebar';
import { Button } from './components/ui/Button';
import { Sheet, SheetContent, SheetTrigger } from './components/ui/Sheet';
import { LogOut, Menu } from 'lucide-react';
import { CreateWorkspaceModal } from './components/ui/CreateWorkspaceModal';
import { useAuth } from './contexts/AuthContext';

/**
 * Randează layout-ul principal al aplicației pentru un utilizator autentificat.
 * Folosește un layout modern, "mobile-first", cu o bară laterală pentru navigație
 * și o zonă de conținut principal pentru a afișa vizualizarea activă.
 */
export function AuthenticatedApp() {
  const { activeWorkspace } = useAppState();
  const { isAdmin, currentUser, logout } = useAuth();
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  return (
    <>
      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
      />
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <AppSidebar onOpenCreateWorkspaceModal={() => setCreateModalOpen(true)} />
        <div className="flex flex-col">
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
                  <AppSidebarContent onOpenCreateWorkspaceModal={() => setCreateModalOpen(true)} />
                </SheetContent>
              </Sheet>
            </div>
            <div className="w-full flex-1 text-right">
              {activeWorkspace && <span className="text-sm text-muted-foreground hidden sm:inline mr-4">
                Workspace: {activeWorkspace.name}
              </span>}
              <span className="text-sm mr-4">
                Welcome, {currentUser?.displayName || currentUser?.email}
              </span>
              <Button variant="outline" size="icon" onClick={logout}>
                <LogOut className="h-5 w-5" />
                <span className="sr-only">Logout</span>
              </Button>
            </div>
          </header>
          <main className="flex-1 overflow-auto p-4 lg:p-6">
            <Routes>
              <Route path="/studio" element={<Studio />} />
              {isAdmin && <Route path="/admin" element={<AdminView />} />}
              <Route path="/project/:projectId" element={<ProjectDetailView />} />
              <Route path="*" element={<Navigate to="/studio" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </>
  );
}
