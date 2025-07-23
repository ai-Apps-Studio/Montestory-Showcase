/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Project } from '../../types';
import toast from 'react-hot-toast';
import { Copy, Download, Loader2 } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';
import { Modal } from './Modal';

interface ExportModalProps {
  project: Project;
  onClose: () => void;
}

const copyToClipboard = (text: string, fieldName: string) => {
  if (!text) {
    toast.error(`No ${fieldName.toLowerCase()} to copy.`);
    return;
  }
  navigator.clipboard.writeText(text).then(() => {
    toast.success(`${fieldName} copied to clipboard!`);
  }).catch(err => {
    console.error('Failed to copy text: ', err);
    toast.error('Failed to copy.');
  });
};

const fetchFile = async (url: string): Promise<Blob> => {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.statusText}`);
    return response.blob();
};

export function ExportModal({ project, onClose }: ExportModalProps) {
  const [isZipping, setIsZipping] = useState(false);
  const { etsyListing } = project;

  const handleDownloadImages = async () => {
    if (!etsyListing?.images || etsyListing.images.length === 0) {
      toast.error('No images selected to download.');
      return;
    }
    setIsZipping(true);
    const toastId = toast.loading('Preparing image archive...');
    try {
      const zip = new JSZip();
      const imagePromises = etsyListing.images.map(async (image, index) => {
        try {
            const blob = await fetchFile(image.url);
            const fileExtension = image.url.split('.').pop()?.split('?')[0] || 'jpg';
            zip.file(`image_${index + 1}.${fileExtension}`, blob);
        } catch (e) {
            console.error(`Could not add ${image.url} to zip`, e);
        }
      });
      await Promise.all(imagePromises);
      const content = await zip.generateAsync({ type: 'blob' });
      saveAs(content, `${project.title || 'project'}_etsy_images.zip`);
      toast.success('Image archive downloaded!', { id: toastId });
    } catch (error) {
      console.error('Error creating zip file:', error);
      toast.error('Failed to create image archive.', { id: toastId });
    } finally {
      setIsZipping(false);
    }
  };

  const title = etsyListing?.title || project.title;
  const description = etsyListing?.description || '';
  const tags = etsyListing?.tags || '';

  const footer = (
    <button type="button" onClick={onClose} className="bg-white dark:bg-gray-700 py