/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo, useCallback } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { Project } from '../types';
import { ProjectListItem } from './ProjectListItem';
import { StatefulView } from './ui/StatefulView';
import { Loader2 } from 'lucide-react';

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
}

/**
 * Fetches and displays a real-time list of the current user's projects.
 * This component is memoized to prevent re-renders from its parent.
 */
const ProjectListComponent = ({ onProjectSelect }: ProjectListProps) => {
  const { currentUser } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    // onSnapshot provides real-time updates. The returned function
    // unsubscribes from the listener.
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const projectsData: Project[] = [];
      querySnapshot.forEach((doc) => {
        projectsData.push({ id: doc.id, ...doc.data() } as Project);
      });
      setProjects(projectsData);
      setIsLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching projects:", err);
      setError("Failed to load projects.");
      setIsLoading(false);
    });

    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, [currentUser]);

  return (
    <StatefulView
      isLoading={isLoading}
      error={error}
      data={projects}
      loadingContent={<div className="flex justify-center items-center p-4"><Loader2 className="animate-spin" size={20} /></div>}
      errorContent={(err) => <div className="text-red-400 text-sm p-2">{err}</div>}
      emptyContent={<div className="text-stone-400 text-sm p-2">No projects found.</div>}
    >
      <div className="flex flex-col space-y-1">
        {projects.map(project => (
          <ProjectListItem
            key={project.id}
            project={project}
            onSelect={onProjectSelect}
          />
        ))}
      </div>
    </StatefulView>
  );
};

export const ProjectList = memo(ProjectListComponent);