/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

export interface PageHeaderProps {
  title: string;
  description?: string;
  className?: string; // Allow className to be passed for custom styling
}

export const PageHeader: React.FC<PageHeaderProps> = ({ title, description, className = '' }) => {
  return (
    <div className={`mb-8 ${className}`}>
      <h1 className="text-4xl font-extrabold tracking-tight text-stone-900 dark:text-stone-100 sm:text-5xl">{title}</h1>
      {description && <p className="mt-4 text-lg text-stone-600 dark:text-stone-400">{description}</p>}
    </div>
  );
};