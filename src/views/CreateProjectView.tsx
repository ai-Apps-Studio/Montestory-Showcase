/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, memo } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { db } from '../firebase';
import { Project } from '../types';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';

interface CreateProjectViewProps {
  onProjectCreated: (project: Project) => void;
}

/**
 * A view containing a form to create a new project.
 * It manages its own form state, validation, and submission logic.
 */
const CreateProjectViewComponent = ({ onProjectCreated }: CreateProjectViewProps) => {
  const { currentUser } = useAuth();
  const [projectName, setProjectName] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!projectName.trim()) {
      setError('Project name is required.');
      return;
    }

    if (!currentUser) {
      setError('You must be logged in to create a project.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const newProjectData = {
        name: projectName.trim(),
        ownerId: currentUser.uid,
        createdAt: serverTimestamp(),
        // You can add other default fields for a new project here
      };

      const docRef = await addDoc(collection(db, 'projects'), newProjectData);

      // The `createdAt` field will be null on the client until the server
      // processes it. The `onProjectCreated` handler should be aware of this.
      const newProject: Project = {
        id: docRef.id,
        ...newProjectData,
      } as Project;

      onProjectCreated(newProject);
    } catch (err) {
      console.error('Error creating project:', err);
      setError('Failed to create the project. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-stone-800 mb-6">Create a New Project</h1>
      <Card className="p-8">
        <form onSubmit={handleSubmit} noValidate>
          <div className="mb-4">
            <label htmlFor="projectName" className="block text-stone-700 font-semibold mb-2">
              Project Name
            </label>
            <Input
              type="text"
              id="projectName"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="e.g., My Awesome Creation"
              required
              disabled={isSubmitting}
            />
          </div>
          {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
          <Button type="submit" isLoading={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Project'}
          </Button>
        </form>
      </Card>
    </div>
  );
};

export const CreateProjectView = memo(CreateProjectViewComponent);