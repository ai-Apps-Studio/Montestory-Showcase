import { useState } from 'react';

// Simulează o listă de imagini pe care le-ar returna AI-ul
const MOCK_IMAGES = [
  '/assets/mock/memory-game/astronaut.png',
  '/assets/mock/memory-game/rocket.png',
  '/assets/mock/memory-game/planet.png',
  '/assets/mock/memory-game/star.png',
  '/assets/mock/memory-game/alien.png',
  '/assets/mock/memory-game/moon.png',
];

// Interfață pentru o carte de joc
export interface MemoryCard {
  id: string;
  imageUrl: string;
  isFlipped: boolean;
  isMatched: boolean;
}

// Funcție ajutătoare pentru a amesteca un array (Fisher-Yates shuffle)
const shuffleArray = <T>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

export const useMemoryGameGenerator = () => {
  const [prompt, setPrompt] = useState<string>('');
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const generateGame = async (userPrompt: string) => {
    setIsLoading(true);
    setError(null);
    setCards([]);

    try {
      // Simulează un apel API către un serviciu AI
      await new Promise(resolve => setTimeout(resolve, 1500));

      if (!userPrompt) {
        throw new Error('Prompt-ul nu poate fi gol.');
      }

      const pairedImages = [...MOCK_IMAGES, ...MOCK_IMAGES];
      const shuffledImages = shuffleArray(pairedImages);

      const newCards: MemoryCard[] = shuffledImages.map((imageUrl, index) => ({
        id: `${imageUrl}-${index}`,
        imageUrl,
        isFlipped: false,
        isMatched: false,
      }));

      setCards(newCards);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'A apărut o eroare neașteptată.');
    } finally {
      setIsLoading(false);
    }
  };

  return { prompt, setPrompt, cards, isLoading, error, generateGame };
};