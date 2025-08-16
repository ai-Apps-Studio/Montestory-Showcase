import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { Button } from 'packages/studio/src/components/ui/Button';

export const PublicHeader: React.FC = () => {
  return (
    <header className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm sticky top-0 z-40 border-b border-stone-200 dark:border-stone-800">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/welcome" className="flex items-center gap-2 font-bold text-lg text-stone-800 dark:text-stone-200">
          <Sparkles className="h-6 w-6 text-purple-600" />
          <span>Sparky Studio</span>
        </Link>
        <div className="flex items-center gap-4">
          <Link to="/pricing" className="text-sm font-medium text-stone-600 hover:text-purple-600 dark:text-stone-300 dark:hover:text-purple-400">
            Pricing
          </Link>
          <Link to="/login">
            <Button variant="ghost">Log In</Button>
          </Link>
        </div>
      </div>
    </header>
  );
};