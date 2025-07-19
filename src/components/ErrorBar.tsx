/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface ErrorBarProps {
  onDismiss: () => void;
}

const ErrorBarComponent = ({ message, onDismiss }: ErrorBarProps) => {
  return (
    <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 flex justify-between items-center" role="alert">
      <div className="flex items-center">
      </button>
    </div>
  );
};

export const ErrorBar = memo(ErrorBarComponent)