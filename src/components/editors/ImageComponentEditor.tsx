/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { WorkshopComponent } from '../../types';
import { Image as ImageIcon } from 'lucide-react';

interface ImageComponentEditorProps {
  component: WorkshopComponent;
  onSelectImage: (componentId: string) => void;
}

export const ImageComponentEditor: React.FC<ImageComponentEditorProps> = ({ component, onSelectImage }) => {
  return (
    <div className="p-4 bg-white">
      <div className="aspect-video w-full bg-stone-200 rounded-md flex items-center justify-center relative border-2 border-dashed border-stone-300">
        {component.content && typeof component.content === 'string' && component.content.startsWith('http') ? (
          <img src={component.content} alt={component.title} className="object-contain w-full h-full" />
        ) : (
          <ImageIcon size={48} className="text-stone-400" />
        )}
        <button onClick={() => onSelectImage(component.id)} className="absolute top-2 right-2 px-3 py-1.5 bg-white text-stone-800 text-sm font-medium rounded-md shadow-md hover:bg-stone-100 transition-colors">Select Image</button>
      </div>
    </div>
  );
};