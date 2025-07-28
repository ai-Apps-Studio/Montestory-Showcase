/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useState } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Contexts
import { useAuth } from '@/contexts/AuthContext';

// UI Components
import { FullPageSpinner, ViewSpinner } from './ui/Spinners';
import { ErrorBar } from './ui/ErrorBar';
import { InfoBar } from './ui/InfoBar';
import { ImageGalleryModal } from './modals/ImageGalleryModal';
import { CreateWorkspaceModal } from './ui/CreateWorkspaceModal';
import { Sidebar } from './layout/Sidebar';
import { AdminRoute } from './auth/AdminRoute';

// Lazy-loaded views
const Studio = React.lazy(() => import('./views/Studio').then(m => ({ default: m.Studio })));
const EditorView = React.lazy(() => import('./views/EditorView').then(m => ({ default: m.EditorView })));
const ProjectDetailView = React.lazy(() => import('./views/ProjectDetailView').then(m => ({ default: m.ProjectDetailView })));
const SettingsView = React.lazy(() => import('./views/SettingsView').then(m => ({ default: m.SettingsView })));
const PricingPageView = React.lazy(() => import('./views/PricingPageView').then(m => ({ default: m.PricingPageView })));
const TemplateDetailView = React.lazy(() => import('./views/TemplateDetailView').then(m => ({ default: m.TemplateDetailView })));
const ShowcaseView = React.lazy(() => import('./views/ShowcaseView').then(m => ({ default: m.ShowcaseView })));
const TaxonomiesManagerView = React.lazy(() => import('./views/TaxonomiesManagerView').then(m => ({ default: m.TaxonomiesManagerView })));
const WelcomeView = React.lazy(() => import('./views/WelcomeView').then(m => ({ default: m.WelcomeView })));
const UpgradeToPremiumView = React.lazy(() => import('./views/UpgradeToPremiumView').then(m => ({ default: m.UpgradeToPremiumView })));
const AdminView = React.lazy(() => import('./views/AdminView').then(m => ({ default: m.AdminView })));
const LoginView = React.lazy(() => import('./views/LoginView'));

function AuthenticatedAppLayout() {
    // In a real app, this error state would likely be managed by a global context (e.g., AppContext)
    const [globalError, setGlobalError] = useState<string | null>(
        'This is a sample global error. It can be dismissed.'
    );
    const [globalInfo, setGlobalInfo] = useState<string | null>(
        'Welcome to Sparky Studio! This is an informational message.'
    );
    const [isGalleryOpen, setIsGalleryOpen] = useState(false);
    const [isCreateWorkspaceModalOpen, setCreateWorkspaceModalOpen] = useState(false);

    // Mock data for the gallery
    const mockImages = Array.from({ length: 12 }, (_, i) => ({
        id: `${i + 1}`,
        url: `https://picsum.photos/seed/${i + 1}/400/300`,
        alt: `Sample image ${i + 1}`,
    }));

    const handleImageSelect = (imageUrl: string) => {
        console.log(`Image selected: ${imageUrl}`);
        // In a real app, you would use this URL to update a component's state
        alert(`You selected: ${imageUrl}`);
        setIsGalleryOpen(false);
    };

    return (
        <div className="flex h-screen bg-stone-100 dark:bg-stone-900">
            <Sidebar onOpenCreateWorkspaceModal={() => setCreateWorkspaceModalOpen(true)} />
            <main className="flex-1 overflow-y-auto p-6">
                {/* Demo button to open the gallery */}
                <div className="mb-4">
                    <button
                        onClick={() => setIsGalleryOpen(true)}
                        className="rounded bg-purple-600 px-4 py-2 text-white hover:bg-purple-700"
                    >Open Image Gallery</button>
                </div>
                {globalError && (
                    <div className="mb-4">
                        <ErrorBar message={globalError} onDismiss={() => setGlobalError(null)} />
                    </div>
                )}
                {globalInfo && (
                    <div className="mb-4">
                        <InfoBar message={globalInfo} onDismiss={() => setGlobalInfo(null)} />
                    </div>
                )}
                <Suspense fallback={<ViewSpinner />}>
                    <Outlet />
                </Suspense>
            </main>
            <ImageGalleryModal
                isOpen={isGalleryOpen}
                onClose={() => setIsGalleryOpen(false)}
                onSelectImage={handleImageSelect}
                images={mockImages}
            />
            <CreateWorkspaceModal
                isOpen={isCreateWorkspaceModalOpen}
                onOpenChange={setCreateWorkspaceModalOpen}
            />
        </div>
    );
}

// --- Main Application Router ---

export function AppRouter() {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return <FullPageSpinner />;
  }

  return (
    <Routes>
      {currentUser ? (
        <Route path="/*" element={<AuthenticatedAppLayout />}>
          <Route index element={<Navigate to="/studio" replace />} />
          <Route path="studio" element={<Studio />} />
          <Route path="editor" element={<EditorView />} />
          <Route path="project/:projectId" element={<ProjectDetailView />} />
          <Route path="showcase" element={<ShowcaseView />} />
          <Route path="template/:templateId" element={<TemplateDetailView />} />
          <Route path="taxonomies/:taxonomyType" element={<TaxonomiesManagerView />} />
          <Route path="settings" element={<SettingsView />} />
          <Route path="pricing" element={<PricingPageView />} />
          <Route path="upgrade" element={<UpgradeToPremiumView />} />
          <Route path="admin" element={<AdminRoute />}>
            <Route index element={<AdminView />} />
          </Route>
          <Route path="*" element={<Navigate to="/studio" replace />} />
        </Route>
      ) : (
        <>
          <Route path="/welcome" element={<Suspense fallback={<FullPageSpinner />}><WelcomeView /></Suspense>} />
          <Route path="/login" element={<Suspense fallback={<FullPageSpinner />}><LoginView /></Suspense>} />
          <Route path="*" element={<Navigate to="/welcome" replace />} />
        </>
      )}
    </Routes>
  );
}