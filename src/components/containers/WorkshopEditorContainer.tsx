/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { db } from '../../firebase';
import type { Project } from '../../types';
import { useAppDispatch } from '../../contexts/AppContext';
import { WorkshopEditor } from '../common/WorkshopEditor';

interface WorkshopEditorContainerProps {
  projectId: string;
}

/**
 * This is a "container" component for the WorkshopEditor.
 * It handles all the business logic for fetching, updating, and managing
 * a single project, and then passes that data down to the pure
 * `WorkshopEditor` presentational component.
 */
export const WorkshopEditorContainer: React.FC<WorkshopEditorContainerProps> = ({ projectId }) => {
  const { setActiveView, setInfoMessage, setErrorMessage } = useAppDispatch();
  const [project, setProject] = useState<Project | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Memoize callable functions
  const functionsInRegion = useMemo(() => getFunctions(undefined, 'us-central1'), []);
  const markForTuningFn = useMemo(() => httpsCallable(functionsInRegion, 'sparky-tuner-markfortuning'), [functionsInRegion]);

  // Fetch project data when the component mounts or projectId changes
  useEffect(() => {
    const fetchProject = async () => {
      setIsLoading(true);
      try {
        const projectRef = doc(db, 'projects', projectId);
        const docSnap = await getDoc(projectRef);
        if (docSnap.exists()) {
          setProject({ id: docSnap.id, ...docSnap.data() } as Project);
        } else {
          setErrorMessage('Project not found.');
          setProject(null);
        }
      } catch (error: any) {
        setErrorMessage(error.message || 'Failed to load project.');
      } finally {
        setIsLoading(false);
      }
    };
    fetchProject();
  }, [projectId, setErrorMessage]);

  const handleSave = useCallback(async (updatedData: Pick<Project, 'guideTitle' | 'guideIntroduction' | 'originalPrompt'>) => {
    if (!project) return;
    setIsSaving(true);
    try {
      const projectRef = doc(db, 'projects', project.id);
      await updateDoc(projectRef, updatedData);
      setInfoMessage('Project saved successfully!');
      setProject(prev => prev ? { ...prev, ...updatedData } : null); // Optimistic update
    } catch (error: any) {
      setErrorMessage(error.message || 'Failed to save project.');
    } finally {
      setIsSaving(false);
    }
  }, [project, setInfoMessage, setErrorMessage]);

  const handleMarkForTuning = useCallback(async () => {
    if (!project?.originalPrompt) {
        setErrorMessage("Cannot mark for tuning without an original prompt.");
        return;
    }
    setInfoMessage("Marking project for AI fine-tuning...");
    try {
        await markForTuningFn({ projectId: project.id, originalPrompt: project.originalPrompt });
        setInfoMessage("Project successfully marked for tuning!");
    } catch (error: any) {
        setErrorMessage(error.message || "Failed to mark for tuning.");
    }
  }, [project, markForTuningFn, setInfoMessage, setErrorMessage]);

  const handleBack = useCallback(() => {
    setActiveView('studio');
  }, [setActiveView]);

  return (
    <WorkshopEditor
      project={project}
      isLoading={isLoading}
      isSaving={isSaving}
      onSave={handleSave}
      onMarkForTuning={handleMarkForTuning}
      onBack={handleBack}
    />
  );
};