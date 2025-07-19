/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo } from 'react';
import { collection, query, where, onSnapshot, orderBy, limit } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { Project } from '../types';
import { Loader2, FileText } from 'lucide-react';

/**
 * A memoized component for the main dashboard view.
 * It fetches and displays a summary of recent user activity.
 */
const DashboardViewComponent = () => {
  const { currentUser } = useAuth();
  const [recentProjects, setRecentProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!currentUser) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    // Query to get the 5 most recent projects for the current user
    const q = query(
      collection(db, 'projects'),
      where('ownerId', '==', currentUser.uid),
      orderBy('createdAt', 'desc'),
      limit(5)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const projectsData: Project[] = [];
      querySnapshot.forEach((doc) => {
        projectsData.push({ id: doc.id, ...doc.data() } as Project);
      });
      setRecentProjects(projectsData);
      setIsLoading(false);
      setError(null);
    }, (err) => {
      console.error("Error fetching recent projects:", err);
      setError("Failed to load recent projects.");
      setIsLoading(false);
    });

    // Cleanup subscription on component unmount
    return () => unsubscribe();
  }, [currentUser]);

  const renderContent = () => {
    if (isLoading) {
      return <div className="flex justify-center items-center p-8"><Loader2 className="animate-spin text-purple-500" size={32} /></div>;
    }

    if (error) {
      return <div className="text-red-500 bg-red-100 p-4 rounded-md">{error}</div>;
    }

    if (recentProjects.length === 0) {
      return (
        <div className="text-center text-stone-500 p-8 bg-white rounded-lg shadow-sm">
          <h2 className="text-xl font-semibold text-stone-700 mb-2">Welcome to Sparky Studio!</h2>
          <p>You don't have any projects yet. Click "New Project" in the sidebar to get started.</p>
        </div>
      );
    }

    return (
      <div className="bg-white p-6 rounded-lg shadow-sm space-y-4">
        <h2 className="text-xl font-semibold text-stone-700">Recent Projects</h2>
        <ul className="space-y-2">
          {recentProjects.map(project => (
            <li key={project.id} className="flex items-center p-2 hover:bg-stone-50 rounded-md transition-colors">
              <FileText className="h-5 w-5 mr-3 text-stone-400" />
              <span className="text-stone-800 font-medium">{project.name}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold text-stone-800 mb-6">
        Welcome back, {currentUser?.displayName || 'User'}!
      </h1>
      {renderContent()}
    </div>
  );
};

export const DashboardView = memo(DashboardViewComponent);