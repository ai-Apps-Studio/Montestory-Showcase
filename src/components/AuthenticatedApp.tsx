/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppState } from '@/contexts/AppContext';
import { Project } from '@/types';
import { ProjectList } from './ProjectList';
import { StudioView } from './views/StudioView';
import { CreateProjectView } from './views/CreateProjectView';
import { Loader2 } from 'lucide-react';
import { PageHeader } from './ui/PageHeader';

export function AuthenticatedApp() {
    const { activeWorkspace, isLoadingWorkspaces, projects } = useAppState();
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

    if (isLoadingWorkspaces) {
        return <div className="flex h-screen items-center justify-center"><Loader2 className="h-8 w-8 animate-spin" /></div>;
    }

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
            <PageHeader title="Projects" description={`Projects in the "${activeWorkspace.name}" workspace.`} />
            <ProjectList onProjectSelect={setSelectedProject} onCreateNew={() => setIsCreating(true)} />
        </main>
    );
}