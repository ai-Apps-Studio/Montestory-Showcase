/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useAppState } from '@/contexts/AppContext';
import { Project } from '@/types';
import { ProjectList } from './ProjectList';
import { CreateProjectView } from './views/CreateProjectView';
import { Button } from './ui/Button';
import { Loader2 } from 'lucide-react';
import { PageHeader } from './ui/PageHeader';

// Placeholder for the main creation/editing interface
const StudioView = ({ project, onBack }: { project: Project, onBack: () => void }) => (
    <div>
        <Button variant="outline" onClick={onBack} className="mb-4">
            &larr; Back to Projects
        </Button>
        <PageHeader
            title={`Editing: ${project.name}`}
            description={project.description || 'Continue working on your project.'}
        />
        <div className="mt-6 p-8 border rounded-lg bg-stone-50 text-center dark:bg-stone-800 dark:border-stone-700">
            <h2 className="text-xl font-bold">Studio Interface</h2>
            <p>The full project editor for "{project.name}" will be implemented here.</p>
        </div>
    </div>
);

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