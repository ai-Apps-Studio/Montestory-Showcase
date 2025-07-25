/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/Dialog';
import { Button } from '@/components/ui/Button';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { useAppState } from '@/contexts/AppContext';

const functions = getFunctions();
// Assuming 'generateContent' and 'createProject' functions exist and are deployed.
const generateContent = httpsCallable<{ prompt: string }, { text: string }>(functions, 'generateContent');
const createProject = httpsCallable<{ blueprintText: string; originalPrompt: string; workspaceId: string }, any>(functions, 'createProject');

interface CreateProjectFlowProps {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
}

export function CreateProjectFlow({ isOpen, onOpenChange }: CreateProjectFlowProps) {
  const [step, setStep] = useState(1); // 1: Prompt, 2: Generating
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { activeWorkspace } = useAppState();

  const handleGenerate = async () => {
    if (!prompt.trim() || !activeWorkspace) {
      toast.error("A prompt and an active workspace are required.");
      return;
    }

    setIsLoading(true);
    setStep(2);

    try {
      // Step 1: Generate the blueprint from the prompt
      toast.loading("Generating project blueprint...");
      const generationResult = await generateContent({ prompt });
      const blueprintText = generationResult.data.text;

      if (!blueprintText) {
        throw new Error("The AI did not return a valid blueprint.");
      }
      toast.dismiss();
      toast.loading("Creating project in workspace...");

      // Step 2: Create the project with the blueprint
      await createProject({
        blueprintText,
        originalPrompt: prompt,
        workspaceId: activeWorkspace.id,
      });

      toast.dismiss();
      toast.success("Project created successfully!");
      handleClose();

    } catch (error: any) {
      toast.dismiss();
      console.error("Failed to create project:", error);
      toast.error(error.message || "An unexpected error occurred during project creation.");
      setStep(1); // Go back to prompt step on error
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    onOpenChange(false);
    // Reset state after the dialog has had time to close
    setTimeout(() => {
      setStep(1);
      setPrompt('');
      setIsLoading(false);
    }, 300);
  };

  return (
    <Dialog open={isOpen} onOpenChange={isLoading ? () => { } : onOpenChange}>
      <DialogContent onInteractOutside={(e) => { if (isLoading) e.preventDefault(); }}>
        <DialogHeader>
          <DialogTitle>Create a New Project</DialogTitle>
          <DialogDescription>
            {step === 1
              ? "Describe what you want to create. The AI will generate a project blueprint."
              : "Generating your project... Please wait."
            }
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4 pt-4">
            <textarea placeholder="e.g., 'A 10-page coloring book about jungle animals for toddlers'" rows={5} value={prompt} onChange={(e) => setPrompt(e.target.value)} disabled={isLoading} className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50" />
            <DialogFooter>
              <Button onClick={handleGenerate} disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                Generate Project
              </Button>
            </DialogFooter>
          </div>
        )}

        {step === 2 && (
          <div className="flex flex-col items-center justify-center py-10">
            <Loader2 className="h-12 w-12 animate-spin text-purple-600" />
            <p className="mt-4 text-muted-foreground">This may take a moment...</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}