/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useAppDispatch } from '../contexts/AppContext';
import { Button } from './ui/Button';

interface ProjectToolbarProps {
  projectId: string;
  originalPrompt: string;
}

export function ProjectToolbar({ projectId, originalPrompt }: ProjectToolbarProps) {
  const { setInfoMessage, setErrorMessage } = useAppDispatch();
  const [isMarking, setIsMarking] = useState(false);

  const handleMarkForTuning = async () => {
    if (!projectId || !originalPrompt) {
      setErrorMessage('Missing project ID or original prompt to mark for tuning.');
      return;
    }
    setIsMarking(true);
    try {
      const functions = getFunctions();
      const markForTuning = httpsCallable(functions, 'sparky-tuner-markForTuning');
      await markForTuning({ projectId, originalPrompt });
      setInfoMessage('Project marked as a high-quality example for tuning!');
    } catch (error: any) {
      console.error('Error marking project for tuning:', error);
      setErrorMessage(error.message || 'Failed to mark project for tuning.');
    } finally {
      setIsMarking(false);
    }
  };

  return (
    <div className="p-4 bg-stone-100 border-b border-stone-200 flex items-center justify-end">
      <Button onClick={handleMarkForTuning} isLoading={isMarking} disabled={isMarking}>
        Mark as High-Quality
      </Button>
    </div>
  );
}