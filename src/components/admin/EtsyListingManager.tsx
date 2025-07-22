/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Project, EtsyListingImage } from '../../types';
import { ExportModal } from '../modals/ExportModal';
import { EtsyPromptGenerator } from './EtsyPromptGenerator';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../../firebase-config';
import toast from 'react-hot-toast';
import { Loader2, Save, Image as ImageIcon, Tag, DollarSign, CheckCircle, XCircle, Upload } from 'lucide-react';

interface EtsyListingManagerProps {
  project: Project;
}

export function EtsyListingManager({ project }: EtsyListingManagerProps) {
  const [listingData, setListingData] = useState(project.etsyListing || { images: [] });
  const [isSaving, setIsSaving] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);

  // MOCK DATA: In a real scenario, these would come from the project's generated assets.
  // For example: const availableImages = project.generatedData?.imageUrls || [];
  const MOCK_AVAILABLE_IMAGES = [
    `https://picsum.photos/seed/${project.id}_1/200/200`,
    `https://picsum.photos/seed/${project.id}_2/200/200`,
    `https://picsum.photos/seed/${project.id}_3/200/200`,
    `https://picsum.photos/seed/${project.id}_4/200/200`,
    `https://picsum.photos/seed/${project.id}_5/200/200`,
    `https://picsum.photos/seed/${project.id}_6/200/200`,
  ];

  useEffect(() => {
    setListingData(project.etsyListing || { images: [] });
  }, [project]);

  const handleSelectImage = (url: string) => {
    if ((listingData.images?.length || 0) >= 10) {
      toast.error('Etsy allows a maximum of 10 images.');
      return;
    }
    if (listingData.images?.some(img => img.url === url)) return; // Already selected

    const newImage: EtsyListingImage = {
      url,
      storagePath: `projects/${project.id}/generated_assets/${url.split('/').pop()}`, // Example path
      altText: '',
    };
    setListingData(prev => ({ ...prev, images: [...(prev.images || []), newImage] }));
  };

  const handleDeselectImage = (url: string) => {
    setListingData(prev => ({ ...prev, images: prev.images?.filter(img => img.url !== url) }));
  };

  const handleAltTextChange = (url: string, altText: string) => {
    setListingData(prev => ({
      ...prev,
      images: prev.images?.map(img => (img.url === url ? { ...img, altText } : img)),
    }));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setListingData(prev => ({ ...prev, [name]: value }));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const projectRef = doc(db, 'projects', project.id);
      await updateDoc(projectRef, {
        etsyListing: listingData
      });
      toast.success('Etsy listing data saved!');
    } catch (error) {
      console.error("Error saving Etsy listing data:", error);
      toast.error('Failed to save data.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Section 1: Text Content Generator */}
      <div className="p-4 border rounded-lg dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><Tag /> Textual Content (Title, Description, Tags)</h3>
        <EtsyPromptGenerator project={project} />
        <p className="text-xs text-gray-500 mt-2">Use the generator above, then copy the results into your listing fields or save them for later.</p>
      </div>

      {/* Section 2: Media Management */}
      <div className="p-4 border rounded-lg dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><ImageIcon /> Media Selection</h3>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Available Project Images</label>
            <p className="text-xs text-gray-500 mb-2">Select up to 10 images for your listing.</p>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2 p-2 bg-gray-100 dark:bg-gray-800/50 rounded-md">
              {MOCK_AVAILABLE_IMAGES.map(url => {
                const isSelected = listingData.images?.some(img => img.url === url);
                return (
                  <button key={url} type="button" onClick={() => handleSelectImage(url)} disabled={isSelected} className="relative aspect-square group focus:outline-none">
                    <img src={url} alt="Available asset" className={`w-full h-full object-cover rounded-md transition-opacity ${isSelected ? 'opacity-40' : 'group-hover:ring-2 ring-purple-500 ring-offset-2 dark:ring-offset-gray-900'}`} />
                    {isSelected && <CheckCircle size={20} className="absolute top-1 right-1 text-white bg-green-500 rounded-full" />}
                  </button>
                )
              })}
            </div>
          </div>

          <div className="border-t dark:border-gray-600 pt-4">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Images Selected for Etsy Listing</label>
            {(!listingData.images || listingData.images.length === 0) && <p className="text-sm text-gray-500 mt-2">No images selected yet.</p>}
            <div className="space-y-3 mt-2">
              {listingData.images?.map((image, index) => (
                <div key={image.url} className="flex items-center gap-3">
                  <span className="text-gray-500 font-mono text-sm">{index + 1}.</span>
                  <img src={image.url} alt="Selected thumbnail" className="w-16 h-16 rounded-md object-cover flex-shrink-0" />
                  <input
                    type="text"
                    placeholder="Enter Alt Text for SEO..."
                    value={image.altText || ''}
                    onChange={(e) => handleAltTextChange(image.url, e.target.value)}
                    className="flex-grow input-style"
                  />
                  <button type="button" onClick={() => handleDeselectImage(image.url)} className="text-red-500 hover:text-red-700 p-1"><XCircle size={20} /></button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Section 3: Listing Details */}
      <div className="p-4 border rounded-lg dark:border-gray-700">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2"><DollarSign /> Pricing & Category</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Price (USD)</label>
            <input
              type="number"
              name="price"
              id="price"
              value={listingData.price || ''}
              onChange={handleInputChange}
              className="mt-1 block w-full input-style"
              placeholder="e.g., 4.99"
            />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Etsy Category ID</label>
            <input
              type="text"
              name="category"
              id="category"
              value={listingData.category || ''}
              onChange={handleInputChange}
              className="mt-1 block w-full input-style"
              placeholder="e.g., 69150353"
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3 mt-6 border-t dark:border-gray-700 pt-6">
        <button
          onClick={handleSave}
          disabled={isSaving}
          className="bg-gray-600 hover:bg-gray-700 text-white font-bold py-2 px-4 rounded-md inline-flex items-center justify-center gap-2"
        >
          {isSaving ? <Loader2 className="animate-spin" /> : <Save />}
          Save Etsy Listing Data
        </button>
        <button
          onClick={() => setIsExportModalOpen(true)}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md inline-flex items-center justify-center gap-2"
        >
          <Upload size={18} />
          Export for Listing
        </button>
      </div>

      {isExportModalOpen && <ExportModal project={project} onClose={() => setIsExportModalOpen(false)} />}
    </div>
  );
}