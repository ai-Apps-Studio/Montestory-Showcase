/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { doc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';
import { useArchivedProjects } from '@/hooks/useArchivedProjects';
import { Button } from '@/components/ui/Button';
import { PageHeader } from '@/components/ui/PageHeader';
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  CardContent,
} from '@/components/ui/Card';
import { Loader2, ArchiveRestore, Inbox } from 'lucide-react';
import toast from 'react-hot-toast';

export function ArchivedProjectsView() {
    const { activeWorkspace } = useAppState();
    const { projects: archivedProjects, isLoading } = useArchivedProjects(activeWorkspace);
    const [restoringId, setRestoringId] = useState<string | null>(null);

    const handleRestore = useCallback(async (projectId: string) => {
        if (!activeWorkspace) {
            toast.error("No active workspace selected.");
            return;
        }
        setRestoringId(projectId);
        try {
            const projectRef = doc(db, 'workspaces', activeWorkspace.id, 'projects', projectId);
            await updateDoc(projectRef, {
                isArchived: false,
                modifiedDate: serverTimestamp(),
            });
            toast.success("Project restored successfully!");
        } catch (error) {
            console.error("Error restoring project: ", error);
            toast.error("Failed to restore project.");
        } finally {
            setRestoringId(null);
        }
    }, [activeWorkspace]);

    return (
        <main className="container mx-auto p-4 sm:p-6">
            <PageHeader
                title="Archived Projects"
                description="View and restore projects that have been archived."
            >
                <Link to="/">
                    <Button variant="outline">&larr; Back to Active Projects</Button>
                </Link>
            </PageHeader>

            {isLoading ? (
                <div className="flex justify-center p-10"><Loader2 className="h-8 w-8 animate-spin text-stone-400" /></div>
            ) : archivedProjects.length === 0 ? (
                <div className="mt-10 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 p-12 text-center dark:border-stone-700">
                    <Inbox size={48} className="text-stone-400" />
                    <h3 className="mt-4 text-lg font-semibold">No Archived Projects</h3>
                    <p className="mt-1 text-sm text-stone-500">Your archive is empty.</p>
                </div>
            ) : (
                <div className="mt-6 space-y-4">
                    {archivedProjects.map(project => (
                        <Card key={project.id}>
                            <CardHeader className="flex flex-row items-center justify-between">
                                <div>
                                    <CardTitle>{project.name}</CardTitle>
                                    <CardDescription>Archived on: {project.modifiedDate?.toDate().toLocaleDateString() || 'N/A'}</CardDescription>
                                </div>
                                <Button size="sm" onClick={() => handleRestore(project.id)} disabled={!!restoringId}>
                                    {restoringId === project.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ArchiveRestore className="mr-2 h-4 w-4" />}
                                    Restore
                                </Button>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            )}
        </main>
    );
}