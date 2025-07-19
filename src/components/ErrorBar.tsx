/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface ErrorBarProps {
  message: string;
  onDismiss: () => void;
}

const ErrorBarComponent = ({ message, onDismiss }: ErrorBarProps) => {
  return (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 flex justify-between items-center" role="alert">
      <div className="flex items-center">
        <AlertTriangle className="h-5 w-5 mr-3" />
        <span className="font-medium">{message}</span>
      </div>
      <button onClick={onDismiss} className="text-red-500 hover:text-red-700" aria-label="Dismiss">
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};

export const ErrorBar = memo(ErrorBarComponent);