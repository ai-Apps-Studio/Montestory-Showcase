/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { X, ImageIcon } from 'lucide-react';

interface Image {
  id: string;
  url: string;
  alt: string;
}

interface ImageGalleryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectImage: (imageUrl: string) => void;
  images: Image[];
  isLoading?: boolean;
}

export const ImageGalleryModal: React.FC<ImageGalleryModalProps> = ({
  isOpen,
  onClose,
  onSelectImage,
  images,
  isLoading = false,
}) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={onClose}>
      <div
        className="relative m-4 flex h-[90vh] w-[90vw] max-w-6xl flex-col rounded-lg bg-white shadow-2xl dark:bg-stone-800"
        onClick={(e) => e.stopPropagation()}
      >
        <header className="flex items-center justify-between border-b border-stone-200 p-4 dark:border-stone-700">
          <h2 className="text-xl font-semibold text-stone-800 dark:text-stone-100">Image Gallery</h2>
          <button
            onClick={onClose}
            className="rounded-full p-2 text-stone-500 hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-700 dark:hover:text-stone-100"
          >
            <X className="h-6 w-6" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-6">
          {isLoading && <p className="text-center text-stone-500 dark:text-stone-400">Loading images...</p>}
          {!isLoading && images.length === 0 && (
            <div className="flex flex-col items-center justify-center text-stone-500 dark:text-stone-400">
              <ImageIcon className="mb-2 h-12 w-12" />
              <p>No images found in the gallery.</p>
            </div>
          )}
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
            {images.map((image) => (
              <div key={image.id} className="group cursor-pointer overflow-hidden rounded-md" onClick={() => onSelectImage(image.url)}>
                <img src={image.url} alt={image.alt} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};