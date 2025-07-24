/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { ShieldCheck } from 'lucide-react';

export function AdminView() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-6 w-6 text-red-600" />
            <span>Admin Panel</span>
          </CardTitle>
          <CardDescription>
            This area is for administrative tasks, user management, and system monitoring.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full rounded-lg border-2 border-dashed border-stone-300 flex items-center justify-center">
            <p className="text-stone-500">Admin Components Placeholder</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
