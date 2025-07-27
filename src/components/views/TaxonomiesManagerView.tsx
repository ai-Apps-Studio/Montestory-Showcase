/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { collection, query, orderBy, onSnapshot, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import toast from 'react-hot-toast';

import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';

import { PageHeader } from '@/components/ui/PageHeader';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Loader2, PlusCircle, Edit3, Trash2, Star, AlertTriangle } from 'lucide-react';

interface TaxonomyItem {
  id: string;
  name: string;
  slug?: string;
  prompt?: string;
  isDefault?: boolean;
}

type ValidTaxonomyType = 'categories' | 'tags' | 'visual-styles';

const TAXONOMY_CONFIG = {
  categories: {
    title: 'Manage Categories',
    collectionName: 'workshopCategories',
    hasPrompt: false,
  },
  tags: {
    title: 'Manage Tags',
    collectionName: 'workshopTags',
    hasPrompt: false,
  },
  'visual-styles': {
    title: 'Manage Visual Styles',
    collectionName: 'visualStyles',
    hasPrompt: true,
  },
};

const TaxonomiesManagerViewComponent: React.FC = () => {
  const { taxonomyType } = useParams<{ taxonomyType: ValidTaxonomyType }>();
  const navigate = useNavigate();
  const { activeWorkspace } = useAppState();

  const [items, setItems] = useState<TaxonomyItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingItem, setEditingItem] = useState<Partial<TaxonomyItem> | null>(null);

  const config = useMemo(() => taxonomyType ? TAXONOMY_CONFIG[taxonomyType] : null, [taxonomyType]);

  useEffect(() => {
    if (!config || !activeWorkspace) {
      if (!config) navigate('/studio'); // Redirect if the taxonomy type is invalid
      return;
    }

    setIsLoading(true);
    const collectionRef = collection(db, "workspaces", activeWorkspace.id, config.collectionName);
    const q = query(collectionRef, orderBy("name"));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedItems = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TaxonomyItem));
      setItems(fetchedItems);
      setIsLoading(false);
    }, (error) => {
      console.error(`Error fetching ${config.title}:`, error);
      toast.error(`Failed to load ${config.title.toLowerCase()}.`);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [config, activeWorkspace, navigate]);

  const handleSave = async (itemToSave: Partial<TaxonomyItem>) => {
    if (!activeWorkspace || !config) { toast.error("Active workspace not set."); return; }
    if (!itemToSave.name?.trim()) { toast.error("Name is required."); return; }

    const toastId = toast.loading('Saving...');
    const collRef = collection(db, "workspaces", activeWorkspace.id, config.collectionName);

    try {
      if (itemToSave.id) {
        const itemRef = doc(collRef, itemToSave.id);
        await updateDoc(itemRef, { ...itemToSave, updatedAt: serverTimestamp() });
      } else {
        let dataToCreate: any = { ...itemToSave, createdAt: serverTimestamp() };
        if (config.collectionName === 'workshopCategories' || config.collectionName === 'workshopTags') {
          const baseSlug = itemToSave.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
          dataToCreate.slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;
        }
        await addDoc(collRef, dataToCreate);
      }
      setEditingItem(null);
      toast.success(`${config.title.slice(7, -1)} saved.`, { id: toastId });
    } catch (error) {
      console.error(`Error saving ${config.title.slice(7, -1)}:`, error);
      toast.error(`Failed to save.`, { id: toastId });
    }
  };

  const handleDelete = async (itemId: string) => {
    if (!activeWorkspace || !config) { toast.error("Active workspace not set."); return; }
    if (!window.confirm(`Are you sure you want to delete this item?`)) return;

    const toastId = toast.loading('Deleting...');
    try {
      await deleteDoc(doc(db, "workspaces", activeWorkspace.id, config.collectionName, itemId));
      toast.success('Item deleted.', { id: toastId });
    } catch (error) {
      console.error(`Error deleting item:`, error);
      toast.error(`Failed to delete.`, { id: toastId });
    }
  };

  if (!config) {
    return (
      <div className="p-6 text-center">
        <AlertTriangle className="mx-auto text-red-500" size={48} />
        <PageHeader title="Invalid Page" description="The page you are looking for does not exist." />
        <Button onClick={() => navigate('/studio')}>Go to Studio</Button>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader title={config.title} description={`Add, edit, or remove ${taxonomyType} for your workspace.`} />
      <div className="mt-6">
        <Button onClick={() => setEditingItem({ name: '', isDefault: false })} disabled={isLoading}>
          <PlusCircle size={16} className="mr-2" /> Add New
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center items-center p-8 h-full mt-8">
          <Loader2 className="animate-spin text-purple-500" size={32} />
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map(item => (
            <Card key={item.id}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span className="truncate">{item.name}</span>
                  {item.isDefault && <Star size={16} className="text-yellow-500 ml-2 shrink-0" title="Default" />}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {item.slug && <p className="text-xs text-stone-500">Slug: {item.slug}</p>}
                {item.prompt && <p className="text-sm text-stone-600 truncate" title={item.prompt}>Prompt: {item.prompt}</p>}
                <div className="flex space-x-2 pt-2 border-t">
                  <Button onClick={() => setEditingItem(item)} variant="outline" size="sm"><Edit3 size={14} className="mr-1" /> Edit</Button>
                  <Button onClick={() => handleDelete(item.id)} variant="destructive" size="sm"><Trash2 size={14} className="mr-1" /> Delete</Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editingItem && (
        <Modal title={`${editingItem.id ? 'Edit' : 'Add New'} Item`} onClose={() => setEditingItem(null)}>
          <div className="space-y-4">
            <div><label className="form-label">Name *</label><Input type="text" value={editingItem.name || ''} onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} required /></div>
            {config.hasPrompt && (
              <div><label className="form-label">AI Prompt *</label><Textarea value={editingItem.prompt || ''} onChange={e => setEditingItem({ ...editingItem, prompt: e.target.value })} rows={4} required /></div>
            )}
            <div className="flex items-center"><Input type="checkbox" id="isDefault" checked={!!editingItem.isDefault} onChange={e => setEditingItem({ ...editingItem, isDefault: e.target.checked })} className="w-auto" /><label htmlFor="isDefault" className="ml-2 text-sm text-stone-700">Set as Default</label></div>
            <div className="flex justify-end space-x-2 pt-4 border-t"><Button onClick={() => setEditingItem(null)} variant="outline">Cancel</Button><Button onClick={() => handleSave(editingItem)}>Save</Button></div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export const TaxonomiesManagerView = memo(TaxonomiesManagerViewComponent);