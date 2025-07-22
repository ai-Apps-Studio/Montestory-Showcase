/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState } from '../../contexts/AppContext';
import { Sparkles } from 'lucide-react';
import { PublicPortfolio } from './PublicPortfolio';

export function LandingPage() {
  const { setActiveView } = useAppState();

  return (
    <div className="min-h-screen bg-stone-50 dark:bg-gray-900 text-gray-800 dark:text-gray-200">
      <div className="container mx-auto px-6 py-12 text-center">
        <div className="flex justify-center items-center mb-4">
          <Sparkles className="w-12 h-12 text-purple-600 dark:text-purple-400" />
          <h1 className="text-4xl md:text-5xl font-bold text-purple-600 dark:text-purple-400 ml-3">
            Sparky Studio
          </h1>
        </div>
        <p className="text-xl md:text-2xl text-gray-600 dark:text-gray-400 mb-8">
          Unelte AI pentru Creatorii de pe Etsy & TPT
        </p>

        <div className="max-w-3xl mx-auto bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-semibold mb-6 text-gray-700 dark:text-gray-300">
            În curând: Platforma ta centrală pentru creație și monetizare
          </h2>
          <p className="text-lg mb-6">
            Sparky Studio este o aplicație în dezvoltare activă, concepută pentru a ajuta creatorii de conținut digital să-și automatizeze fluxul de lucru. Scopul nostru este să oferim o integrare directă și puternică cu platforme precum Etsy.
          </p>

          <h3 className="text-xl font-semibold mb-4 text-purple-600 dark:text-purple-400">Funcționalități planificate pentru integrarea cu Etsy:</h3>
          <ul className="list-disc list-inside text-left space-y-2 mb-8">
            <li>
              <strong>Conectare Securizată:</strong> Conectați-vă magazinul Etsy în siguranță folosind API-ul oficial.
            </li>
            <li>
              <strong>Publicare Automatizată:</strong> Listați produsele digitale generate de AI direct în magazinul dumneavoastră, cu un singur click.
            </li>
            <li>
              <strong>Sincronizare Produse:</strong> Sincronizați automat titlurile, descrierile, prețurile și imaginile produselor.
            </li>
            <li>
              <strong>Gestiune Centralizată:</strong> Administrați toate produsele listate dintr-un singur panou de control, direct în Sparky Studio.
            </li>
          </ul>

          <p className="text-md text-gray-500 dark:text-gray-400 mb-6">
            Această aplicație este în proces de revizuire de către echipa Etsy pentru a obține accesul API necesar.
          </p>

          <div className="my-10">
            <h3 className="text-xl font-semibold mb-4 text-gray-700 dark:text-gray-300">Portofoliu Public</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">Exemple de produse create cu Sparky Studio și listate în magazinul nostru partener, <a href="https://montessoriworkshops.etsy.com" target="_blank" rel="noopener noreferrer" className="text-purple-500 hover:underline">MontessoriWorkshops</a>.</p>
            <PublicPortfolio />
          </div>

          <button
            onClick={() => setActiveView('login')}
            className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-lg transition duration-300 w-full md:w-auto"
          >
            Accesează Contul (Login)
          </button>
        </div>
      </div>
    </div>
  );
}