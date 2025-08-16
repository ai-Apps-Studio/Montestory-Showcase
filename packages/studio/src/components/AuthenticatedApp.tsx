/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Routes, Route, Link, Navigate } from 'react-router-dom';
import { useAppState } from '@/contexts/AppContext';
import { Project } from 'packages/studio/src/types';
import { ProjectList } from './ProjectList';
import { StudioView } from './views/StudioView';
import { CreateProjectView } from './views/CreateProjectView';
import { WorkshopEditor } from './WorkshopEditor';
import { Button } from '../../packages/shared/components/ui/Button';
import { Loader2, Archive, Sparkles, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../packages/shared/components/ui/PageHeader';
import { ArchivedProjectsView } from './views/ArchivedProjectsView';
import { TunerAdminView } from './views/TunerAdminView';

/**
 * The main dashboard component for authenticated users.
 * It handles the state for the main project list view, including
 * selecting a project for editing or creating a new one.
 */
function ProjectsDashboard() {
    const { activeWorkspace, projects, isAdmin } = useAppState();
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [isCreating, setIsCreating] = useState(false);
    const [newlyCreatedProjectId, setNewlyCreatedProjectId] = useState<string | null>(null);

    // This effect watches for the newly created project to appear in the list
    // and then selects it automatically for a smooth user experience.
    useEffect(() => {
        if (newlyCreatedProjectId && projects.length > 0) {
            const newProject = projects.find(p => p.id === newlyCreatedProjectId);
            if (newProject) {
                setSelectedProject(newProject);
                setNewlyCreatedProjectId(null); // Reset after finding
            }
        }
    }, [projects, newlyCreatedProjectId]);

    const handleProjectCreated = (projectId: string) => {
        setIsCreating(false);
        // We set the ID and let the useEffect above handle selecting the project
        // once it appears in the projects list from the context.
        setNewlyCreatedProjectId(projectId);
    };

    if (!activeWorkspace) {
        return (
            <div className="p-8 text-center">
                <h1 className="text-2xl font-bold">Welcome!</h1>
                <p className="mt-2 text-stone-600">Please create or select a workspace to begin.</p>
                {/* Workspace creation/selection UI will go here */}
            </div>
        );
    }

    if (selectedProject) {
        return <main className="container mx-auto p-4 sm:p-6"><StudioView project={selectedProject} onBack={() => setSelectedProject(null)} /></main>;
    }

    if (isCreating) {
        return <main className="container mx-auto p-4 sm:p-6"><CreateProjectView onProjectCreated={handleProjectCreated} onBack={() => setIsCreating(false)} /></main>;
    }

    return (
        <main className="container mx-auto p-4 sm:p-6">
            <PageHeader
                title="Projects"
                description={`Projects in the "${activeWorkspace.name}" workspace.`}
            >
                <div className="flex items-center gap-2">
                    {isAdmin && (
                        <Link to="/admin">
                            <Button variant="secondary"><ShieldCheck className="mr-2 h-4 w-4" /> Admin</Button>
                        </Link>
                    )}
                    <Link to="/workshop">
                        <Button><Sparkles className="mr-2 h-4 w-4" /> AI Workshop</Button>
                    </Link>
                    <Link to="/archive">
                        <Button variant="outline"><Archive className="mr-2 h-4 w-4" /> View Archive</Button>
                    </Link>
                </div>
            </PageHeader>
            <ProjectList onProjectSelect={setSelectedProject} onCreateNew={() => setIsCreating(true)} />
        </main>
    );
}

export function AuthenticatedApp() {
    const { isLoadingWorkspaces, isAdmin } = useAppState();

    if (isLoadingWorkspaces) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

    return (
        <Routes>
            <Route path="/" element={<ProjectsDashboard />} />
            <Route path="/archive" element={<ArchivedProjectsView />} />
            <Route path="/workshop" element={<WorkshopEditor />} />
            <Route path="/admin" element={isAdmin ? <TunerAdminView /> : <Navigate to="/" replace />} />
        </Routes>
    );
}