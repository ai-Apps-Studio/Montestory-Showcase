/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LogOut, PanelLeft } from 'lucide-react';
import { AppSidebar } from '@/components/ui/AppSidebar';
import { StudioView } from '@/components/ui/StudioView';
import { AdminView } from '@/components/ui/AdminView';
import { useAppState } from '@/contexts/AppContext';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/Button';

/**
 * Randează layout-ul principal al aplicației pentru un utilizator autentificat.
 * Folosește un layout modern, "mobile-first", cu o bară laterală pentru navigație
 * și o zonă de conținut principal pentru a afișa vizualizarea activă.
 */
export function AuthenticatedApp() {
  const { activeView } = useAppState();
  const { isAdmin, currentUser, logout } = useAuth();
  const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeView) {
      case 'admin':
        return isAdmin ? <AdminView /> : <StudioView />;
      case 'studio':
      default:
        return <StudioView />;
    }
  };
  
  return (
    <div className="grid min-h-screen w-full md:grid-cols-[220px_1fr] lg:grid-cols-[280px_1fr]">
      <div className={`border-r bg-muted/40 ${isMobileMenuOpen ? 'block fixed inset-y-0 left-0 z-20 w-[220px] bg-white dark:bg-stone-950' : 'hidden'} md:block md:static md:z-auto`}>
        <AppSidebar />
      </div>
      <div className="flex flex-col">
        <header className="flex h-14 items-center gap-4 border-b bg-muted/40 px-4 lg:h-[60px] lg:px-6">
          <Button variant="outline" size="icon" className="shrink-0 md:hidden" onClick={() => setMobileMenuOpen(!isMobileMenuOpen)}><PanelLeft className="h-5 w-5" /><span className="sr-only">Toggle navigation menu</span></Button>
          <div className="w-full flex-1 text-right"><span className="text-sm mr-4">Welcome, {currentUser?.displayName || currentUser?.email}</span><Button variant="outline" size="icon" onClick={logout}><LogOut className="h-5 w-5" /></Button></div>
        </header>
        <main className="flex-1 overflow-y-auto">{renderActiveView()}</main>
      </div>
    </div>
  );
}
