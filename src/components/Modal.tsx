/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { ReactNode } from 'react';
import { X } from 'lucide-react';

interface ModalProps { title: string; children: ReactNode; onClose: () => void; size?: 'sm' | 'md' | 'lg' | 'xl'; }

export const Modal: React.FC<ModalProps> = ({ title, children, onClose, size = 'md' }) => {
  const sizeClasses = { sm: 'max-w-sm', md: 'max-w-md', lg: 'max-w-lg', xl: 'max-w-xl' };
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm p-4" aria-modal="true" role="dialog">
      <div className={`bg-white rounded-xl shadow-2xl w-full ${sizeClasses[size]} border border-purple-300`}>
        <div className="flex justify-between items-center p-4 border-b border-purple-200">
          <h3 className="text-xl font-semibold text-purple-700">{title}</h3>
          <button onClick={onClose} className="text-stone-400 hover:text-stone-600 transition-colors"><X size={24}/></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};