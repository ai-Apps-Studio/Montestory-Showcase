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
  if (!message) {
    return null;
  }

  return (
    <div
      className="flex items-center justify-between rounded-md border border-red-400 bg-red-100 p-4 text-red-700 dark:border-red-600 dark:bg-red-900/30 dark:text-red-300"
      role="alert"
    >
      <div className="flex items-center">
        <AlertTriangle className="mr-3 h-5 w-5" />
        <span className="font-medium">{message}</span>
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss error"
        className="rounded-md p-1 text-red-700 hover:bg-red-200 focus:outline-none focus:ring-2 focus:ring-red-500 dark:text-red-300 dark:hover:bg-red-700/50"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};