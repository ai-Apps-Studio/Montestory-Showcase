/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { Routes, Route, Navigate, Outlet } from 'react-router-dom';

// Contexts & Hooks
import { useAuth } from '@/contexts/AuthContext';
import { useAppState, useAppDispatch } from '@/hooks/useAppContext';

// Layout & UI Components
import { FullPageSpinner, ViewSpinner } from './ui/Spinners';
import { CreateWorkspaceModal } from '../../../shared/components/ui/CreateWorkspaceModal';
import { Sidebar } from './layout/Sidebar';
import { PublicLayout } from './layout/PublicLayout';
import { AdminRoute } from './auth/AdminRoute';

// Lazy-loaded views for the authenticated app
const Studio = React.lazy(() => import('./views/Studio').then(m => ({ default: m.Studio })));
const EditorView = React.lazy(() => import('./views/EditorView').then(m => ({ default: m.EditorView })));
const ProjectDetailView = React.lazy(() => import('./views/ProjectDetailView').then(m => ({ default: m.ProjectDetailView })));
const SettingsView = React.lazy(() => import('./views/SettingsView').then(m => ({ default: m.SettingsView })));
const TemplateDetailView = React.lazy(() => import('./views/TemplateDetailView').then(m => ({ default: m.TemplateDetailView })));
const TaxonomiesManagerView = React.lazy(() => import('./views/TaxonomiesManagerView').then(m => ({ default: m.TaxonomiesManagerView })));
const UpgradeToPremiumView = React.lazy(() => import('./views/UpgradeToPremiumView').then(m => ({ default: m.UpgradeToPremiumView })));
const AdminView = React.lazy(() => import('./views/AdminView').then(m => ({ default: m.AdminView })));

// Lazy-loaded views for the public-facing site
const LandingPage = React.lazy(() => import('../../../shared/components/ui/LandingPage').then(m => ({ default: m.LandingPage })));
const LoginView = React.lazy(() => import('./views/LoginView'));
const PricingPageView = React.lazy(() => import('./views/PricingPageView').then(m => ({ default: m.PricingPageView })));
const ShowcaseView = React.lazy(() => import('./views/ShowcaseView').then(m => ({ default: m.ShowcaseView })));
const SupportChatView = React.lazy(() => import('@/pages/public/tools/SupportChatView').then(m => ({ default: m.SupportChatView })));
const TermsView = React.lazy(() => import('./views/TermsView'));
const PrivacyView = React.lazy(() => import('./views/PrivacyView'));
const DocsView = React.lazy(() => import('./views/DocsView'));

/**
 * Layout for the main authenticated application.
 * It includes the sidebar and the main content area.
 */
function AuthenticatedAppLayout() {
    const { isCreateWorkspaceModalOpen } = useAppState();
    const dispatch = useAppDispatch();

    return (
        <div className="flex h-screen bg-stone-100 dark:bg-stone-900">
            <Sidebar onOpenCreateWorkspaceModal={() => dispatch({ type: 'SET_CREATE_WORKSPACE_MODAL_OPEN', payload: true })} />
            <main className="flex-1 overflow-y-auto p-6">
                <Suspense fallback={<ViewSpinner />}>
                    <Outlet />
                </Suspense>
            </main>
            <CreateWorkspaceModal
                isOpen={isCreateWorkspaceModalOpen}
                onOpenChange={(isOpen) => dispatch({ type: 'SET_CREATE_WORKSPACE_MODAL_OPEN', payload: isOpen })}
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
            // --- Authenticated Routes ---
            <Route path="/*" element={<AuthenticatedAppLayout />}>
                <Route index element={<Navigate to="/studio" replace />} />
                <Route path="studio" element={<Studio />} />
                <Route path="editor/:projectId" element={<EditorView />} />
                <Route path="project/:projectId" element={<ProjectDetailView />} />
                <Route path="template/:templateId" element={<TemplateDetailView />} />
                <Route path="taxonomies/:taxonomyType" element={<TaxonomiesManagerView />} />
                <Route path="settings" element={<SettingsView />} />
                <Route path="upgrade" element={<UpgradeToPremiumView />} />
                <Route path="admin" element={<AdminRoute />}>
                    <Route index element={<AdminView />} />
                </Route>
                {/* Public pages that are also accessible when logged in, but outside the main sidebar layout */}
                <Route path="pricing" element={<PublicLayout><PricingPageView /></PublicLayout>} />
                <Route path="showcase" element={<PublicLayout><ShowcaseView /></PublicLayout>} />
                <Route path="*" element={<Navigate to="/studio" replace />} />
            </Route>
        ) : (
            // --- Public Routes ---
            <>
                {/* Standalone pages with their own layouts */}
                <Route path="/welcome" element={<LandingPage />} />
                <Route path="/login" element={<LoginView />} />

                {/* Other public pages use the PublicLayout */}
                <Route path="/" element={<PublicLayout />}>
                    <Route index element={<Navigate to="/welcome" replace />} />
                    <Route path="pricing" element={<PricingPageView />} />
                    <Route path="showcase" element={<ShowcaseView />} />
                    <Route path="docs" element={<DocsView />} />
                    <Route path="terms" element={<TermsView />} />
                    <Route path="privacy" element={<PrivacyView />} />
                </Route>
                <Route path="*" element={<Navigate to="/welcome" replace />} />
            </>
        )}
        {/* This route is accessible to both authenticated and unauthenticated users, outside any specific layout */}
        <Route path="/support/chat" element={<Suspense fallback={<FullPageSpinner />}><SupportChatView /></Suspense>} />
    </Routes>
  );
}
