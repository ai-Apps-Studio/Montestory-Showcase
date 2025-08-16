/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useAppState } from '@/hooks/useAppContext';
import { Project } from 'packages/studio/src/types';
import { Loader2, PlusCircle, Trash2, AlertTriangle } from 'lucide-react';
import { Input } from 'packages/shared/components/ui/Input';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from 'packages/studio/src/components/ui/Card';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { CreateProjectFlow } from './CreateProjectFlow';
import { ConfirmDialog } from 'packages/studio/src/components/ui/ConfirmDialog';
import { useModalManager } from '@/hooks/useModalManager';

// --- Embedded Alert Components ---
// NOTE: These components were moved here from a separate file (ui/Alert.tsx)
// to resolve a persistent build error related to module resolution.

const Alert: React.FC<React.HTMLAttributes<HTMLDivElement> & { variant?: 'destructive' }> = ({ className, ...props }) => {
  // Simplified classes for the specific use case in this file.
  const baseClasses = "relative w-full rounded-lg border p-4 [&>svg~*]:pl-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:left-4 [&>svg]:top-4";
  const variantClasses = "border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive";
  return <div role="alert" className={`${baseClasses} ${variantClasses} ${className || ''}`} {...props} />;
};

const AlertTitle: React.FC<React.HTMLAttributes<HTMLHeadingElement>> = ({ className, ...props }) => (
  <h5 className={`mb-1 font-medium leading-none tracking-tight ${className || ''}`} {...props} />
);

const AlertDescription: React.FC<React.HTMLAttributes<HTMLParagraphElement>> = ({ className, ...props }) => (
  <div className={`text-sm [&_p]:leading-relaxed ${className || ''}`} {...props} />
);
// --- End of Embedded Alert Components ---

export function Studio() {
  const { activeWorkspace, projects, isLoadingProjects: isLoading, error, archiveProject } = useAppState();
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const { isOpen: isCreateModalOpen, openModal: openCreateModal, setIsOpen: setCreateModalOpen } = useModalManager();

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = projects.filter(project =>
      project.title.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredProjects(filtered);
  }, [searchTerm, projects]);

  const handleArchiveProject = useCallback(async (projectId: string) => {
    try {
      await archiveProject(projectId);
      toast.success('Project archived successfully!');
    } catch (error) {
      console.error('Error archiving project: ', error);
      toast.error('Failed to archive project.');
    }
  }, [archiveProject]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-stone-500" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }
  return (
    <>
      <CreateProjectFlow isOpen={isCreateModalOpen} onOpenChange={setCreateModalOpen} />
      <div>
        <PageHeader
          title={activeWorkspace ? `Projects in ${activeWorkspace.name}` : 'Select a Workspace'}
          description={activeWorkspace ? 'Manage your creative projects or start a new one.' : 'Please select a workspace to see your projects.'}
        >
          {activeWorkspace && (
            <Button onClick={openCreateModal}>
              <PlusCircle className="mr-2 h-4 w-4" /> New Project
            </Button>
          )}
        </PageHeader>

        {projects.length > 0 && activeWorkspace && (
          <div className="mb-6">
            <Input
              placeholder="Search projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}

        {projects.length === 0 && activeWorkspace && !isLoading ? (
          <div className="text-center py-10 border-2 border-dashed rounded-lg">
            <h2 className="text-xl font-semibold">No projects yet!</h2>
            <p className="text-stone-500 dark:text-stone-400 mt-2 mb-4">Get started by creating your first project.</p>
            <Button onClick={openCreateModal}>
              <PlusCircle className="mr-2 h-4 w-4" /> Create First Project
            </Button>
          </div>
        ) : (
          filteredProjects.length === 0 && searchTerm ? (
            <div className="text-center py-10">
              <h2 className="text-xl font-semibold">No projects found</h2>
              <p className="text-stone-500 dark:text-stone-400 mt-2">Try a different search term.</p>
            </div>
          ) :
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredProjects.map((project) => (
              <Card key={project.id} className="flex flex-col justify-between group hover:shadow-md transition-shadow">
                <Link to={`/project/${project.id}`} className="block h-full flex-grow focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 rounded-lg">
                  <CardHeader className="flex-grow">
                    <CardTitle className="truncate">{project.title}</CardTitle>
                    <CardDescription>
                      Updated: {project.updatedDate?.toDate ? project.updatedDate.toDate().toLocaleDateString() : 'N/A'}
                    </CardDescription>
                  </CardHeader>
                </Link>
                <CardFooter className="p-2 justify-end opacity-0 group-hover:opacity-100 transition-opacity">
                  <ConfirmDialog
                    trigger={
                      <Button variant="destructive" size="icon" onClick={(e) => e.stopPropagation()}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    }
                    title="Are you sure?"
                    description="This will archive the project. It won't be visible here but can be recovered later."
                    onConfirm={() => handleArchiveProject(project.id)}
                  />
                </CardFooter>
              </Card>
            ))}
          </div>
        )}
      </div>
    </>
  );
}