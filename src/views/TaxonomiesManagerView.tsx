/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { PlusCircle, Edit3, Trash2, Star } from 'lucide-react';
import { collection, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import type { UserWorkspace, VisualStyle } from '../types';
import { db } from '../firebase';
import { Modal } from '../components/Modal';

export const TaxonomiesManagerView: React.FC<{
    title: string;
    items: Array<{id: string; name: string; slug?: string; prompt?: string; isDefault?: boolean }>;
    collectionName: "workshopCategories" | "workshopTags" | "visualStyles";
    activeWorkspace: UserWorkspace | null;
    setIsLoading: (loading: boolean) => void;
    setErrorMessage: (message: string | null) => void;
    setInfoMessage: (message: string | null) => void;
}> = ({ title, items, collectionName, activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage }) => {
    
    type T = {id: string; name: string; slug?: string; prompt?: string; isDefault?: boolean };
    const [editingItem, setEditingItem] = useState<Partial<T> | null>(null);

    const handleSave = async (itemToSave: Partial<T>) => {
      if (!activeWorkspace) { setErrorMessage("Active workspace not set."); return; }
      if (!itemToSave.name) { setErrorMessage("Name is required."); return; }
      setIsLoading(true);
      const collRef = collection(db, "workspaces", activeWorkspace.id, collectionName);
      try {
        if (itemToSave.id) {
          const itemRef = doc(collRef, itemToSave.id);
          await updateDoc(itemRef, { ...itemToSave, updatedAt: serverTimestamp() });
        } else {
          let dataToCreate: any = { ...itemToSave, createdAt: serverTimestamp() };
          if (collectionName === 'workshopCategories' || collectionName === 'workshopTags') {
            const baseSlug = itemToSave.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
            dataToCreate.slug = `${baseSlug}-${Date.now().toString().slice(-4)}`; 
          }
          await addDoc(collRef, dataToCreate);
        }
        setEditingItem(null);
        setInfoMessage(`${title.slice(0,-1)} saved.`);
      } catch (error) { console.error(`Error saving ${title.slice(0,-1)}:`, error); setErrorMessage(`Failed to save ${title.slice(0,-1)}.`);}
      setIsLoading(false);
    };

    const handleDelete = async (itemId: string) => {
      if (!activeWorkspace) { setErrorMessage("Active workspace not set."); return; }
      if (!confirm(`Are you sure you want to delete this ${title.slice(0,-1)}?`)) return;
      setIsLoading(true);
      try {
        await deleteDoc(doc(db, "workspaces", activeWorkspace.id, collectionName, itemId));
        setInfoMessage(`${title.slice(0,-1)} deleted.`);
      } catch (error) { console.error(`Error deleting ${title.slice(0,-1)}:`, error); setErrorMessage(`Failed to delete ${title.slice(0,-1)}.`);}
      setIsLoading(false);
    };
    
    return (
      <div className="p-6">
        <h2 className="text-3xl font-bold text-purple-700 mb-6">{title}</h2>
        <button onClick={() => setEditingItem({ name: '' })} className="btn-primary mb-6 flex items-center gap-1.5"><PlusCircle size={16}/> Add New {title.slice(0,-1)}</button>
        {editingItem && (
          <Modal title={`${editingItem.id ? 'Edit' : 'Add New'} ${title.slice(0,-1)}`} onClose={() => setEditingItem(null)}>
            <div className="space-y-4">
              <div><label className="form-label">Name *</label><input type="text" value={editingItem.name || ''} onChange={e => setEditingItem({...editingItem, name: e.target.value})} className="form-input mt-1" required/></div>
              {collectionName === 'visualStyles' && (
                  <div><label className="form-label">AI Prompt *</label><textarea value={(editingItem as Partial<VisualStyle>).prompt || ''} onChange={e => setEditingItem({...editingItem, prompt: e.target.value})} rows={4} className="form-input mt-1" required/></div>
              )}
               <div className="flex items-center">
                  <input type="checkbox" id="isDefault" checked={!!editingItem.isDefault} onChange={e => setEditingItem({...editingItem, isDefault: e.target.checked})} className="form-checkbox" />
                  <label htmlFor="isDefault" className="ml-2 text-sm text-stone-700">Set as Default</label>
              </div>
              <div className="flex justify-end space-x-2"><button onClick={() => setEditingItem(null)} className="btn-secondary-outline">Cancel</button><button onClick={() => handleSave(editingItem)} className="btn-primary">Save</button></div>
            </div>
          </Modal>
        )}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map(item => (
            <div key={item.id} className="bg-white p-4 rounded-lg shadow border border-purple-100">
              <h3 className="text-lg font-semibold text-purple-600">{item.name} {item.isDefault && <Star size={14} className="inline text-yellow-500 ml-1"/>}</h3>
              {item.slug && <p className="text-xs text-stone-500">Slug: {item.slug}</p>}
              {item.prompt && <p className="text-xs text-stone-500 truncate" title={item.prompt}>Prompt: {item.prompt.substring(0,50)}...</p>}
              <div className="mt-3 flex space-x-2">
                <button onClick={() => setEditingItem(item)} className="btn-secondary-sm flex items-center gap-1"><Edit3 size={12}/> Edit</button>
                <button onClick={() => handleDelete(item.id)} className="btn-danger-sm flex items-center gap-1"><Trash2 size={12}/> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
};