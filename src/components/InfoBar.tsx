/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Info, X } from 'lucide-react';

interface InfoBarProps {
  message: string;
  onDismiss: () => void;
}

export const InfoBar: React.FC<InfoBarProps> = ({ message, onDismiss }) => {
  return (
    <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 flex items-center justify-between shadow-md" role="alert">
      <div className="flex items-center">
        <Info size={20} className="mr-3 flex-shrink-0" />
        <p className="font-medium">{message}</p>
      </div>
      <button onClick={onDismiss} aria-label="Dismiss message" className="p-1 rounded-full hover:bg-blue-200">
        <X size={20} />
      </button>
    </div>
  );
};