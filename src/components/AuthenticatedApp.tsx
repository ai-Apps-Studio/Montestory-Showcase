/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { useAppState } from '@/contexts/AppContext';
import { Project } from '@/types';
import { ProjectList } from './ProjectList';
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

// Placeholder for the project creation form
const CreateProjectView = ({ onBack }: { onBack: () => void }) => (
    <div>
        <Button variant="outline" onClick={onBack} className="mb-4">
            &larr; Back to Projects
        </Button>
        <PageHeader
            title="Create a New Project"
            description="Start a new creation from scratch or from a template."
        />
        <div className="mt-6 p-8 border rounded-lg bg-stone-50 text-center dark:bg-stone-800 dark:border-stone-700">
            <h2 className="text-xl font-bold">Project Creation Form</h2>
            <p>The interface for creating a new project will be implemented here.</p>
        </div>
    </div>
);

export function AuthenticatedApp() {
    const { activeWorkspace, isLoadingWorkspaces } = useAppState();
    const [selectedProject, setSelectedProject] = useState<Project | null>(null);
    const [isCreating, setIsCreating] = useState(false);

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
        return <main className="container mx-auto p-4 sm:p-6"><CreateProjectView onBack={() => setIsCreating(false)} /></main>;
    }

    return (
        <main className="container mx-auto p-4 sm:p-6">
            <PageHeader title="Projects" description={`Projects in the "${activeWorkspace.name}" workspace.`} />
            <ProjectList onProjectSelect={setSelectedProject} onCreateNew={() => setIsCreating(true)} />
        </main>
    );
}