/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from 'packages/studio/src/components/ui/Card';
import { Loader2, Zap } from 'lucide-react';

// Mock data structure for a template
interface Template {
  id: string;
  title: string;
  description: string;
  tags: string[];
  previewImageUrl: string;
}

// Mock fetch function to simulate fetching data from a backend
const fetchTemplateById = async (id: string): Promise<Template | null> => {
  console.log(`Fetching template with id: ${id}`);
  // In a real app, this would be a Firestore query
  const mockTemplates: { [key: string]: Template } = {
    'lesson-plan-volcanoes': {
      id: 'lesson-plan-volcanoes',
      title: 'Interactive Lesson Plan: Volcanoes',
      description: 'A complete one-week lesson plan for grades 3-5 covering the science of volcanoes, including activities, quizzes, and a final project.',
      tags: ['Science', 'Geology', 'Grades 3-5'],
      previewImageUrl: 'https://images.unsplash.com/photo-1589862136399-2033281de2a0?w=800&q=80',
    },
    'math-games-fractions': {
        id: 'math-games-fractions',
        title: 'Fun Math Games: Mastering Fractions',
        description: 'A collection of engaging games and puzzles designed to make learning fractions fun and intuitive for elementary students.',
        tags: ['Math', 'Games', 'Fractions', 'Elementary'],
        previewImageUrl: 'https://images.unsplash.com/photo-1596495577886-d9256f4u224d?w=800&q=80',
    }
  };
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate network delay
  return mockTemplates[id] || null;
};

const TemplateDetailViewComponent = () => {
  const { templateId } = useParams<{ templateId: string }>();
  const navigate = useNavigate();
  const [template, setTemplate] = useState<Template | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!templateId) {
      setIsLoading(false);
      toast.error("Template ID is missing.");
      navigate('/studio'); // Redirect if no ID
      return;
    }

    const loadTemplate = async () => {
      setIsLoading(true);
      const data = await fetchTemplateById(templateId);
      if (data) {
        setTemplate(data);
      } else {
        toast.error(`Template with ID "${templateId}" not found.`);
        navigate('/studio'); // Redirect if not found
      }
      setIsLoading(false);
    };

    loadTemplate();
  }, [templateId, navigate]);

  const handleUseTemplate = () => {
    // This would navigate to the editor, pre-filled with the template's data
    toast.success(`Starting a new project with template: ${template?.title}`);
    navigate(`/editor?template=${template?.id}`);
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8 h-full">
        <Loader2 className="animate-spin text-purple-500" size={32} />
      </div>
    );
  }

  if (!template) {
    return null; // Return null while redirecting
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader title={template.title} />
      <div className="mt-6">
        <Card>
          <CardHeader>
            <CardTitle>Template Details</CardTitle>
            <CardDescription>{template.description}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <img src={template.previewImageUrl} alt={`Preview for ${template.title}`} className="w-full h-64 object-cover rounded-md bg-stone-200" />
            <Button onClick={handleUseTemplate} size="lg" className="w-full md:w-auto">
              <Zap size={18} className="mr-2" />
              Use This Template
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export const TemplateDetailView = memo(TemplateDetailViewComponent);