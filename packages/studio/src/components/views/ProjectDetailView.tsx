/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/hooks/useAppContext';
import { Project } from 'packages/studio/src/types';
import { Loader2, AlertTriangle, Home, Frown } from 'lucide-react';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { Button } from 'packages/studio/src/components/ui/Button';

export function ProjectDetailView() {
  const { projectId } = useParams<{ projectId: string }>();
  const { activeWorkspace } = useAppState();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!projectId || !activeWorkspace) {
      setIsLoading(false);
      return;
    }

    const fetchProject = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', projectId);
        const docSnap = await getDoc(projectRef);

        if (docSnap.exists()) {
          setProject({ id: docSnap.id, ...docSnap.data() } as Project);
        } else {
          setError('Project not found.');
        }
      } catch (err) {
        console.error("Error fetching project:", err);
        setError('Failed to fetch project data.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProject();
  }, [projectId, activeWorkspace]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-stone-500" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <div className="bg-amber-50 dark:bg-amber-900/30 p-10 rounded-lg border border-amber-200 dark:border-amber-800">
          <Frown className="h-16 w-16 text-amber-500 mx-auto mb-4" />
          <h2 className="text-2xl font-semibold text-amber-800 dark:text-amber-200 mb-2">{error}</h2>
          <p className="text-stone-600 dark:text-stone-400 mb-6">The project you are looking for might have been deleted or the link is incorrect.</p>
          <Button asChild>
            <Link to="/studio"><Home className="mr-2 h-4 w-4" />Back to Studio</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
         <AlertTriangle className="h-12 w-12 text-stone-400 mb-4" />
         <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-300">No Workspace Selected</h3>
         <p className="text-sm text-stone-600 dark:text-stone-400">Please select a workspace to view projects.</p>
      </div>
    );
  }

  return (
    <div>
      <PageHeader title={project.title} description={`Last updated: ${project.updatedDate?.toDate ? project.updatedDate.toDate().toLocaleDateString() : 'N/A'}`} />
      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4">Project Content:</h3>
        <div className="p-4 bg-stone-100 dark:bg-stone-800 rounded-md">
          <pre className="text-sm whitespace-pre-wrap"><code>{JSON.stringify(project, null, 2)}</code></pre>
        </div>
      </div>
    </div>
  );
}