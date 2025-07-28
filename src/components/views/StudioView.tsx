/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback, useEffect } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';
import { Project } from '@/types';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { PageHeader } from '@/components/ui/PageHeader';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/Card';
import { Loader2, Archive, ShieldAlert } from 'lucide-react';
import toast from 'react-hot-toast';

interface StudioViewProps {
  project: Project;
  onBack: () => void;
}

export function StudioView({ project, onBack }: StudioViewProps) {
    const { activeWorkspace } = useAppState();
    const [projectName, setProjectName] = useState(project.name);
    const [projectDescription, setProjectDescription] = useState(project.description || '');
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Update local state if the project prop changes (e.g., user selects another project)
    useEffect(() => {
        setProjectName(project.name);
        setProjectDescription(project.description || '');
    }, [project]);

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
            const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', project.id);
            await updateDoc(projectRef, {
                name: projectName,
                description: projectDescription,
                modifiedDate: serverTimestamp(),
            });
            toast.success("Project updated successfully!");
        } catch (error) {
            console.error("Error updating project: ", error);
            toast.error("Failed to update project.");
        } finally {
            setIsSubmitting(false);
        }
    }, [projectName, projectDescription, activeWorkspace, project.id]);

    const handleArchive = useCallback(async () => {
        if (!activeWorkspace) {
            toast.error("No active workspace selected.");
            return;
        }

        if (!window.confirm("Are you sure you want to archive this project? It will be hidden from the main list but can be restored later.")) {
            return;
        }

        setIsSubmitting(true);
        try {
            const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', project.id);
            await updateDoc(projectRef, { isArchived: true, modifiedDate: serverTimestamp() });
            toast.success("Project archived successfully.");
            onBack(); // Go back to the project list
        } catch (error) {
            console.error("Error archiving project: ", error);
            toast.error("Failed to archive project.");
            setIsSubmitting(false);
        }
    }, [activeWorkspace, project.id, onBack]);

    return (
        <div>
            <Button variant="outline" onClick={onBack} className="mb-4">
                &larr; Back to Projects
            </Button>
            <PageHeader title={`Editing: ${project.name}`} description="Update your project details below." />
            <Card className="mt-6 animate-in fade-in-50">
                <CardHeader>
                    <CardTitle>Edit Project</CardTitle>
                    <CardDescription>Change the name and description of your project.</CardDescription>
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
                    <Button variant="outline" onClick={onBack} disabled={isSubmitting}>Back</Button>
                    <Button onClick={handleSave} disabled={isSubmitting || !projectName.trim()}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </CardFooter>
            </Card>

            <Card className="mt-6 border-amber-500/50 dark:border-amber-500/30">
                <CardHeader>
                    <CardTitle className="text-amber-600 dark:text-amber-500 flex items-center gap-2"><ShieldAlert size={20} /> Project Status</CardTitle>
                    <CardDescription>Archiving a project will hide it from your main project list.</CardDescription>
                </CardHeader>
                <CardContent className="flex justify-between items-center">
                    <div className="flex-grow">
                        <p className="font-semibold">Archive this project</p>
                        <p className="text-sm text-stone-500">You can restore archived projects later.</p>
                    </div>
                    <Button variant="outline" onClick={handleArchive} disabled={isSubmitting}><Archive className="mr-2 h-4 w-4" />Archive Project</Button>
                </CardContent>
            </Card>
        </div>
    );
}