/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import { db } from '@/firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Loader2, PlusCircle, Edit, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface HelpDoc {
    id: string;
    title: string;
    content: string;
    createdAt?: any;
}

export function AdminView() {
    const [docs, setDocs] = useState<HelpDoc[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingDoc, setEditingDoc] = useState<Partial<HelpDoc> | null>(null);

    const docsCollectionRef = collection(db, 'docs');

    const fetchDocs = async () => {
        setIsLoading(true);
        try {
            const q = query(docsCollectionRef, orderBy('createdAt', 'desc'));
            const data = await getDocs(q);
            setDocs(data.docs.map((doc) => ({ ...doc.data(), id: doc.id } as HelpDoc)));
        } catch (error) {
            console.error("Error fetching documents: ", error);
            toast.error("Failed to fetch documentation.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDocs();
    }, []);

    const handleSave = async () => {
        if (!editingDoc || !editingDoc.title || !editingDoc.content) {
            toast.error("Title and content are required.");
            return;
        }
        setIsSubmitting(true);
        try {
            if (editingDoc.id) {
                const docRef = doc(db, 'docs', editingDoc.id);
                await updateDoc(docRef, { title: editingDoc.title, content: editingDoc.content });
                toast.success("Document updated successfully!");
            } else {
                await addDoc(docsCollectionRef, {
                    title: editingDoc.title,
                    content: editingDoc.content,
                    createdAt: serverTimestamp()
                });
                toast.success("Document created successfully!");
            }
            setEditingDoc(null);
            await fetchDocs();
        } catch (error) {
            console.error("Error saving document: ", error);
            toast.error("Failed to save document.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: string) => {
        if (window.confirm("Are you sure you want to delete this document?")) {
            setIsLoading(true);
            try {
                await deleteDoc(doc(db, 'docs', id));
                toast.success("Document deleted.");
                await fetchDocs();
            } catch (error) {
                console.error("Error deleting document: ", error);
                toast.error("Failed to delete document.");
                setIsLoading(false);
            }
        }
    };

    return (
        <div className="container mx-auto p-4">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Documentation Manager</h1>
                <Button onClick={() => setEditingDoc({ title: '', content: '' })}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add New Document
                </Button>
            </div>

            {/* Form for adding/editing */}
            {editingDoc && (
                <div className="mb-6 p-6 border rounded-lg bg-stone-50 dark:bg-stone-800/20 space-y-4">
                    <h2 className="text-xl font-semibold">{editingDoc.id ? 'Edit Document' : 'Create New Document'}</h2>
                    <div>
                        <label htmlFor="title" className="block text-sm font-medium mb-1">Title</label>
                        <Input
                            id="title"
                            placeholder="Document Title"
                            value={editingDoc.title || ''}
                            onChange={e => setEditingDoc({ ...editingDoc, title: e.target.value })}
                        />
                    </div>
                    <div>
                        <label htmlFor="content" className="block text-sm font-medium mb-1">Content</label>
                        <textarea
                            id="content"
                            rows={10}
                            placeholder="Write the document content here..."
                            value={editingDoc.content || ''}
                            onChange={e => setEditingDoc({ ...editingDoc, content: e.target.value })}
                            className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                        />
                    </div>
                    <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setEditingDoc(null)}>Cancel</Button>
                        <Button onClick={handleSave} isLoading={isSubmitting}>Save Document</Button>
                    </div>
                </div>
            )}

            {/* List of existing documents */}
            {isLoading ? (
                <div className="flex justify-center items-center p-10">
                    <Loader2 className="h-8 w-8 animate-spin" />
                </div>
            ) : (
                <div className="space-y-4">
                    {docs.map(d => (
                        <div key={d.id} className="p-4 border rounded-lg bg-white dark:bg-stone-900 flex justify-between items-center">
                            <div>
                                <h3 className="font-semibold text-lg">{d.title}</h3>
                                <p className="text-sm text-stone-500 dark:text-stone-400 line-clamp-2">{d.content}</p>
                            </div>
                            <div className="flex gap-2 shrink-0 ml-4">
                                <Button variant="ghost" size="icon" onClick={() => setEditingDoc(d)}>
                                    <Edit className="h-4 w-4" />
                                </Button>
                                <Button variant="ghost" size="icon" onClick={() => handleDelete(d.id)}>
                                    <Trash2 className="h-4 w-4 text-red-500" />
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}