import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles as SparklesIcon } from 'lucide-react';

export const SparklesHeader: React.FC = () => {
  return (
    <header className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm sticky top-0 z-40 border-b border-stone-200 dark:border-stone-800">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-stone-800 dark:text-stone-200">
          <SparklesIcon className="h-6 w-6 text-purple-600" />
          <span>Sparkles</span>
        </Link>
        <a href="https://studio.montessori-workshops.org" target="_blank" rel="noopener noreferrer" className="rounded-md bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 transition-colors">
          Explore Sparky Studio
        </a>
      </div>
    </header>
  );
};
