/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppSidebar } from '@/components/ui/AppSidebar';
import { CreateWorkspaceModal } from '@/components/ui/CreateWorkspaceModal';
import { AppHeader } from '@/components/layout/AppHeader.tsx';
import { MainContent } from '@/components/layout/MainContent.tsx';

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
        <AppSidebar onOpenCreateWorkspaceModal={handleOpenCreateWorkspaceModal} />
        <div className="flex flex-col">
          <AppHeader onOpenCreateWorkspaceModal={handleOpenCreateWorkspaceModal} />
          <MainContent />
        </div>
      </div>
    </>
  );
}
