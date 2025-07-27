/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense, useState } from 'react';
import { Routes, Route, NavLink, Navigate, Outlet } from 'react-router-dom';

// Contexts
import { useAuth } from '@/contexts/AuthContext';
import { useAppState } from '@/contexts/AppContext';

// UI Components
import { FullPageSpinner, ViewSpinner } from './ui/Spinners';
import { ErrorBar } from './ui/ErrorBar';

// Icons
import { Loader2, Sparkles, LogOut, LayoutDashboard, Zap, Briefcase, Settings, Menu, X, Crown, LayoutGrid, Library, Tags, Palette } from 'lucide-react';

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
const LoginView = React.lazy(() => import('./views/LoginView'));

// --- Layout Components ---

function Sidebar() {
    const { activeWorkspace } = useAppState();
    const { logout } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const navItems = [
        { to: "/studio", icon: LayoutDashboard, label: "Studio" },
        { to: "/editor", icon: Zap, label: "Editor" },
        { to: "/showcase", icon: LayoutGrid, label: "Showcase" },
        { to: "/taxonomies/categories", icon: Library, label: "Categories" },
        { to: "/taxonomies/tags", icon: Tags, label: "Tags" },
        { to: "/taxonomies/visual-styles", icon: Palette, label: "Visual Styles" },
        { to: "/pricing", icon: Crown, label: "Plans & Upgrade" },
        { to: "/settings", icon: Settings, label: "Settings" }
    ];

    return (
        <aside className={`flex flex-col bg-stone-800 text-stone-200 shadow-lg transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
            <div className="flex h-16 items-center justify-center border-b border-stone-700 p-4">
                <Sparkles className="h-8 w-8 text-purple-400" />
                {!isCollapsed && <span className="ml-2 text-xl font-bold">Sparky</span>}
            </div>

            {/* Workspace Selector (placeholder) */}
            {!isCollapsed && activeWorkspace && (
                <div className="border-b border-stone-700 p-4">
                    <div className="truncate rounded-md bg-stone-700 p-2 text-center">
                        <Briefcase className="mr-2 inline h-4 w-4" />
                        {activeWorkspace.name}
                    </div>
                </div>
            )}

            <nav className="flex-grow space-y-2 p-4">
                {navItems.map(item => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        title={item.label}
                        className={({ isActive }) =>
                            `flex items-center rounded-md p-3 transition-colors ${isCollapsed ? 'justify-center' : ''} ${isActive ? 'bg-purple-600 text-white' : 'hover:bg-stone-700'}`
                        }
                    >
                        <item.icon className="h-5 w-5" />
                        {!isCollapsed && <span className="ml-4">{item.label}</span>}
                    </NavLink>
                ))}
            </nav>

            <div className="border-t border-stone-700 p-4">
                <button onClick={() => logout()} title="Logout" className={`flex w-full items-center rounded-md p-3 text-red-400 transition-colors hover:bg-red-500/20 ${isCollapsed ? 'justify-center' : ''}`}>
                    <LogOut className="h-5 w-5" />
                    {!isCollapsed && <span className="ml-4">Logout</span>}
                </button>
                <button onClick={() => setIsCollapsed(!isCollapsed)} title={isCollapsed ? 'Expand' : 'Collapse'} className={`mt-2 flex w-full items-center rounded-md p-3 transition-colors hover:bg-stone-700 ${isCollapsed ? 'justify-center' : ''}`}>
                    {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                </button>
            </div>
        </aside>
    );
}

function AuthenticatedAppLayout() {
    // In a real app, this error state would likely be managed by a global context (e.g., AppContext)
    const [globalError, setGlobalError] = useState<string | null>(
        'This is a sample global error. It can be dismissed.'
    );

    return (
        <div className="flex h-screen bg-stone-100 dark:bg-stone-900">
            <Sidebar />
            <main className="flex-1 overflow-y-auto p-6">
                {globalError && (
                    <div className="mb-4">
                        <ErrorBar message={globalError} onDismiss={() => setGlobalError(null)} />
                    </div>
                )}
                <Suspense fallback={<ViewSpinner />}>
                    <Outlet />
                </Suspense>
            </main>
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