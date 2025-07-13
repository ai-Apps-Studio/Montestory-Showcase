/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, serverTimestamp, query, orderBy } from 'firebase/firestore';
import { Loader2, PlusCircle, Edit, Trash2, XCircle } from 'lucide-react';

interface HelpDoc {
    id: string;
    title: string;
    content: string;
    createdAt?: any;
}

const DocsManager: React.FC = () => {
    const [docs, setDocs] = useState<HelpDoc[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [editingDoc, setEditingDoc] = useState<Partial<HelpDoc> | null>(null);

    const fetchDocs = async () => {
        setIsLoading(true);
        const q = query(collection(db, 'docs'), orderBy('createdAt', 'desc'));
        const querySnapshot = await getDocs(q);
        setDocs(querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as HelpDoc)));
        setIsLoading(false);
    };

    useEffect(() => {
        fetchDocs();
    }, []);

    const handleSave = async () => {
        if (!editingDoc || !editingDoc.title || !editingDoc.content) {
            alert("Title and content are required.");
            return;
        }
        setIsLoading(true);
        if (editingDoc.id) {
            const docRef = doc(db, 'docs', editingDoc.id);
            await updateDoc(docRef, { title: editingDoc.title, content: editingDoc.content });
        } else {
            await addDoc(collection(db, 'docs'), {
                title: editingDoc.title,
                content: editingDoc.content,
                createdAt: serverTimestamp()
            });
        }
        setEditingDoc(null);
        await fetchDocs();
    };

    const handleDelete = async (id: string) => {
        if (window.confirm("Are you sure you want to delete this document? This will also remove it from the search index.")) {
            setIsLoading(true);
            await deleteDoc(doc(db, 'docs', id));
            await fetchDocs();
        }
    };

    return (
        <div className="p-6">
            <h2 className="text-3xl font-bold text-purple-700 mb-6">Documentation Manager</h2>
            <p className="text-sm text-stone-600 mb-4">Add or edit articles here. The Semantic Search extension will automatically index the 'content' and 'title' fields.</p>
            <button onClick={() => setEditingDoc({ title: '', content: '' })} className="btn-primary mb-6 flex items-center gap-2">
                <PlusCircle size={18} /> Add New Document
            </button>

            {editingDoc && (
                <div className="mb-6 p-4 border border-purple-200 rounded-lg bg-purple-50">
                    <h3 className="text-xl font-semibold text-purple-600 mb-3">{editingDoc.id ? 'Edit Document' : 'New Document'}</h3>
                    <div className="space-y-4">
                        <input type="text" placeholder="Title" value={editingDoc.title || ''} onChange={e => setEditingDoc({ ...editingDoc, title: e.target.value })} className="form-input" />
                        <textarea placeholder="Content (this will be indexed for search)" value={editingDoc.content || ''} onChange={e => setEditingDoc({ ...editingDoc, content: e.target.value })} rows={8} className="form-input" />
                        <div className="flex gap-2 justify-end">
                            <button onClick={() => setEditingDoc(null)} className="btn-secondary-outline">Cancel</button>
                            <button onClick={handleSave} className="btn-primary" disabled={isLoading}>{isLoading ? <Loader2 className="animate-spin" /> : 'Save'}</button>
                        </div>
                    </div>
                </div>
            )}

            {isLoading && !editingDoc && <Loader2 className="animate-spin mx-auto my-8" />}
            <div className="space-y-3">
                {docs.map(d => (
                    <div key={d.id} className="p-3 bg-white border rounded-md flex justify-between items-start">
                        <div>
                            <h4 className="font-semibold text-stone-800">{d.title}</h4>
                            <p className="text-xs text-stone-500 truncate max-w-md">{d.content}</p>
                        </div>
                        <div className="flex gap-2 shrink-0">
                            <button onClick={() => setEditingDoc(d)} className="p-1 text-blue-600 hover:text-blue-800"><Edit size={16} /></button>
                            <button onClick={() => handleDelete(d.id)} className="p-1 text-red-600 hover:text-red-800"><Trash2 size={16} /></button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default DocsManager;