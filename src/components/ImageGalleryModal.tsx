/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { Project } from '../types';
import { Modal } from './Modal';
import { useProjectAssets } from '../hooks/useProjectAssets';
import { useStorage } from '../hooks/useStorage';
import { useAppContext } from '../contexts/AppContext';
import { UploadCloud, Loader2, AlertTriangle, Trash2 } from 'lucide-react';

interface ImageGalleryModalProps {
  project: Project;
  onClose: () => void;
  onImageSelect: (url: string) => void;
}

export const ImageGalleryModal: React.FC<ImageGalleryModalProps> = ({ project, onClose, onImageSelect }) => {
  const { activeWorkspace } = useAppContext();
  const { assets, isLoading: isLoadingAssets, error: assetsError, refetchAssets } = useProjectAssets(activeWorkspace?.id, project.id);
  const { uploadFile, deleteFile, progress, url: newImageUrl, isLoading: isProcessing, error: storageError } = useStorage();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<'gallery' | 'upload'>('gallery');
  const [imageToDelete, setImageToDelete] = useState<string | null>(null);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !project.id || !activeWorkspace?.id) return;

    const fileExtension = file.name.split('.').pop();
    const path = `workspaces/${activeWorkspace.id}/projects/${project.id}/assets/image_${Date.now()}.${fileExtension}`;
    uploadFile(file, path);
  };

  useEffect(() => {
    if (newImageUrl) {
      refetchAssets();
      setActiveTab('gallery');
    }
  }, [newImageUrl, refetchAssets]);

  const confirmDelete = async () => {
    if (!imageToDelete) return;
    try {
      await deleteFile(imageToDelete);
      setImageToDelete(null);
      refetchAssets();
    } catch (err) {
      // Eroarea este deja gestionată de hook și afișată în consolă.
      // Aici am putea adăuga o notificare specifică pentru utilizator dacă dorim.
    }
  };

  const handleDeleteClick = (e: React.MouseEvent, url: string) => {
    e.stopPropagation(); // Previne selectarea imaginii la click pe ștergere
    setImageToDelete(url);
  };

  const TabButton: React.FC<{ tabId: 'gallery' | 'upload'; children: React.ReactNode }> = ({ tabId, children }) => (
    <button
      onClick={() => setActiveTab(tabId)}
      className={`px-4 py-2 text-sm font-medium rounded-t-lg ${activeTab === tabId ? 'bg-purple-100 text-purple-700 border-b-2 border-purple-600' : 'text-stone-500 hover:text-stone-700'}`}
    >
      {children}
    </button>
  );

  return (
    <Modal title="Image Gallery" onClose={onClose} size="xl">
      {imageToDelete && (
        <Modal title="Confirm Deletion" onClose={() => setImageToDelete(null)} size="sm">
          <p className="text-stone-600">Are you sure you want to delete this image? This action is permanent.</p>
          <img src={imageToDelete} alt="Image to be deleted" className="my-4 rounded-md max-h-48 mx-auto" />
          <div className="flex justify-end gap-3 mt-6">
            <button onClick={() => setImageToDelete(null)} className="px-4 py-2 bg-stone-200 text-stone-800 rounded-md hover:bg-stone-300 transition-colors">
              Cancel
            </button>
            <button onClick={confirmDelete} disabled={isProcessing} className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors disabled:bg-red-400 disabled:cursor-not-allowed flex items-center gap-2">
              {isProcessing && <Loader2 className="animate-spin" size={16} />}
              {isProcessing ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        </Modal>
      )}
      <div className="border-b border-stone-200">
        <nav className="-mb-px flex space-x-4" aria-label="Tabs">
          <TabButton tabId="gallery">Project Assets</TabButton>
          <TabButton tabId="upload">Upload New</TabButton>
        </nav>
      </div>

      <div className="mt-4 min-h-[400px]">
        {activeTab === 'gallery' && (
          <div>
            {isLoadingAssets && <div className="flex justify-center items-center h-48"><Loader2 className="animate-spin text-purple-500" size={32} /></div>}
            {assetsError && <div className="text-red-600"><AlertTriangle className="inline mr-2" /> Failed to load assets.</div>}
            {!isLoadingAssets && assets.length === 0 && <div className="text-center text-stone-500 py-16">No images found in this project. Use the 'Upload New' tab to add some.</div>}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {assets.map(url => {
                const urlKey = url.split('?')[0]; // Folosim URL-ul fără token pentru o cheie stabilă
                return (
                  <div key={urlKey} className="relative group">
                    <button onClick={() => onImageSelect(url)} className="w-full aspect-square bg-stone-100 rounded-md overflow-hidden focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2">
                      <img src={url} alt="Project asset" className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                    </button>
                    <button onClick={(e) => handleDeleteClick(e, url)} className="absolute top-1.5 right-1.5 bg-black bg-opacity-40 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 hover:bg-red-600 transition-all" aria-label="Delete image">
                      <Trash2 size={16} />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        {activeTab === 'upload' && (
          <div className="flex flex-col items-center justify-center h-full p-8">
            {isProcessing ? (<div className="w-full max-w-sm text-center"><p className="font-medium text-purple-700">Uploading...</p><div className="w-full bg-purple-200 rounded-full h-2.5 mt-2"><div className="bg-purple-600 h-2.5 rounded-full" style={{ width: `${progress}%` }}></div></div><p className="text-sm text-purple-600 mt-1">{Math.round(progress)}%</p></div>) : (<><div onClick={handleUploadClick} className="w-full border-2 border-dashed border-stone-300 rounded-lg p-12 text-center cursor-pointer hover:border-purple-400 hover:bg-purple-50 transition-colors"><UploadCloud size={48} className="mx-auto text-stone-400" /><p className="mt-2 text-sm text-stone-600">Click to browse or drag & drop a file</p><p className="text-xs text-stone-500">PNG, JPG, WEBP up to 5MB</p></div><input type="file" ref={fileInputRef} onChange={handleFileSelected} className="hidden" accept="image/png, image/jpeg, image/webp" />{storageError && <p className="text-red-600 text-sm mt-2">Upload failed: {storageError.message}</p>}</>)}
          </div>
        )}
      </div>
    </Modal>
  );
};