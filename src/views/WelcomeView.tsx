/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { Sparkles } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useAppDispatch } from '../contexts/AppContext';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';

const WelcomeViewComponent = () => {
  const { currentUser } = useAuth();
  const { setActiveView } = useAppDispatch();

  return (
    <div className="min-h-full flex items-center justify-center bg-stone-50 p-4">
      <Card className="w-full max-w-2xl p-8 text-center">
        <Sparkles className="mx-auto h-16 w-16 text-purple-500 mb-4" />
        <h1 className="text-4xl font-bold text-stone-800">
          Hello, {currentUser?.displayName || 'Creator'}!
        </h1>
        <p className="mt-4 text-lg text-stone-600">
          Welcome to Sparky Studio. Let's create something amazing today.
        </p>
        <div className="mt-8">
          <Button onClick={() => setActiveView('dashboard')} className="w-auto px-8 py-3">
            Go to Dashboard
          </Button>
        </div>
      </Card>
    </div>
  );
};

export const WelcomeView = memo(WelcomeViewComponent);