/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sidebar } from '@/components/layout/Sidebar';
import { CreateWorkspaceModal } from '@/components/modals/CreateWorkspaceModal';
import { AppHeader } from '@/components/layout/AppHeader';
import { MainContent } from '@/components/layout/MainContent';

/**
 * Randează layout-ul principal al aplicației pentru un utilizator autentificat.
 * Folosește un layout modern, "mobile-first", cu o bară laterală pentru navigație
 * și o zonă de conținut principal pentru a afișa vizualizarea activă.
 */
export function AuthenticatedApp() {
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  const handleOpenCreateWorkspaceModal = () => {
    setCreateModalOpen(true);
  };

  return (
    <>
      <CreateWorkspaceModal
        isOpen={isCreateModalOpen}
        onOpenChange={setCreateModalOpen}
      />
      <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
        <Sidebar onOpenCreateWorkspaceModal={handleOpenCreateWorkspaceModal} />
        <div className="flex flex-col">
          <AppHeader onOpenCreateWorkspaceModal={handleOpenCreateWorkspaceModal} />
          <MainContent />
        </div>
      </div>
    </>
  );
}
