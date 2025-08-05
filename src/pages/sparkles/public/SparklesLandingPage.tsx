import React from 'react';
import { Link } from 'react-router-dom';
import { Paintbrush, Puzzle } from 'lucide-react';

const ToolCard = ({ to, icon: Icon, title, description }: { to: string, icon: React.ElementType, title: string, description: string }) => (
  <Link to={to} className="block p-6 bg-white dark:bg-stone-800 rounded-lg shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
    <Icon className="h-10 w-10 text-purple-600 mb-3" />
    <h3 className="text-xl font-bold text-stone-900 dark:text-stone-100">{title}</h3>
    <p className="mt-2 text-stone-600 dark:text-stone-300">{description}</p>
  </Link>
);

export default function SparklesLandingPage() {
  return (
    <div className="container mx-auto p-4 py-12 flex flex-col items-center">
      <h1 className="text-4xl font-bold mb-4 text-center text-stone-900 dark:text-stone-100">Unelte Gratuite pentru Creatori</h1>
      <p className="text-gray-600 dark:text-stone-300 mb-10 text-center max-w-2xl">
        Încearcă o parte din magia Sparky Studio cu aceste unelte simple și gratuite. Generează instant resurse utile pentru proiectele tale.
      </p>

      <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
        <ToolCard
          to="/tools/coloring-page"
          icon={Paintbrush}
          title="Coloring Page Generator"
          description="Transformă orice idee într-o pagină de colorat gata de printat în câteva secunde."
        />
        <ToolCard
          to="/tools/memory-game"
          icon={Puzzle}
          title="Memory Game Generator"
          description="Creează un set de carduri pentru un joc de memorie pe orice temă dorești."
        />
      </div>

      <div className="mt-16 text-center p-6 border-t border-stone-200 dark:border-stone-700 w-full max-w-4xl">
        <h2 className="text-2xl font-bold text-stone-900 dark:text-stone-100">Ești gata pentru mai mult?</h2>
        <p className="mt-3 text-stone-600 dark:text-stone-300">
          Descoperă puterea completă a inteligenței artificiale pe platforma premium.
        </p>
        <a href="https://studio.montessori-workshops.org" target="_blank" rel="noopener noreferrer" className="mt-4 inline-block rounded-md bg-purple-600 px-6 py-3 text-lg font-semibold text-white shadow-sm hover:bg-purple-700 transition-colors">
          Explorează Sparky Studio
        </a>
      </div>
    </div>
  );
}