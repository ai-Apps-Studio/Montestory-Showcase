/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Loader2 } from 'lucide-react';
import React from 'react';

export const FullPageSpinner = () => (
  <div className="flex h-screen w-screen items-center justify-center bg-stone-50 dark:bg-stone-900">
    <Loader2 className="h-12 w-12 animate-spin text-purple-600" />
  </div>
);

export const ViewSpinner = () => (
    <div className="flex h-full w-full items-center justify-center p-12">
        <Loader2 className="h-8 w-8 animate-spin text-purple-500" />
    </div>
);