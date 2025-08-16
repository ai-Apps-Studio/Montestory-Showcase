/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Textarea } from 'packages/studio/src/components/ui/Textarea';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from 'packages/studio/src/components/ui/Card';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface CreateProjectViewProps {
  onProjectCreated: (projectId: string) => void;
  onBack: () => void;
}

export function CreateProjectView({ onProjectCreated, onBack }: CreateProjectViewProps) {
    const { activeWorkspace } = useAppState();
    const [projectName, setProjectName] = useState('');
    const [projectDescription, setProjectDescription] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSave = useCallback(async () => {
        if (!activeWorkspace) {
            toast.error("No active workspace selected.");
            return;
        }
        if (!projectName.trim()) {
            toast.error("Project name is required.");
            return;
        }

        setIsSubmitting(true);
        try {
            const projectsRef = collection(db, 'workspaces', activeWorkspace.id, 'projects');
            const newDoc = await addDoc(projectsRef, {
                name: projectName,
                description: projectDescription,
                createdDate: serverTimestamp(),
                modifiedDate: serverTimestamp(),
                isArchived: false, // Explicitly set new projects as not archived
            });
            toast.success("Project created successfully!");
            onProjectCreated(newDoc.id);
        } catch (error) {
            console.error("Error creating project: ", error);
            toast.error("Failed to create project.");
        } finally {
            setIsSubmitting(false);
        }
    }, [projectName, projectDescription, activeWorkspace, onProjectCreated]);

    return (
        <div>
            <Button variant="outline" onClick={onBack} className="mb-4">
                &larr; Back to Projects
            </Button>
            <PageHeader
                title="Create a New Project"
                description="Start a new creation from scratch or from a template."
            />
            <Card className="mt-6 animate-in fade-in-50">
                <CardHeader>
                    <CardTitle>Project Details</CardTitle>
                    <CardDescription>Give your new project a name and an optional description.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div>
                        <label htmlFor="project-name" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Project Name</label>
                        <Input id="project-name" placeholder="e.g., 'Safari Adventure Workshop'" value={projectName} onChange={(e) => setProjectName(e.target.value)} disabled={isSubmitting} />
                    </div>
                    <div>
                        <label htmlFor="project-description" className="block text-sm font-medium text-stone-700 dark:text-stone-300 mb-1">Description (Optional)</label>
                        <Textarea id="project-description" placeholder="A short description of what this project is about." value={projectDescription} onChange={(e) => setProjectDescription(e.target.value)} disabled={isSubmitting} />
                    </div>
                </CardContent>
                <CardFooter className="flex justify-end gap-2">
                    <Button variant="outline" onClick={onBack} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSubmitting || !projectName.trim()}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Project
                    </Button>
                </CardFooter>
            </Card>
        </div>
    );
}