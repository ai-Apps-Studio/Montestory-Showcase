/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState } from '@/contexts/AppContext';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/Card';
import { Sparkles, Bot, Edit3, Package } from 'lucide-react';
import { PublicPortfolio } from '@/components/ui/PublicPortfolio';

const features = [
  {
    icon: Bot,
    title: 'AI-Powered Content',
    description:
      'Leverage Gemini to generate engaging and interactive workshop materials.',
  },
  {
    icon: Edit3,
    title: 'Intuitive Editor',
    description:
      'A powerful, yet simple-to-use workshop editor to bring your ideas to life.',
  },
  {
    icon: Package,
    title: 'Seamless Deployment',
    description:
      'Publish and share your workshops with your audience with a single click.',
  },
];

interface FeatureCardProps {
  icon: React.ElementType;
  title: string;
  description: string;
}

function FeatureCard({ icon: Icon, title, description }: FeatureCardProps) {
  return (
    <Card>
      <CardHeader className="items-center">
        <Icon className="h-8 w-8 mb-2 text-purple-600" />
        <CardTitle>{title}</CardTitle>
        <CardDescription className="text-center">{description}</CardDescription>
      </CardHeader>
    </Card>
  );
}

export function LandingPage() {
  const { setActiveView } = useAppState();

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-stone-50 dark:bg-stone-900 text-center p-4 py-12">
      <main className="max-w-3xl flex flex-col items-center">
        <div className="inline-flex items-center justify-center bg-purple-100 dark:bg-purple-900/50 p-3 rounded-full mb-6">
          <Sparkles className="h-8 w-8 text-purple-600 dark:text-purple-400" />
        </div>
        <h1 className="text-4xl md:text-6xl font-bold text-stone-900 dark:text-white tracking-tight">
          Welcome to Sparky Factory Studio
        </h1>
        <p className="mt-4 text-lg md:text-xl text-stone-600 dark:text-stone-300 max-w-2xl mx-auto">
          The all-in-one platform to create, manage, and deploy your AI-powered educational workshops. Let's build something amazing together.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center">
          <Button size="lg" onClick={() => setActiveView('signup')}>
            Get Started for Free
          </Button>
          <Button size="lg" variant="secondary" onClick={() => setActiveView('login')}>
            Login to Your Account
          </Button>
        </div>
      </main>

      <section className="mt-20 grid gap-8 sm:grid-cols-1 md:grid-cols-3 max-w-5xl w-full">
        {features.map((feature) => (
          <FeatureCard key={feature.title} {...feature} />
        ))}
      </section>

      <section className="mt-20 w-full max-w-5xl">
        <h2 className="text-3xl font-bold text-stone-800 dark:text-white mb-8">
          Featured Creations
        </h2>
        <PublicPortfolio />
      </section>

      <footer className="mt-20 py-8 w-full border-t border-stone-200 dark:border-stone-800">
        <p className="text-sm text-stone-500 dark:text-stone-400">
          &copy; {new Date().getFullYear()} Sparky Factory Studio. All Rights Reserved.
        </p>
      </footer>
    </div>
  );
}