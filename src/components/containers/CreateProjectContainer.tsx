/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useAppDispatch } from '../../contexts/AppContext';
import { CreateProject } from '../common/CreateProject';
import type { Project } from '../../types';

/**
 * This is a "container" component for the CreateProject view.
 * It handles all the business logic for creating a new project,
 * including calling the backend function and managing UI state.
 */
export const CreateProjectContainer: React.FC = () => {
  const { setActiveView, setInfoMessage, setErrorMessage } = useAppDispatch();
  const [isLoading, setIsLoading] = useState(false);

  // Explicitly define the region for the functions to ensure auth context is passed.
  const functionsInRegion = useMemo(() => getFunctions(undefined, 'us-central1'), []);
  // Memoize the callable function. Firebase normalizes names to all lowercase.
  const createProjectFn = useMemo(() => httpsCallable<{ title: string, originalPrompt: string }, Project>(functionsInRegion, 'createproject'), [functionsInRegion]);

  const handleCreate = async (title: string, originalPrompt: string) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      // The `createProject` function in the backend now expects a simple title and prompt
      const result = await createProjectFn({ title, originalPrompt });
      setInfoMessage(`Project "${result.data.title}" created successfully!`);
      setActiveView('studio'); // Navigate back to the project list
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to create project.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setActiveView('studio'); // Go back to the project list
  };

  return (
    <CreateProject isLoading={isLoading} onCreate={handleCreate} onCancel={handleCancel} />
  );
};