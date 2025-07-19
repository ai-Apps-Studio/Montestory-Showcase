/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

interface ErrorBarProps {
  message: string;
  onDismiss: () => void;
}

export const ErrorBar: React.FC<ErrorBarProps> = ({ message, onDismiss }) => {
  return (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 flex items-center justify-between shadow-md" role="alert">
      <div className="flex items-center">
        <AlertTriangle size={20} className="mr-3 flex-shrink-0" />
        <p className="font-medium">{message}</p>
      </div>
      <button onClick={onDismiss} aria-label="Dismiss message" className="p-1 rounded-full hover:bg-red-200">
        <X size={20} />
      </button>
    </div>
  );
};