/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { useTaxonomies } from '@/core/hooks/useTaxonomies';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Textarea } from 'packages/studio/src/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle } from 'packages/studio/src/components/ui/Card';
import { Modal } from 'packages/studio/src/components/ui/Modal';
import { Loader2, PlusCircle, Edit3, Trash2, Star, AlertTriangle } from 'lucide-react';
import { Label } from 'packages/studio/src/components/ui/Label';
import { Switch } from 'packages/studio/src/components/ui/Switch';
import { ConfirmDialog } from 'packages/studio/src/components/ui/ConfirmDialog';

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
    singularName: 'Category',
    collectionName: 'workshopCategories',
    hasPrompt: false,
  },
  tags: {
    title: 'Manage Tags',
    singularName: 'Tag',
    collectionName: 'workshopTags',
    hasPrompt: false,
  },
  'visual-styles': {
    title: 'Manage Visual Styles',
    singularName: 'Visual Style',
    collectionName: 'visualStyles',
    hasPrompt: true,
  },
};

const TaxonomiesManagerViewComponent: React.FC = () => {
  const { taxonomyType } = useParams<{ taxonomyType: ValidTaxonomyType }>();
  const navigate = useNavigate();
  const [editingItem, setEditingItem] = useState<Partial<TaxonomyItem> | null>(null);

  const config = useMemo(() => taxonomyType ? TAXONOMY_CONFIG[taxonomyType] : null, [taxonomyType]);
  const { items, isLoading, addItem, updateItem, deleteItem } = useTaxonomies(taxonomyType);

  useEffect(() => {
    // Redirect if the taxonomy type from the URL is invalid
    if (!config) navigate('/studio');
  }, [config, navigate]);

  const handleSave = useCallback(async (itemToSave: Partial<TaxonomyItem>) => {
    if (!config) return;
    if (!itemToSave.name?.trim()) { toast.error("Name is required."); return; }

    const toastId = toast.loading('Saving...');
    try {
      if (itemToSave.id) {
        await updateItem(itemToSave.id, itemToSave);
      } else {
        await addItem(itemToSave);
      }
      setEditingItem(null);
      toast.success(`${config.singularName} saved.`, { id: toastId });
    } catch (error) {
      console.error(`Error saving ${config.singularName}:`, error);
      toast.error(`Failed to save.`, { id: toastId });
    }
  }, [config, addItem, updateItem]);

  const handleDelete = useCallback(async (itemId: string) => {
    const toastId = toast.loading('Deleting...');
    try {
      await deleteItem(itemId);
      toast.success('Item deleted.', { id: toastId });
    } catch (error) {
      console.error(`Error deleting item:`, error);
      toast.error(`Failed to delete.`, { id: toastId });
    }
  }, [deleteItem]);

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
                <div className="flex space-x-2 pt-2 border-t border-stone-200 dark:border-stone-700">
                  <Button onClick={() => setEditingItem(item)} variant="outline" size="sm"><Edit3 size={14} className="mr-1" /> Edit</Button>
                  <ConfirmDialog
                    trigger={
                      <Button variant="destructive" size="sm"><Trash2 size={14} className="mr-1" /> Delete</Button>
                    }
                    title={`Delete "${item.name}"?`}
                    description="This action cannot be undone. This will permanently delete the item."
                    onConfirm={() => handleDelete(item.id)}
                    confirmText="Yes, Delete"
                  />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {editingItem && (
        <Modal title={`${editingItem.id ? 'Edit' : 'Add New'} Item`} onClose={() => setEditingItem(null)}>
          <div className="space-y-6">
            <div>
              <Label htmlFor="item-name">Name *</Label>
              <Input id="item-name" type="text" value={editingItem.name || ''} onChange={e => setEditingItem({ ...editingItem, name: e.target.value })} required />
            </div>
            {config.hasPrompt && (
              <div>
                <Label htmlFor="item-prompt">AI Prompt *</Label>
                <Textarea id="item-prompt" value={editingItem.prompt || ''} onChange={e => setEditingItem({ ...editingItem, prompt: e.target.value })} rows={4} required />
              </div>
            )}
            <div className="flex items-center space-x-2">
              <Switch id="isDefault" checked={!!editingItem.isDefault} onCheckedChange={checked => setEditingItem({ ...editingItem, isDefault: checked })} />
              <Label htmlFor="isDefault">Set as Default</Label>
            </div>
            <div className="flex justify-end space-x-2 pt-4 border-t border-stone-200 dark:border-stone-700">
              <Button onClick={() => setEditingItem(null)} variant="outline">Cancel</Button><Button onClick={() => handleSave(editingItem)}>Save</Button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};

export const TaxonomiesManagerView = memo(TaxonomiesManagerViewComponent);