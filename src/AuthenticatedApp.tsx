/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppSidebar } from '@/components/ui/AppSidebar';
import { StudioView } from '@/components/ui/StudioView';
import { AdminView } from '@/components/ui/AdminView';
import { useAppState } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';

/**
 * Randează layout-ul principal al aplicației pentru un utilizator autentificat.
 * Folosește o bară laterală pentru navigație și o zonă de conținut principal
 * pentru a afișa vizualizarea activă (ex: Studio sau panoul de Admin).
 */
export function AuthenticatedApp() {
  const { activeView } = useAppState();
  const { isAdmin } = useAuth();

  const renderActiveView = () => {
    switch (activeView) {
      case 'admin':
        // Ne asigurăm că doar utilizatorii admin pot accesa vizualizarea de administrare.
        // Link-ul din sidebar este deja ascuns, dar aceasta adaugă un strat de protecție.
        return isAdmin ? <AdminView /> : <StudioView />;
      case 'studio':
      default:
        return <StudioView />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <aside className="w-64 flex-shrink-0 hidden md:block">
        <AppSidebar />
      </aside>
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Componenta randată va gestiona propriul scroll intern */}
        {renderActiveView()}
      </main>
    </div>
  );
}
