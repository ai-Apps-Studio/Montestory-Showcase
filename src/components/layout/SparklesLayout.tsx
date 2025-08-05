import React from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { Sparkles as SparklesIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

const navLinkClasses = ({ isActive }: { isActive: boolean }) =>
  cn(
    'px-3 py-2 rounded-md text-sm font-medium transition-colors',
    isActive
      ? 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-300'
      : 'text-stone-600 hover:bg-stone-100 dark:text-stone-300 dark:hover:bg-stone-800'
  );

const Header = () => (
  <header className="bg-white/80 dark:bg-stone-900/80 backdrop-blur-sm sticky top-0 z-40 border-b border-stone-200 dark:border-stone-800">
    <div className="container mx-auto flex h-16 items-center justify-between px-4">
      <div className="flex items-center gap-10">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-stone-800 dark:text-stone-200">
          <SparklesIcon className="h-6 w-6 text-purple-600" />
          <span>Sparkles</span>
        </Link>
        <nav className="hidden md:flex items-center gap-4">
          <NavLink to="/tools/coloring-page" className={navLinkClasses}>Coloring Page</NavLink>
          <NavLink to="/tools/memory-game" className={navLinkClasses}>Memory Game</NavLink>
        </nav>
      </div>
      <a href="https://studio.montessori-workshops.org" target="_blank" rel="noopener noreferrer" className="rounded-md bg-purple-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-purple-700 transition-colors">
        Explore Sparky Studio
      </a>
    </div>
  </header>
);

const Footer = () => (
  <footer className="bg-stone-100 dark:bg-stone-900 border-t border-stone-200 dark:border-stone-800 mt-auto">
    <div className="container mx-auto py-4 px-4 sm:px-6 lg:px-8">
      <p className="text-center text-sm text-stone-500 dark:text-stone-400">Creat cu ❤️ de Sparky Studio.</p>
    </div>
  </footer>
);

export const SparklesLayout: React.FC = () => {
  return (
    <div className="flex flex-col min-h-screen bg-stone-50 dark:bg-stone-950">
      <Header />
      <main className="flex-1 w-full">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};
