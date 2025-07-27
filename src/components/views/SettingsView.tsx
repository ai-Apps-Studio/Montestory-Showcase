/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import toast from 'react-hot-toast';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/Card';
import { PageHeader } from '@/components/ui/PageHeader';
import { Loader2 } from 'lucide-react';

// Define callable functions
const functions = getFunctions();
const getAppConfig = httpsCallable(functions, 'getAppConfig');
const updateAppConfig = httpsCallable<{ tunedModelName: string }, { success: boolean }>(functions, 'updateAppConfig');
const seedGoldenExamples = httpsCallable(functions, 'sparky-tuner-seedGoldenExamples');

const SettingsViewComponent = () => {
  const [tunedModelName, setTunedModelName] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const result = await getAppConfig();
        // Safely access the data from the callable function result.
        // The 'data' property is of type 'unknown', so we must validate it.
        const config = result.data as { tunedModelName?: string };

        if (config && typeof config.tunedModelName === 'string') {
          setTunedModelName(config.tunedModelName);
        }
      } catch (error: any) {
        console.error("Error fetching settings:", error);
        toast.error(error.message || "Failed to load settings. You may not have admin rights.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    const toastId = toast.loading('Saving settings...');
    try {
      await updateAppConfig({ tunedModelName });
      toast.success("Settings saved successfully!", { id: toastId });
    } catch (error: any) {
      console.error("Error saving settings:", error);
      toast.error(error.message || "Failed to save settings.", { id: toastId });
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedData = async () => {
    if (!window.confirm('Are you sure you want to seed the database with golden examples? This action is irreversible.')) {
      return;
    }
    setIsSeeding(true);
    const toastId = toast.loading('Seeding database...');
    try {
      await seedGoldenExamples();
      toast.success('Successfully seeded the database with golden examples.', { id: toastId });
    } catch (error: any) {
      console.error("Error seeding data:", error);
      toast.error(error.message || 'Failed to seed data.', { id: toastId });
    } finally {
      setIsSeeding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="animate-spin text-purple-500" size={32} />
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <PageHeader
        title="Application Settings"
        description="Manage core application configurations. These settings affect all users."
      />
      <div className="mt-6 space-y-8">
        <Card>
          <CardHeader>
            <CardTitle>AI Model Configuration</CardTitle>
            <CardDescription>
              Specify the fine-tuned Vertex AI model endpoint to be used for content generation.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <label htmlFor="tunedModelName" className="block text-sm font-medium text-stone-700 mb-1">
              Fine-Tuned Model Name
            </label>
            <Input
              type="text"
              id="tunedModelName"
              value={tunedModelName}
              onChange={(e) => setTunedModelName(e.target.value)}
              placeholder="projects/your-id/locations/us-central1/models/12345"
              disabled={isSaving || isSeeding}
            />
            <p className="text-xs text-stone-500 mt-2">
              This value is read by the backend. Changes will take effect on the next AI generation request.
            </p>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSave} isLoading={isSaving} disabled={isSeeding} className="ml-auto">
              {isSaving ? 'Saving...' : 'Save Model Config'}
            </Button>
          </CardFooter>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Developer Actions</CardTitle>
            <CardDescription>
              These actions are for development and setup purposes. Use with caution.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <h3 className="font-semibold text-stone-700">Seed Golden Examples</h3>
            <p className="text-sm text-stone-500 mb-3">
              Populate the database with high-quality training examples. This is typically only done once.
            </p>
            <Button onClick={handleSeedData} isLoading={isSeeding} disabled={isSaving} variant="outline">
              Seed Database
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export const SettingsView = memo(SettingsViewComponent);