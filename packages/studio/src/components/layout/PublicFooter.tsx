import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';

export const PublicFooter: React.FC = () => {
  return (
    <footer className="bg-stone-100 dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 mt-auto">
      <div className="container mx-auto px-4 py-6">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center gap-2 mb-4 md:mb-0">
            <Sparkles className="h-5 w-5 text-purple-600" />
            <span className="text-sm text-stone-600 dark:text-stone-400">
              &copy; {new Date().getFullYear()} Sparky Studio. All Rights Reserved.
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/terms" className="text-stone-600 hover:text-purple-600 dark:text-stone-400 dark:hover:text-purple-400 transition-colors">
              Terms of Service
            </Link>
            <Link to="/privacy" className="text-stone-600 hover:text-purple-600 dark:text-stone-400 dark:hover:text-purple-400 transition-colors">
              Privacy Policy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};