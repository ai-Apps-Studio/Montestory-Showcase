/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Loader2, Sparkles, Save, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { Project } from '@/types';

const functions = getFunctions();
// Assuming a function 'generateProjectFromPrompt' exists.
// We will create this in a later step.
const generateProjectCallable = httpsCallable(functions, 'generateProjectFromPrompt');

function BlueprintCanvas({
  project,
  isLoading,
  error,
  onSave,
}: {
  project: Partial<Project> | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
}) {
  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-red-50 dark:bg-red-900/30 rounded-lg border border-red-200 dark:border-red-800">
        <AlertTriangle className="h-12 w-12 text-red-500 mb-4" />
        <h3 className="text-lg font-semibold text-red-700 dark:text-red-300">An Error Occurred</h3>
        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-stone-50 dark:bg-stone-800/50 rounded-lg">
        <Loader2 className="h-12 w-12 animate-spin text-purple-600 mb-4" />
        <h3 className="text-lg font-semibold text-purple-700 dark:text-purple-300">Sparky is building your project...</h3>
        <p className="text-sm text-stone-600 dark:text-stone-400">This might take a moment.</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8 bg-stone-50 dark:bg-stone-800/50 rounded-lg">
        <Sparkles className="h-12 w-12 text-purple-400 mb-4" />
        <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-300">Welcome to the Gemini Canvas</h3>
        <p className="text-sm text-stone-600 dark:text-stone-400">The generated project blueprint will appear here.</p>
      </div>
    );
  }

  return (
    <>
      <h2 className="text-xl font-bold text-stone-800 dark:text-white mb-2">{project.title || 'Untitled Project'}</h2>
      <div className="p-4 bg-stone-100 dark:bg-stone-800 rounded-md mb-4"><pre className="text-xs whitespace-pre-wrap"><code>{JSON.stringify(project, null, 2)}</code></pre></div>
      <Button onClick={onSave} className="w-full">
        <Save className="mr-2 h-4 w-4" />
        Save Project
      </Button>
    </>
  );
}

export function WorkshopEditor() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [generatedProject, setGeneratedProject] = useState<Partial<Project> | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt to generate a project.');
      return;
    }
    setIsLoading(true);
    setGeneratedProject(null);
    setError(null);
    try {
      // The backend function will return a JSON string, which we need to parse.
      const result = await generateProjectCallable({ prompt });
      const projectData = JSON.parse((result.data as any).blueprint);
      setGeneratedProject(projectData);
      toast.success('Project blueprint generated!');
    } catch (error: any) {
      console.error('Error generating project:', error);
      const errorMessage = error.message || 'An unknown error occurred.';
      setError(errorMessage);
      toast.error(`Failed to generate project: ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);

  const handleSaveProject = () => {
    // Logic to save the project to Firestore will be implemented here.
    toast('Save functionality will be implemented soon!', { icon: '🚧' });
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chat/Prompt Panel */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="text-purple-500" />
              AI Workshop Creator
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <Textarea
                placeholder="e.g., 'Create a workshop about the life cycle of a butterfly for 4-year-olds.'"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                rows={5}
                disabled={isLoading}
              />
              <Button onClick={handleGenerate} disabled={isLoading || !prompt.trim()} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Generate Blueprint
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Canvas/Result Panel */}
        <Card className="min-h-[300px]">
          <CardHeader>
            <CardTitle>Generated Blueprint</CardTitle>
          </CardHeader>
          <CardContent>
            {generatedProject ? (
              <pre className="text-sm bg-stone-100 dark:bg-stone-800 p-4 rounded-md overflow-x-auto">
                {JSON.stringify(generatedProject, null, 2)}
              </pre>
            ) : (
              <p className="text-stone-500">The generated project blueprint will appear here.</p>
            )}
            {generatedProject && (
              <Button onClick={handleSaveProject} className="mt-4 w-full">
                <Save className="mr-2 h-4 w-4" />
                Save Project
              </Button>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}