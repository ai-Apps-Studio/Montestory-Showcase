import React from 'react';
// Presupunem că există un hook similar pentru logica de business
// import { useColoringPageGenerator } from '../../../core/features/coloring-page/useColoringPageGenerator';

const Input = (props: React.InputHTMLAttributes<HTMLInputElement>) => (
  <input {...props} className="border p-2 rounded w-full shadow-sm focus:ring-purple-500 focus:border-purple-500" />
);

const Button = (props: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button {...props} className="bg-purple-600 text-white font-bold py-2 px-4 rounded disabled:bg-gray-400 hover:bg-purple-700 transition-colors w-full mt-2" />
);

const Spinner = () => (
    <div className="border-gray-300 h-10 w-10 animate-spin rounded-full border-4 border-t-purple-600" />
);

const LiteColoringPageGenerator = () => {
  // Aici s-ar folosi hook-ul:
  // const { prompt, setPrompt, image, isLoading, error, generateImage } = useColoringPageGenerator();
  const [prompt, setPrompt] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(false);
  const [image, setImage] = React.useState<string | null>(null);

  const handleGenerate = () => {
    setIsLoading(true);
    setImage(null);
    setTimeout(() => {
      setImage('/assets/mock/coloring-page/lion.png');
      setIsLoading(false);
    }, 1500);
  };

  return (
    <div className="container mx-auto p-4 flex flex-col items-center">
      <h1 className="text-3xl font-bold mb-4">Coloring Page Generator</h1>
      <p className="text-gray-600 mb-6 text-center max-w-xl">
        Introduceți o idee (de ex. "un pui de leu curajos", "o zână în pădure") și vom genera o pagină de colorat.
      </p>

      <div className="w-full max-w-md mb-8">
        <Input
          type="text"
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="Ex: Un astronaut pe lună"
          disabled={isLoading}
        />
        <Button onClick={handleGenerate} disabled={isLoading || !prompt}>
          {isLoading ? 'Generare în curs...' : 'Generează Pagina'}
        </Button>
      </div>

      {isLoading && <div className="flex flex-col items-center justify-center"><Spinner /><p className="mt-2 text-gray-500">Sparky desenează...</p></div>}
      
      {image && !isLoading && <div className="mt-4 p-4 border rounded-lg shadow-lg bg-white"><img src={image} alt="Generated Coloring Page" className="max-w-full h-auto" /></div>}
    </div>
  );
};

export default LiteColoringPageGenerator;