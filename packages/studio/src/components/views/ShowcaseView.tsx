/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'packages/studio/src/components/ui/Card';
import { Eye } from 'lucide-react';

// Mock data for showcase items. In a real app, this would come from a backend.
const showcaseItems = [
  {
    id: 'lesson-plan-volcanoes',
    type: 'template',
    title: 'Interactive Lesson: Volcanoes',
    description: 'A complete one-week lesson plan for grades 3-5.',
    imageUrl: 'https://images.unsplash.com/photo-1589862136399-2033281de2a0?w=800&q=80',
  },
  {
    id: 'math-games-fractions',
    type: 'template',
    title: 'Fun Math Games: Mastering Fractions',
    description: 'Engaging games and puzzles for elementary students.',
    imageUrl: 'https://images.unsplash.com/photo-1596495577886-d9256f4u224d?w=800&q=80',
  },
  {
    id: 'party-planner-dino',
    type: 'project',
    title: 'Dinosaur Birthday Party Kit',
    description: 'Everything you need for a roaring good time, from invitations to games.',
    imageUrl: 'https://images.unsplash.com/photo-1527498913931-c216559a7260?w=800&q=80',
  },
  {
    id: 'storybook-space-adventure',
    type: 'project',
    title: 'Personalized Space Adventure Storybook',
    description: 'A custom storybook where your child is the hero of a space mission.',
    imageUrl: 'https://images.unsplash.com/photo-1534796636912-3b95b3ab5986?w=800&q=80',
  }
];

const ShowcaseViewComponent = () => {
  const navigate = useNavigate();

  const handleViewItem = (item: typeof showcaseItems[0]) => {
    const path = item.type === 'template' ? `/template/${item.id}` : `/project/${item.id}`;
    navigate(path);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <PageHeader
        title="Community Showcase"
        description="Discover amazing educational products and templates created by our community."
        className="text-center"
      />
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
        {showcaseItems.map((item) => (
          <Card key={item.id} className="flex flex-col overflow-hidden hover:shadow-xl transition-shadow duration-300">
            <img src={item.imageUrl} alt={item.title} className="h-48 w-full object-cover bg-stone-200" />
            <CardHeader>
              <CardTitle className="truncate">{item.title}</CardTitle>
              <CardDescription className="h-10">{item.description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow" />
            <CardFooter>
              <Button onClick={() => handleViewItem(item)} className="w-full">
                <Eye size={16} className="mr-2" />
                View Details
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};

export const ShowcaseView = memo(ShowcaseViewComponent);