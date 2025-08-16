/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { X, Info } from 'lucide-react';

interface InfoBarProps {
  message: string;
  onDismiss: () => void;
}

const InfoBarComponent = ({ message, onDismiss }: InfoBarProps) => {
  return (
    <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 flex justify-between items-center" role="alert">
      <div className="flex items-center">
        <Info className="h-5 w-5 mr-3" />
        <span className="font-medium">{message}</span>
      </div>
      <button onClick={onDismiss} className="text-blue-500 hover:text-blue-700" aria-label="Dismiss">
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};

export const InfoBar = memo(InfoBarComponent);