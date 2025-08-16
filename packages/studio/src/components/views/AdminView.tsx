/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useCallback } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from 'packages/studio/src/components/ui/Tabs';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Loader2, PlusCircle, Edit, Trash2, ShieldAlert, BookText, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { Textarea } from 'packages/studio/src/components/ui/Textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'packages/studio/src/components/ui/Card';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { useAppState } from '@/hooks/useAppContext';
import { useHelpDocs, HelpDoc } from '@/core/hooks/useHelpDocs';
import { TunerAdminView } from './TunerAdminView';
import { ConfirmDialog } from 'packages/studio/src/components/ui/ConfirmDialog';
import { Label } from 'packages/studio/src/components/ui/Label';

export function AdminView() {
    const { isAdmin } = useAppState();
    const { docs, isLoading: isLoadingDocs, addDoc: addHelpDoc, updateDoc: updateHelpDoc, deleteDoc: deleteHelpDoc } = useHelpDocs(isAdmin);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingDoc, setEditingDoc] = useState<Partial<HelpDoc> | null>(null);

    const handleSave = useCallback(async () => {
        if (!editingDoc || !editingDoc.title?.trim() || !editingDoc.content?.trim()) {
            toast.error("Title and content are required.");
            return;
        }
        setIsSubmitting(true);
        const toastId = toast.loading('Saving document...');
        try {
            const { id, title, content } = editingDoc;
            if (id) {
                await updateHelpDoc(id, { title, content });
                toast.success("Document updated successfully!", { id: toastId });
            } else {
                await addHelpDoc({ title, content });
                toast.success("Document created successfully!", { id: toastId });
            }
            setEditingDoc(null);
        } catch (error) {
            console.error("Error saving document: ", error);
            toast.error("Failed to save document.", { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    }, [editingDoc, addHelpDoc, updateHelpDoc]);

    const handleDelete = useCallback(async (id: string) => {
        const toastId = toast.loading('Deleting document...');
        try {
            await deleteHelpDoc(id);
            toast.success("Document deleted.", { id: toastId });
        } catch (error) {
            console.error("Error deleting document: ", error);
            toast.error("Failed to delete document.", { id: toastId });
        }
    }, [deleteHelpDoc]);

    if (!isAdmin && !isLoadingDocs) {
        return (
            <div className="p-6 flex flex-col items-center text-center">
                <ShieldAlert className="h-12 w-12 text-red-500" />
                <h1 className="mt-4 text-2xl font-bold">Access Denied</h1>
                <p className="mt-2 text-stone-600">You do not have permission to view this page.</p>
            </div>
        );
    }

    return (
        <div>
            <PageHeader
                title="Admin Panel"
                description="Manage documentation, users, and advanced system settings."
            />

            <Tabs defaultValue="documentation" className="mt-4">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="documentation">
                        <BookText className="mr-2 h-4 w-4" />
                        Documentation Manager
                    </TabsTrigger>
                    <TabsTrigger value="tuner">
                        <Wrench className="mr-2 h-4 w-4" />
                        Sparky Tuner
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="documentation" className="mt-6">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-semibold">Manage Help Documents</h3>
                        <Button onClick={() => setEditingDoc({ title: '', content: '' })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add New Document
                        </Button>
                    </div>

                    {editingDoc && (
                        <Card className="mb-6 animate-in fade-in-50">
                            <CardHeader>
                                <CardTitle>{editingDoc.id ? 'Edit Document' : 'Create New Document'}</CardTitle>
                                <CardDescription>Make changes and click save when you're done.</CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div>
                                    <Label htmlFor="title">Title</Label>
                                    <Input id="title" placeholder="Document Title" value={editingDoc.title || ''} onChange={e => setEditingDoc({ ...editingDoc, title: e.target.value })} />
                                </div>
                                <div>
                                    <Label htmlFor="content">Content (Markdown supported)</Label>
                                    <Textarea id="content" rows={10} placeholder="Write the document content here..." value={editingDoc.content || ''} onChange={e => setEditingDoc({ ...editingDoc, content: e.target.value })} />
                                </div>
                            </CardContent>
                            <CardFooter className="flex justify-end gap-2">
                                <Button variant="outline" onClick={() => setEditingDoc(null)}>Cancel</Button>
                                <Button onClick={handleSave} disabled={isSubmitting}>
                                    {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    Save Document
                                </Button>
                            </CardFooter>
                        </Card>
                    )}

                    {isLoadingDocs ? (
                        <div className="flex justify-center items-center p-10">
                            <Loader2 className="h-8 w-8 animate-spin text-stone-400" />
                        </div>
                    ) : (
                        <div className="space-y-4">
                            {docs.map(d => (
                                <Card key={d.id}>
                                    <CardHeader className="flex flex-row items-start justify-between">
                                        <div className="flex-1">
                                            <CardTitle>{d.title}</CardTitle>
                                            <CardDescription className="line-clamp-2 mt-1 max-w-lg">{d.content}</CardDescription>
                                        </div>
                                        <div className="flex gap-2 shrink-0 ml-4">
                                            <Button variant="ghost" size="icon" onClick={() => setEditingDoc(d)}><Edit className="h-4 w-4" /></Button>
                                            <ConfirmDialog
                                                trigger={
                                                    <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-red-500" /></Button>
                                                }
                                                title={`Delete "${d.title}"?`}
                                                description="This action cannot be undone. This will permanently delete the document."
                                                onConfirm={() => handleDelete(d.id)}
                                                confirmText="Yes, Delete"
                                            />
                                        </div>
                                    </CardHeader>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="tuner" className="mt-6">
                    <TunerAdminView />
                </TabsContent>
            </Tabs>
        </div>
    );
}
