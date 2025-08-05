/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Sparkles, Bot, Paintbrush, Puzzle, BarChart3 } from 'lucide-react';

// --- Componente Locale pentru Structură ---

const StudioHeader = () => (
  <header className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm sticky top-0 z-50 border-b border-gray-200 dark:border-gray-800">
    <nav className="container mx-auto px-6 py-4 flex justify-between items-center">
      <div className="text-2xl font-bold text-gray-800 dark:text-white flex items-center">
        <Sparkles className="inline-block h-7 w-7 text-purple-600 mr-2" />
        Sparky Studio
      </div>
      <div>
        <a href="#features" className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 mx-4">Features</a>
        <a href="#showcase" className="text-gray-600 dark:text-gray-300 hover:text-purple-600 dark:hover:text-purple-400 mx-4">Showcase</a>
        {/* Acestea vor fi înlocuite cu Link-uri de la router */}
        <a href="/login" className="bg-purple-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-purple-700 transition-colors">
          Login
        </a>
      </div>
    </nav>
  </header>
);

const HeroSection = () => (
  <section className="py-20 md:py-32 bg-white dark:bg-gray-900">
    <div className="container mx-auto px-6 text-center">
      <h1 className="text-4xl md:text-6xl font-extrabold text-gray-900 dark:text-white leading-tight">
        Transformă Ideile în Materiale Educaționale <br />
        <span className="text-purple-600">în Câteva Minute</span>
      </h1>
      <p className="mt-6 text-lg md:text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
        Sparky Studio este partenerul tău creativ AI. Generează ateliere, jocuri și materiale de marketing personalizate, lăsându-ți mai mult timp pentru ceea ce contează: educația.
      </p>
      <a href="/signup" className="mt-8 inline-block bg-purple-600 text-white font-bold py-4 px-8 rounded-lg text-lg hover:bg-purple-700 transition-transform transform hover:scale-105">
        Începe să Creezi Gratuit
      </a>
    </div>
  </section>
);

const WowFeatureSection = () => (
  <section id="features" className="py-20 bg-gray-50 dark:bg-gray-950">
    <div className="container mx-auto px-6">
      <div className="text-center mb-12">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Partenerul tău AI, <span className="text-purple-600">Gemini Canvas</span></h2>
        <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">O interfață unică unde conversația devine creație.</p>
      </div>
      <div className="flex flex-col md:flex-row items-center gap-8">
        <div className="md:w-1/2 p-8 bg-gray-800 rounded-lg shadow-2xl">
          <div className="flex items-start space-x-3">
            <Bot className="h-8 w-8 text-purple-400 flex-shrink-0 mt-1" />
            <div>
              <p className="font-mono text-gray-300">Creează un joc de memorie cu planetele sistemului solar.</p>
            </div>
          </div>
          <div className="flex items-start space-x-3 mt-6">
            <Sparkles className="h-8 w-8 text-yellow-400 flex-shrink-0 mt-1" />
            <div>
              <p className="font-mono text-green-400">[ Open Canvas ]</p>
              <p className="text-gray-400 mt-1">Am generat 8 perechi de carduri. Poți edita imaginile sau textul direct în panoul vizual.</p>
            </div>
          </div>
        </div>
        <div className="md:w-1/2">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Conversează. Creează. Personalizează.</h3>
          <p className="mt-4 text-gray-600 dark:text-gray-300">
            Descrie ce ai nevoie, iar agentul nostru AI va genera componentele. Apoi, ajustează fiecare detaliu în editorul vizual. De la planșe de colorat la planuri de lecție complexe, totul este la îndemâna ta.
          </p>
        </div>
      </div>
    </div>
  </section>
);

const ShowcaseSection = () => {
  const items = [
    { icon: Paintbrush, title: 'Planșe de Colorat Tematice', creator: 'Ana Popescu' },
    { icon: Puzzle, title: 'Jocuri de Memorie Interactive', creator: 'Mihai Ionescu' },
    { icon: BarChart3, title: 'Pachete de Marketing pentru Etsy', creator: 'Elena Georgescu' },
  ];
  return (
    <section id="showcase" className="py-20 bg-white dark:bg-gray-900">
      <div className="container mx-auto px-6">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white">Creat de Comunitate</h2>
          <p className="mt-4 text-lg text-gray-600 dark:text-gray-400">Descoperă ce au creat alți educatori și antreprenori cu Sparky Studio.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {items.map((item, index) => (
            <div key={index} className="bg-gray-50 dark:bg-gray-800 p-6 rounded-lg shadow-lg text-center">
              <item.icon className="h-12 w-12 text-purple-600 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-gray-900 dark:text-white">{item.title}</h3>
              <p className="mt-2 text-gray-500 dark:text-gray-400">de {item.creator}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

const Footer = () => (
    <footer className="bg-gray-950 text-gray-400">
        <div className="container mx-auto py-8 px-6 text-center">
            <p>&copy; {new Date().getFullYear()} Sparky Studio. Toate drepturile rezervate.</p>
        </div>
    </footer>
);

export function LandingPage() {
  return (
    <div className="bg-white dark:bg-gray-900">
      <StudioHeader />
      <main>
        <HeroSection />
        <WowFeatureSection />
        <ShowcaseSection />
      </main>
      <Footer />
    </div>
  );
}