/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Sparkles } from 'lucide-react';

export function StudioView() {
  return (
    <div className="p-4 md:p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-600" />
            <span>Studio View</span>
          </CardTitle>
          <CardDescription>
            This is the main creation area. The WorkshopEditor and Gemini Canvas will be integrated here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-96 w-full rounded-lg border-2 border-dashed border-stone-300 flex items-center justify-center">
            <p className="text-stone-500">Workshop Editor Placeholder</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
