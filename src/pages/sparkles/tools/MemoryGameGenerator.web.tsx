import React from 'react';
import { useMemoryGameGenerator, MemoryCard } from '../../../../packages/shared/features/memory-game/useMemoryGameGenerator';

// Componente UI simple pentru a demonstra funcționalitatea.
// Într-o aplicație reală, acestea ar fi importate dintr-un director de componente partajate.

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className="border p-2 rounded w-full shadow-sm focus:ring-indigo-500 focus:border-indigo-500" />
);

const Button = (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...props} className="bg-indigo-600 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400 hover:bg-indigo-700 transition-colors w-full mt-2" />
);

const Spinner = () => (
    <div className="border-gray-300 h-10 w-10 animate-spin rounded-full border-4 border-t-indigo-600" />
);

const Card = ({ card }: { card: MemoryCard }) => (
    <div className="w-32 h-32 bg-gray-300 rounded-lg flex items-center justify-center cursor-pointer perspective-1000">
        <div className={`relative w-full h-full duration-500 transform-style-3d ${card.isFlipped ? 'rotate-y-180' : ''}`}>
            {/* Fața cardului */}
            <div className="absolute w-full h-full bg-indigo-500 rounded-lg backface-hidden flex items-center justify-center text-white">
                <span className="text-4xl">?</span>
            </div>
            {/* Spatele cardului (imaginea) */}
            <div className="absolute w-full h-full bg-white rounded-lg backface-hidden rotate-y-180 flex items-center justify-center p-2 shadow-lg">
                <img src={card.imageUrl} alt="Memory Card" className="max-w-full max-h-full object-contain" />
            </div>
        </div>
    </div>
);

export const MemoryGameGenerator = () => {
  const {
    prompt,
    setPrompt,
    cards,
    isLoading,
    error,
    generateGame,
  } = useMemoryGameGenerator();

  const handleGenerate = () => {
    generateGame(prompt);
  };

  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">Memory Game Generator</h1>
      <p className="text-gray-600 mb-6 text-center max-w-xl">
        Introduceți o temă (de ex. "animale de la fermă", "vehicule spațiale") și vom genera un set de carduri pentru jocul de memorie.
      </p>

      <div className="w-full max-w-md mb-8">
        <Input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Planete din sistemul solar"
          disabled={isLoading}
        />
        <Button onClick={handleGenerate} disabled={isLoading || !prompt}>
          {isLoading ? 'Generare în curs...' : 'Generează Jocul'}
        </Button>
      </div>

      {isLoading && <div className="flex flex-col items-center justify-center"><Spinner /><p className="mt-2 text-gray-500">Sparky gândește...</p></div>}
      {error && <p className="text-red-500 mt-4">{error}</p>}

      {cards.length > 0 && !isLoading && <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-4">{cards.map((card) => <Card key={card.id} card={card} />)}</div>}
    </div>
  );
};

export default MemoryGameGenerator;