/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { X, Info } from 'lucide-react';

interface InfoBarProps {
  onDismiss: () => void;
}

const InfoBarComponent = ({ message, onDismiss }: InfoBarProps) => {
  return (
    <div className="bg-blue-100 border-l-4 border-blue-500 text-blue-700 p-4 flex justify-between items-center" role="alert">
      <div className="flex items-center">
      </button>
    </div>
  );
};

export const InfoBar = memo(InfoBarComponent);