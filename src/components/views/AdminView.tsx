/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useCallback } from 'react';
import { db } from '@/firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  query,
  orderBy,
  onSnapshot,
  Timestamp,
} from 'firebase/firestore';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Loader2, PlusCircle, Edit, Trash2, ShieldAlert, BookText, Wrench } from 'lucide-react';
import toast from 'react-hot-toast';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { useAppState } from '@/contexts/AppContext';
import { TunerAdminView } from './TunerAdminView';

interface HelpDoc {
    id: string;
    title: string;
    content: string;
    createdAt: Timestamp;
}

export function AdminView() {
    const { isAdmin } = useAppState();
    const [docs, setDocs] = useState<HelpDoc[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingDoc, setEditingDoc] = useState<Partial<HelpDoc> | null>(null);

    // Set up a real-time listener for the documents collection
    useEffect(() => {
        // Only fetch data if the user is confirmed to be an admin
        if (!isAdmin) {
            setIsLoading(false);
            return;
        }

        const docsCollectionRef = collection(db, 'docs');
        const q = query(docsCollectionRef, orderBy('createdAt', 'desc'));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const fetchedDocs = snapshot.docs.map((doc) => ({ ...doc.data(), id: doc.id } as HelpDoc));
            setDocs(fetchedDocs);
            setIsLoading(false);
        }, (error) => {
            console.error("Error fetching documents: ", error);
            toast.error("Failed to fetch documentation.");
            setIsLoading(false);
        });

        // Cleanup the listener when the component unmounts
        return () => unsubscribe();
    }, [isAdmin]); // Re-run effect if admin status changes

    const handleSave = useCallback(async () => {
        if (!editingDoc || !editingDoc.title?.trim() || !editingDoc.content?.trim()) {
            toast.error("Title and content are required.");
            return;
        }
        setIsSubmitting(true);
        try {
            const { id, title, content } = editingDoc;
            if (id) {
                const docRef = doc(db, 'docs', id);
                await updateDoc(docRef, { title, content });
                toast.success("Document updated successfully!");
            } else {
                const docsCollectionRef = collection(db, 'docs');
                await addDoc(docsCollectionRef, { title, content, createdAt: serverTimestamp() });
                toast.success("Document created successfully!");
            }
            setEditingDoc(null);
        } catch (error) {
            console.error("Error saving document: ", error);
            toast.error("Failed to save document.");
        } finally {
            setIsSubmitting(false);
        }
    }, [editingDoc]);

    const handleDelete = useCallback(async (id: string) => {
        if (window.confirm("Are you sure you want to delete this document? This action cannot be undone.")) {
            try {
                await deleteDoc(doc(db, 'docs', id));
                toast.success("Document deleted.");
            } catch (error) {
                console.error("Error deleting document: ", error);
                toast.error("Failed to delete document.");
            }
        }
    }, []);

    if (!isAdmin && !isLoading) {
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
                                    <label htmlFor="title" className="block text-sm font-medium mb-1">Title</label>
                                    <Input id="title" placeholder="Document Title" value={editingDoc.title || ''} onChange={e => setEditingDoc({ ...editingDoc, title: e.target.value })} />
                                </div>
                                <div>
                                    <label htmlFor="content" className="block text-sm font-medium mb-1">Content (Markdown supported)</label>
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

                    {isLoading ? (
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
                                            <Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)}><Trash2 className="h-4 w-4 text-red-500" /></Button>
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
