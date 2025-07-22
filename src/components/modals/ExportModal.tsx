/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { X, Copy, Download, FileZip, Loader2 } from 'lucide-react';
import { Project } from '../../types';

interface ExportModalProps {
  project: Project;
  onClose: () => void;
}

// Helper function to copy text to clipboard and show a toast
const copyToClipboard = (text: string, fieldName: string) => {
  if (!text) {
    toast.error(`${fieldName} is empty!`);
    return;
  }
  navigator.clipboard.writeText(text);
  toast.success(`${fieldName} copied to clipboard!`);
};

export function ExportModal({ project, onClose }: ExportModalProps) {
  const [isZipping, setIsZipping] = useState(false);
  // Use data from etsyListing if available, with fallbacks to project-level data.
  const exportData = useMemo(() => ({
    title: project.etsyListing?.etsyTitle || project.title || '',
    description: project.etsyListing?.etsyDescription || '',
    tags: project.etsyListing?.etsyTags?.join(', ') || '',
  }), [project]);

  // Assuming the final PDF URL is stored in generatedData
  const finalProductUrl = (project.generatedData?.pdfUrl as string) || undefined;

  const handleDownloadImages = async () => {
    const images = project.etsyListing?.images;
    if (!images || images.length === 0) {
      toast.error('No images selected to download.');
      return;
    }

    setIsZipping(true);
    const toastId = toast.loading('Creating zip archive...');

    try {
      const zip = new JSZip();
      
      const imagePromises = images.map(async (image, index) => {
        const response = await fetch(image.url);
        if (!response.ok) throw new Error(`Failed to fetch ${image.url}`);
        const blob = await response.blob();
        // Use a clean filename, e.g., product-title-01.jpg
        const filename = `${project.title.replace(/\s+/g, '-')}-${String(index + 1).padStart(2, '0')}.jpg`;
        zip.file(filename, blob);
      });

      await Promise.all(imagePromises);
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${project.title}_images.zip`);
      toast.success('Archive downloaded!', { id: toastId });
    } catch (error) {
      console.error("Error creating zip file:", error);
      toast.error('Could not create zip file.', { id: toastId });
    } finally {
      setIsZipping(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-2xl">
        <div className="flex justify-between items-center mb-4 border-b pb-3 dark:border-gray-600">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-200">Export for Manual Listing</h3>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
            <X size={24} />
          </button>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Use these assets to quickly create your listing on Etsy.
        </p>

        <div className="space-y-6">
          {/* Title Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Title</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={exportData.title}
                className="flex-grow px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm sm:text-sm"
              />
              <button
                onClick={() => copyToClipboard(exportData.title, 'Title')}
                className="p-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-md"
                title="Copy Title"
              >
                <Copy size={18} />
              </button>
            </div>
          </div>

          {/* Description Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Product Description</label>
            <div className="flex items-start space-x-2">
              <textarea
                readOnly
                value={exportData.description}
                rows={8}
                className="flex-grow px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm sm:text-sm"
              />
              <button
                onClick={() => copyToClipboard(exportData.description, 'Description')}
                className="p-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-md"
                title="Copy Description"
              >
                <Copy size={18} />
              </button>
            </div>
          </div>

          {/* Tags Section */}
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Etsy Tags (comma-separated)</label>
            <div className="flex items-center space-x-2">
              <input
                type="text"
                readOnly
                value={exportData.tags}
                className="flex-grow px-3 py-2 bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm sm:text-sm"
              />
              <button
                onClick={() => copyToClipboard(exportData.tags, 'Tags')}
                className="p-2 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-md"
                title="Copy Tags"
              >
                <Copy size={18} />
              </button>
            </div>
          </div>

          {/* Files Section */}
          <div className="border-t pt-4 dark:border-gray-600">
            <h4 className="text-lg font-medium text-gray-800 dark:text-gray-200 mb-3">Assets</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Final Product Download */}
              <a
                href={finalProductUrl}
                download
                className={`flex items-center justify-center p-4 border-2 border-dashed rounded-lg text-center transition-colors ${
                  finalProductUrl
                    ? 'border-green-500 bg-green-50 dark:bg-green-900/50 hover:bg-green-100 dark:hover:bg-green-900'
                    : 'border-gray-400 bg-gray-100 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
                onClick={(e) => !finalProductUrl && e.preventDefault()}
              >
                <Download className="mr-2" size={20} />
                <span className="font-semibold">Download Final Product (PDF)</span>
              </a>

              {/* Mockup Images Download */}
              <button
                onClick={handleDownloadImages}
                disabled={isZipping || !project.etsyListing?.images?.length}
                className={`flex items-center justify-center p-4 border-2 border-dashed rounded-lg text-center transition-colors ${
                  project.etsyListing?.images?.length
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-900'
                    : 'border-gray-400 bg-gray-100 dark:bg-gray-700 text-gray-500 cursor-not-allowed'
                }`}
              >
                {isZipping ? <Loader2 className="mr-2 animate-spin" size={20} /> : <FileZip className="mr-2" size={20} />}
                <span className="font-semibold">
                  Download Images ({project.etsyListing?.images?.length || 0})
                </span>
              </button>
            </div>
            <p className="text-xs text-gray-400 mt-2">
              The images selected in the Etsy Listing manager can be downloaded here.
            </p>
          </div>
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md shadow-sm focus:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}