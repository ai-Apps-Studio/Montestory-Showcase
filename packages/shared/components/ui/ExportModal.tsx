/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import toast from 'react-hot-toast';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Project } from '../../../studio/src/types';
import { Modal } from './Modal';
import { Copy, Download, Image as ImageIcon, Tag, Type, FileText } from 'lucide-react';

interface ExportModalProps {
  project: Project;
  onClose: () => void;
}

// Funcție ajutătoare pentru a copia text în clipboard și a afișa o notificare
const copyToClipboard = (text: string, fieldName: string) => {
  if (!text) {
    toast.error(`${fieldName} is empty.`);
    return;
  }
  navigator.clipboard.writeText(text).then(() => {
    toast.success(`${fieldName} copied to clipboard!`);
  }).catch(err => {
    console.error(`Could not copy ${fieldName}: `, err);
    toast.error(`Failed to copy ${fieldName}.`);
  });
};

// Componentă ajutătoare pentru fiecare câmp exportabil
const ExportField = ({ icon, label, content, onCopy }: { icon: React.ReactNode, label: string, content: string, onCopy: () => void }) => (
  <div>
    <label className="flex items-center text-sm font-bold text-gray-800 dark:text-gray-200 mb-1">
      {icon}
      <span className="ml-2">{label}</span>
    </label>
    <div className="relative">
      <textarea
        readOnly
        value={content}
        className="w-full p-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-sm font-mono"
        rows={label === 'Description' ? 8 : 2}
        placeholder={`No ${label.toLowerCase()} available.`}
      />
      <button
        onClick={onCopy}
        className="absolute top-2 right-2 p-1 text-gray-500 hover:text-purple-600 dark:hover:text-purple-400 disabled:opacity-50"
        title={`Copy ${label}`}
        disabled={!content}
      >
        <Copy size={16} />
      </button>
    </div>
  </div>
);

export function ExportModal({ project, onClose }: ExportModalProps) {
  const { etsyListing } = project;

  if (!etsyListing) {
    return (
      <Modal title="Export Error" onClose={onClose}>
        <p>No listing data available for this project.</p>
      </Modal>
    );
  }

  const handleDownloadImages = async () => {
    if (!etsyListing.imageUrls || etsyListing.imageUrls.length === 0) {
      toast.error('No images to download.');
      return;
    }

    const toastId = toast.loading('Preparing images for download...');
    const zip = new JSZip();

    try {
      const imagePromises = etsyListing.imageUrls.map(async (url, index) => {
        // Folosim un proxy, dacă este necesar, pentru a evita problemele de CORS
        const fetchUrl = `https://cors-anywhere.herokuapp.com/${url}`;
        const response = await fetch(fetchUrl);
        if (!response.ok) {
          throw new Error(`Failed to fetch image: ${url}`);
        }
        const blob = await response.blob();
        const filename = `image_${index + 1}.${blob.type.split('/')[1] || 'jpg'}`;
        zip.file(filename, blob);
      });

      await Promise.all(imagePromises);

      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${project.title || 'project'}_images.zip`);
      toast.success('Images downloaded!', { id: toastId });
    } catch (error) {
      console.error('Error creating zip file:', error);
      toast.error('Failed to download images. Check console for details.', { id: toastId });
    }
  };

  const footer = (
    <button
      type="button"
      onClick={onClose}
      className="bg-white dark:bg-gray-700 py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none"
    >
      Close
    </button>
  );

  return (
    <Modal title={`Export Materials for "${project.title}"`} onClose={onClose} footer={footer}>
      <div className="space-y-6">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Use the copy buttons to easily transfer this information to your Etsy listing. Download all images as a single ZIP file.
        </p>

        <ExportField
          icon={<Type size={16} />}
          label="Title"
          content={etsyListing.title || ''}
          onCopy={() => copyToClipboard(etsyListing.title || '', 'Title')}
        />

        <ExportField
          icon={<FileText size={16} />}
          label="Description"
          content={etsyListing.description || ''}
          onCopy={() => copyToClipboard(etsyListing.description || '', 'Description')}
        />

        <ExportField
          icon={<Tag size={16} />}
          label="Tags"
          content={etsyListing.tags?.join(', ') || ''}
          onCopy={() => copyToClipboard(etsyListing.tags?.join(', ') || '', 'Tags')}
        />

        <div>
          <label className="flex items-center text-sm font-bold text-gray-800 dark:text-gray-200 mb-2">
            <ImageIcon size={16} />
            <span className="ml-2">Images</span>
          </label>
          <button
            onClick={handleDownloadImages}
            disabled={!etsyListing.imageUrls || etsyListing.imageUrls.length === 0}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            <Download size={16} className="mr-2" />
            Download All Images ({etsyListing.imageUrls?.length || 0}) as .zip
          </button>
        </div>
      </div>
    </Modal>
  );
}
