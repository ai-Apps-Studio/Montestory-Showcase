/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '@/firebase';
import { useAppState } from '@/contexts/AppContext';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Textarea } from 'packages/studio/src/components/ui/Textarea';
import { Card, CardContent, CardHeader, CardTitle } from 'packages/studio/src/components/ui/Card';
import { Loader2, Sparkles, Save, AlertTriangle, History } from 'lucide-react';
import toast from 'react-hot-toast';
import { Project } from 'packages/studio/src/types';

const functions = getFunctions();
// Assuming a function 'generateProjectFromPrompt' exists.
const generateProjectCallable = httpsCallable(functions, 'generateProjectFromPrompt');

function BlueprintCanvas({
  project,
  isLoading,
  error,
  onSave,
  isSaving,
}: {
  project: Partial<Project> | null;
  isLoading: boolean;
  error: string | null;
  onSave: () => void;
  isSaving: boolean;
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
      <Button onClick={onSave} className="w-full" disabled={isSaving}>
        {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Save className="mr-2 h-4 w-4" />}
        Save Project
      </Button>
    </>
  );
}

export function WorkshopEditor() {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false); // For generation
  const [isSaving, setIsSaving] = useState(false); // For saving
  const [generatedProject, setGeneratedProject] = useState<Partial<Project> | null>(null);
  const [promptHistory, setPromptHistory] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const { activeWorkspace } = useAppState();
  const navigate = useNavigate();

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      toast.error('Please enter a prompt to generate a project.');
      return;
    }
    // Add to history if it's a new prompt, keeping the list to a max of 5
    if (!promptHistory.includes(prompt)) {
      setPromptHistory(prev => [prompt, ...prev.slice(0, 4)]);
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
  }, [prompt, promptHistory]);

  const handleSaveProject = useCallback(async () => {
    if (!activeWorkspace) {
      toast.error('No active workspace. Please select one.');
      return;
    }
    if (!generatedProject) {
      toast.error('No project blueprint to save.');
      return;
    }

    setIsSaving(true);
    try {
      const projectsRef = collection(db, 'workspaces', activeWorkspace.id, 'projects');
      await addDoc(projectsRef, {
        ...generatedProject,
        name: generatedProject.title || 'Untitled Project', // Ensure 'name' field exists for compatibility
        createdDate: serverTimestamp(),
        modifiedDate: serverTimestamp(),
        isArchived: false,
      });
      toast.success('Project saved successfully!');
      navigate('/'); // Navigate back to the project list
    } catch (error: any) {
      console.error('Error saving project:', error);
      toast.error(`Failed to save project: ${error.message}`);
    } finally {
      setIsSaving(false);
    }
  }, [activeWorkspace, generatedProject, navigate]);

  return (
    <main className="container mx-auto p-4 sm:p-6">
      <div className="mb-6">
        <Link to="/">
          <Button variant="outline">&larr; Back to Projects</Button>
        </Link>
      </div>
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

              {promptHistory.length > 0 && (
                <div className="pt-4 border-t border-stone-200 dark:border-stone-700">
                  <h4 className="text-sm font-semibold text-stone-600 dark:text-stone-300 mb-2 flex items-center gap-2">
                    <History size={16} />
                    Recent Prompts
                  </h4>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {promptHistory.map((histPrompt, index) => (
                      <button
                        key={index}
                        onClick={() => setPrompt(histPrompt)}
                        className="w-full text-left text-sm text-stone-500 dark:text-stone-400 p-2 rounded-md hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors truncate"
                        title={histPrompt}
                      >
                        {histPrompt}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Canvas/Result Panel */}
        <Card className="min-h-[300px]">
          <CardHeader>
            <CardTitle>Generated Blueprint</CardTitle>
          </CardHeader>
          <CardContent>
            <BlueprintCanvas
              project={generatedProject}
              isLoading={isLoading}
              error={error}
              onSave={handleSaveProject}
              isSaving={isSaving}
            />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
