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
  if (!message) {
    return null;
  }

  return (
    <div
      className="flex items-center justify-between rounded-md border border-blue-400 bg-blue-100 p-4 text-blue-800 dark:border-blue-600 dark:bg-blue-900/30 dark:text-blue-300"
      role="status"
    >
      <div className="flex items-center">
        <Info className="mr-3 h-5 w-5" />
        <span className="font-medium">{message}</span>
      </div>
      <button
        onClick={onDismiss}
        aria-label="Dismiss info"
        className="rounded-md p-1 text-blue-800 hover:bg-blue-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-blue-300 dark:hover:bg-blue-700/50"
      >
        <X className="h-5 w-5" />
      </button>
    </div>
  );
};