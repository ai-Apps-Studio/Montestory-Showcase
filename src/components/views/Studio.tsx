/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppState } from '@/contexts/AppContext';
import { db } from '@/firebase';
import { collection, query, onSnapshot, orderBy } from 'firebase/firestore';
import { Project } from '@/types';
import { Loader2, PlusCircle } from 'lucide-react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { CreateProjectFlow } from './CreateProjectFlow';

export function Studio() {
  const { activeWorkspace } = useAppState();
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateModalOpen, setCreateModalOpen] = useState(false);

  useEffect(() => {
    if (!activeWorkspace) {
      setProjects([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const projectsQuery = query(
      collection(db, 'workspaces', activeWorkspace.id, 'projects'),
      orderBy('updatedDate', 'desc')
    );

    const unsubscribe = onSnapshot(projectsQuery, (snapshot) => {
      const fetchedProjects = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
      setProjects(fetchedProjects);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching projects:", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [activeWorkspace]);

  useEffect(() => {
    const lowercasedFilter = searchTerm.toLowerCase();
    const filtered = projects.filter(project =>
      project.title.toLowerCase().includes(lowercasedFilter)
    );
    setFilteredProjects(filtered);
  }, [searchTerm, projects]);

  if (isLoading) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="h-8 w-8 animate-spin text-stone-500" />
      </div>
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
            <Button onClick={() => setCreateModalOpen(true)}>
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
            <Button onClick={() => setCreateModalOpen(true)}>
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
            {filteredProjects.map(project => (
              <Link to={`/project/${project.id}`} key={project.id} className="focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 rounded-lg">
                <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                  <CardHeader>
                    <CardTitle className="truncate">{project.title}</CardTitle>
                    <CardDescription>
                      Updated: {project.updatedDate?.toDate ? project.updatedDate.toDate().toLocaleDateString() : 'N/A'}
                    </CardDescription>
                  </CardHeader>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
}