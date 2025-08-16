/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, FormEvent } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '@/firebase.ts';
import toast from 'react-hot-toast';
import { Loader2, UploadCloud } from 'lucide-react';
import { Project } from '../../types';
import { Modal } from '../../../../../src/components/ui/Modal'; // Asigurăm importul explicit

interface ProjectMetadataEditorProps {
  project: Project;
  onClose: () => void;
}

export function ProjectMetadataEditor({ project, onClose }: ProjectMetadataEditorProps) {
  const [listingUrl, setListingUrl] = useState('');
  const [marketplaceStatus, setMarketplaceStatus] = useState<'private' | 'live'>('private');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [coverImagePreview, setCoverImagePreview] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setListingUrl(project.etsyListing?.listingUrl || '');
    setMarketplaceStatus(project.marketplaceStatus === 'live' ? 'live' : 'private');
    setCoverImagePreview(project.marketplaceData?.coverImageUrl || project.previewImageUrl || '');
  }, [project]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setCoverImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    let finalCoverImageUrl = project.marketplaceData?.coverImageUrl || project.previewImageUrl || '';

    try {
      if (imageFile) {
        const toastId = toast.loading('Uploading cover image...');
        const storageRef = ref(storage, `projects/${project.id}/marketplace_cover.jpg`);
        const snapshot = await uploadBytes(storageRef, imageFile);
        finalCoverImageUrl = await getDownloadURL(snapshot.ref);
        toast.success('Image uploaded successfully!', { id: toastId });
      }

      const projectRef = doc(db, 'projects', project.id);
      await updateDoc(projectRef, { 
        'marketplaceStatus': marketplaceStatus,
        'marketplaceData.coverImageUrl': finalCoverImageUrl,
        'etsyListing.listingUrl': listingUrl,
      });

      toast.success(`Project "${project.title}" updated!`);
      onClose();

    } catch (error) {
      console.error("Error updating project metadata:", error);
      toast.error("Failed to update project. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const modalFooter = (
    <>
      <button type="button" onClick={onClose} className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none">Cancel</button>
      <button type="submit" form="metadata-form" disabled={isSaving} className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed">
        {isSaving && <Loader2 className="animate-spin -ml-1 mr-2 h-5 w-5" />}
        Save Changes
      </button>
    </>
  );

  return (
    <Modal title="Edit Portfolio & Marketplace Details" onClose={onClose} footer={modalFooter}>
      <form id="metadata-form" onSubmit={handleSave} className="space-y-4">
        <p className="text-sm text-gray-500">Project: <span className="font-medium text-purple-600">{project.title}</span></p>
        <div>
          <label htmlFor="listingUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Etsy Listing URL</label>
          <input type="url" id="listingUrl" value={listingUrl} onChange={(e) => setListingUrl(e.target.value)} className="mt-1 block w-full input-style" placeholder="https://yourshop.etsy.com/listing/..."/>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Marketplace Cover Image</label>
          <div className="mt-1 flex items-center space-x-4">
            {coverImagePreview && <img src={coverImagePreview} alt="Cover preview" className="w-20 h-20 object-cover rounded-md" />}
            <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-700 py-2 px-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-purple-500">
              <UploadCloud size={16} className="inline-block mr-2" />
              <span>{coverImagePreview ? 'Change' : 'Upload'}</span>
              <input id="file-upload" name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
            </label>
          </div>
        </div>
        <div className="flex items-start">
          <div className="flex items-center h-5"><input id="marketplaceStatus" name="marketplaceStatus" type="checkbox" checked={marketplaceStatus === 'live'} onChange={(e) => setMarketplaceStatus(e.target.checked ? 'live' : 'private')} className="focus:ring-purple-500 h-4 w-4 text-purple-600 border-gray-300 rounded"/></div>
          <div className="ml-3 text-sm">
            <label htmlFor="marketplaceStatus" className="font-medium text-gray-700 dark:text-gray-300">Publish to Public Portfolio</label>
            <p className="text-gray-500">If checked, this project will appear on the landing page.</p>
          </div>
        </div>
      </form>
    </Modal>
  );
}