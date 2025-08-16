/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';
import { Project } from 'packages/studio/src/types';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Textarea } from 'packages/studio/src/components/ui/Textarea';
import { Label } from 'packages/studio/src/components/ui/Label';
import { Switch } from 'packages/studio/src/components/ui/Switch';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter,
} from 'packages/studio/src/components/ui/Card';
import { Loader2, Archive, Save, ListChecks, Lightbulb, GalleryHorizontal, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';
import { ConfirmDialog } from 'packages/studio/src/components/ui/ConfirmDialog';

interface StudioViewProps {
  project: Project;
  onBack: () => void;
}

export function StudioView({ project, onBack }: StudioViewProps) {
    const { activeWorkspace } = useAppState();
    const [editableProject, setEditableProject] = useState<Project>(project);
    const [isSaving, setIsSaving] = useState(false);
    const [isArchiving, setIsArchiving] = useState(false);

    const handleFieldChange = useCallback((field: keyof Project, value: any) => {
        setEditableProject(prev => ({ ...prev, [field]: value }));
    }, []);

    const handleSave = useCallback(async () => {
        if (!activeWorkspace) {
            toast.error("No active workspace selected.");
            return;
        }

        setIsSaving(true);
        try {
            const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', project.id);
            await updateDoc(projectRef, {
                ...editableProject,
                modifiedDate: serverTimestamp(),
            });
            toast.success("Project updated successfully!");
        } catch (error) {
            console.error("Error updating project: ", error);
            toast.error("Failed to update project.");
        } finally {
            setIsSaving(false);
        }
    }, [editableProject, activeWorkspace, project.id]);

    const handleArchive = useCallback(async () => {
        if (!activeWorkspace) {
            toast.error("No active workspace selected.");
            return;
        }

        setIsArchiving(true);
        try {
            const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', project.id);
            await updateDoc(projectRef, { isArchived: true, modifiedDate: serverTimestamp() });
            toast.success("Project archived successfully.");
            onBack(); // Go back to the project list
        } catch (error) {
            console.error("Error archiving project: ", error);
            toast.error("Failed to archive project.");
            setIsArchiving(false);
        }
    }, [activeWorkspace, project.id, onBack]);

    return (
        <>
            <PageHeader title={project.name} description="Refine your AI-generated project details and manage its status." onBack={onBack} />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 animate-in fade-in-50">
                {/* Main Column */}
                <div className="lg:col-span-2 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Core Details</CardTitle>
                            <CardDescription>The main title and introduction for your project.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div>
                                <Label htmlFor="project-title">Project Title</Label>
                                <Input id="project-title" value={editableProject.title || ''} onChange={(e) => handleFieldChange('title', e.target.value)} disabled={isSaving || isArchiving} />
                            </div>
                            <div>
                                <Label htmlFor="project-intro">Introduction</Label>
                                <Textarea id="project-intro" value={editableProject.introduction || ''} onChange={(e) => handleFieldChange('introduction', e.target.value)} rows={5} disabled={isSaving || isArchiving} />
                            </div>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><Lightbulb size={20} /> Learning Objectives</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="list-disc pl-5 space-y-2 text-sm text-stone-700 dark:text-stone-300">
                                {editableProject.learningObjectives?.map((obj, index) => <li key={index}>{obj}</li>)}
                            </ul>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><ListChecks size={20} /> Suggested Components</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="space-y-2 text-sm text-stone-700 dark:text-stone-300">
                                {editableProject.suggested_component_list?.map((comp, index) => <li key={index} className="flex items-center gap-2"><strong>{comp.name}</strong> ({comp.type})</li>)}
                            </ul>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar Column */}
                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Actions</CardTitle>
                        </CardHeader>
                        <CardFooter>
                            <Button onClick={handleSave} disabled={isSaving || isArchiving} className="w-full">
                                {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
                                Save Changes
                            </Button>
                        </CardFooter>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2"><GalleryHorizontal size={20} /> Showcase & Publishing</CardTitle>
                            <CardDescription>Manage settings for public showcase and external marketplaces.</CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="is-featured" className="flex flex-col space-y-1">
                                    <span>Feature on Showcase</span>
                                    <span className="font-normal leading-snug text-muted-foreground text-xs">Display this project on the public landing page.</span>
                                </Label>
                                <Switch id="is-featured" checked={editableProject.isFeatured || false} onCheckedChange={(checked) => handleFieldChange('isFeatured', checked)} disabled={isSaving || isArchiving} />
                            </div>
                            <div>
                                <Label htmlFor="etsy-url" className="flex items-center gap-1">Etsy Listing URL <ExternalLink size={12} /></Label>
                                <Input id="etsy-url" placeholder="https://www.etsy.com/..." value={editableProject.etsyListingUrl || ''} onChange={(e) => handleFieldChange('etsyListingUrl', e.target.value)} disabled={isSaving || isArchiving} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="border-amber-500/50 dark:border-amber-500/30">
                        <CardHeader>
                            <CardTitle>Danger Zone</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ConfirmDialog
                                trigger={
                                    <Button variant="outline" className="w-full" disabled={isSaving || isArchiving}>
                                        {isArchiving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Archive className="mr-2 h-4 w-4" />}
                                        Archive Project
                                    </Button>
                                }
                                title="Are you sure you want to archive this project?"
                                description="This action will hide the project from the main list. It can be restored later from the archive."
                                onConfirm={handleArchive}
                                confirmText="Yes, Archive"
                                confirmVariant="destructive"
                            />
                        </CardContent>
                    </Card>
                </div>
            </div>
        </>
    );
}
