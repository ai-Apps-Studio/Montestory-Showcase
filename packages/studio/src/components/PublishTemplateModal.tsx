/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Project } from '../types';
import { useAppContext } from '../contexts/AppContext';
import { Modal } from './Modal';
import { Loader2 } from 'lucide-react';

interface PublishTemplateModalProps {
  project: Project;
  onClose: () => void;
}

export const PublishTemplateModal: React.FC<PublishTemplateModalProps> = ({ project, onClose }) => {
  const { publishProjectAsTemplate } = useAppContext();
  const [description, setDescription] = useState(project.description || '');
  const [price, setPrice] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      await publishProjectAsTemplate(project, { description, price });
      onClose(); // Închide modalul la succes
    } catch (err: any) {
      setError(err.message || "An unknown error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal title={`Publish "${project.title}" to Showcase`} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="template-description" className="block text-sm font-medium text-stone-700">
            Showcase Description
          </label>
          <p className="text-xs text-stone-500 mb-2">
            This description will be shown in the Showcase. Make it appealing!
          </p>
          <textarea id="template-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="form-input w-full" required />
        </div>
        <div>
          <label htmlFor="template-price" className="block text-sm font-medium text-stone-700">
            Price (USD)
          </label>
          <p className="text-xs text-stone-500 mb-2">
            Set a price for your template. Use 0 for a free template.
          </p>
          <input type="number" id="template-price" value={price} onChange={(e) => setPrice(Number(e.target.value))} min="0" step="0.01" className="form-input w-full" required />
        </div>
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 bg-stone-200 text-stone-800 rounded-md hover:bg-stone-300 transition-colors">
            Cancel
          </button>
          <button type="submit" disabled={isSubmitting} className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 transition-colors disabled:bg-purple-400 disabled:cursor-not-allowed flex items-center gap-2">
            {isSubmitting && <Loader2 className="animate-spin" size={16} />}
            {isSubmitting ? 'Submitting...' : 'Submit for Review'}
          </button>
        </div>
      </form>
    </Modal>
  );
};