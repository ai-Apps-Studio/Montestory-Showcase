/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '@/firebase';
import { Project } from '@/types';
import { Loader2, ArrowLeft } from 'lucide-react';
import { useAppState } from '@/contexts/AppContext';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';

export function ProjectDetailView() {
  const { projectId } = useParams<{ projectId: string }>();
  const { activeWorkspace } = useAppState();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!activeWorkspace || !projectId) {
      setIsLoading(false);
      return;
    }

    const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', projectId);
    const unsubscribe = onSnapshot(projectRef, (doc) => {
      if (doc.exists()) {
        setProject({ id: doc.id, ...doc.data() } as Project);
      } else {
        console.error("No such project!");
        setProject(null);
      }
      setIsLoading(false);
    }, (error) => {
        console.error("Error fetching project:", error);
        setIsLoading(false);
    });

    return () => unsubscribe();
  }, [activeWorkspace, projectId]);

  if (isLoading) {
    return <div className="flex justify-center items-center h-full"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!project) {
    return <div className="text-center py-10"><h2>Project not found or you do not have access.</h2></div>;
  }

  return (
    <div>
      <PageHeader
        title={project.title}
        description={project.originalPrompt ? `Original Prompt: ${project.originalPrompt}` : 'No original prompt provided.'}
      >
        <Button asChild variant="outline">
          <Link to="/studio">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Link>
        </Button>
      </PageHeader>
        <Card>
            <CardContent>
                <p>This is the project detail page. More content will be added here.</p>
                <pre className="mt-4 p-4 bg-stone-100 dark:bg-stone-800 rounded-md overflow-auto text-sm">
                    {JSON.stringify(project, null, 2)}
                </pre>
            </CardContent>
        </Card>
    </div>
  );
}