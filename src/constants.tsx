/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import type { ComponentTypeDefinition } from './types';

export const AVAILABLE_COMPONENT_TYPES: ComponentTypeDefinition[] = [
  {
    id: 'coloringPage',
    name: 'Coloring Page',
    renderConfigEditor: (currentConfig, onConfigChange) => (
      <div>
        <label htmlFor="coloringPageSubject" className="block text-sm font-medium text-stone-700">Primary Subject/Theme for Image</label>
        <input
          type="text"
          id="coloringPageSubject"
          name="imageSubject"
          className="form-input mt-1"
          value={currentConfig.imageSubject || ""}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => onConfigChange('imageSubject', e.target.value)}
          placeholder="e.g., Friendly Dragon, Space Adventure"
        />
        <p className="text-xs text-stone-500 mt-1">This subject will guide the AI image generation for this specific coloring page.</p>
      </div>
    )
  },
  { id: 'certificate', name: 'Certificate of Achievement' },
  { id: 'activitySheet', name: 'Activity Sheet' },
  { id: 'instructionGuide', name: 'Instruction Guide' },
  { id: 'storyPage', name: 'Story Page' },
  {
    id: 'customText',
    name: 'Custom Text Block',
    renderConfigEditor: (currentConfig, onConfigChange) => (
      <div>
        <label htmlFor="customTextContent" className="block text-sm font-medium text-stone-700">Text Content</label>
        <textarea
          id="customTextContent"
          name="textContent"
          rows={5}
          className="form-input mt-1"
          value={currentConfig.textContent || ""}
          onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => onConfigChange('textContent', e.target.value)}
          placeholder="Enter your custom text here..."
        />
      </div>
    )
  },
  { id: 'placeholder', name: 'Generic Placeholder' },
];