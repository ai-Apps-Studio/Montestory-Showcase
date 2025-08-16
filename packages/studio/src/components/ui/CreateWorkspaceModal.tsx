/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import toast from 'react-hot-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog';
import { Button } from '../../../../../src/components/ui/Button';
import { Input } from './Input';

interface CreateWorkspaceModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const functions = getFunctions();
const createWorkspaceCallable = httpsCallable<{ name: string }, { id: string }>(functions, 'createWorkspace');

export function CreateWorkspaceModal({ isOpen, onOpenChange }: CreateWorkspaceModalProps) {
  const [name, setName] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  const handleCreate = async () => {
    if (!name.trim()) {
      toast.error('Workspace name cannot be empty.');
      return;
    }

    setIsCreating(true);
    try {
      await createWorkspaceCallable({ name });
      toast.success(`Workspace "${name}" created!`);
      onOpenChange(false); // Close modal on success
      setName(''); // Reset name for next time
    } catch (error: any) {
      console.error('Error creating workspace:', error);
      toast.error(error.message || 'Failed to create workspace.');
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Workspace</DialogTitle>
          <DialogDescription>
            Give your new workspace a name. You can invite collaborators later.
          </DialogDescription>
        </DialogHeader>
        <Input
          id="name"
          placeholder="e.g., 'My Awesome Project'"
          value={name}
          onChange={(e) => setName(e.target.value)}
          disabled={isCreating}
        />
        <DialogFooter>
          <Button type="submit" onClick={handleCreate} isLoading={isCreating}>
            Create Workspace
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}