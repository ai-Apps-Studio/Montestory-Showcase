/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Sparkles, Zap, BookOpen, PartyPopper } from 'lucide-react';

const FeatureCard = ({ icon: Icon, title, description }: { icon: React.ElementType, title: string, description: string }) => (
  <div className="bg-white p-6 rounded-lg shadow-md border border-stone-200 text-center">
    <div className="flex justify-center items-center mb-4">
      <div className="bg-purple-100 p-3 rounded-full">
        <Icon className="text-purple-600" size={28} />
      </div>
    </div>
    <h3 className="text-xl font-semibold text-stone-800 mb-2">{title}</h3>
    <p className="text-stone-600">{description}</p>
  </div>
);

const WelcomeViewComponent = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-stone-50 min-h-screen">
      {/* Hero Section */}
      <div className="text-center py-20 px-6 bg-gradient-to-b from-purple-50 to-stone-50">
        <Sparkles className="mx-auto text-purple-500 h-16 w-16 mb-4" />
        <h1 className="text-5xl md:text-6xl font-extrabold text-stone-800 mb-4">
          Welcome to Sparky Studio
        </h1>
        <p className="text-lg md:text-xl text-stone-600 max-w-3xl mx-auto mb-8">
          Your all-in-one platform to generate, customize, and publish amazing educational digital products with the power of AI.
        </p>
        <div className="flex justify-center gap-4">
          <Button size="lg" onClick={() => navigate('/login?signup=true')}>
            Get Started for Free
          </Button>
          <Button size="lg" variant="outline" onClick={() => navigate('/login')}>
            Login to Your Account
          </Button>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-stone-800 mb-12">
            From Idea to Marketplace, Instantly
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <FeatureCard
              icon={Zap}
              title="AI-Powered Generation"
              description="Describe your idea and let our AI generate a complete project blueprint in seconds."
            />
            <FeatureCard
              icon={BookOpen}
              title="Educational Kits"
              description="Create complete lesson plans, activity sheets, and project kits for any subject."
            />
            <FeatureCard
              icon={PartyPopper}
              title="Party & Event Planners"
              description="Generate themed party games, decorations, and planners for any occasion."
            />
            <FeatureCard
              icon={Sparkles}
              title="Publish & Monetize"
              description="Seamlessly publish your creations to marketplaces like Etsy and TPT (coming soon)."
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export const WelcomeView = memo(WelcomeViewComponent);