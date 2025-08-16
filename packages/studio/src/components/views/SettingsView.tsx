/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import toast from 'react-hot-toast';
import { Button } from 'packages/studio/src/components/ui/Button';
import { Input } from 'packages/shared/components/ui/Input';
import { Label } from 'packages/studio/src/components/ui/Label';
import { PageHeader } from 'packages/shared/components/ui/PageHeader';
import { Loader2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from 'packages/studio/src/components/ui/Card';

// Define callable functions with their correct codebase prefix
const functions = getFunctions();
const getAppConfigCallable = httpsCallable(functions, 'default-getAppConfig');
const updateAppConfigCallable = httpsCallable(functions, 'default-updateAppConfig');

const SettingsViewComponent = () => {
  const [tunedModelEndpoint, setTunedModelEndpoint] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const result = await getAppConfigCallable();
        const config = result.data as { tunedModelEndpoint?: string };

        if (config && typeof config.tunedModelEndpoint === 'string') {
          setTunedModelEndpoint(config.tunedModelEndpoint);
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
      await updateAppConfigCallable({ tunedModelEndpoint });
      toast.success("Settings saved successfully!", { id: toastId });
    } catch (error: any) {
      console.error("Error saving settings:", error);
      toast.error(error.message || "Failed to save settings.", { id: toastId });
    } finally {
      setIsSaving(false);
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
            <div className="space-y-2">
              <Label htmlFor="tunedModelEndpoint">
                Fine-Tuned Model Endpoint
              </Label>
              <Input
                type="text"
                id="tunedModelEndpoint"
                value={tunedModelEndpoint}
                onChange={(e) => setTunedModelEndpoint(e.target.value)}
                placeholder="projects/your-id/locations/us-central1/endpoints/12345"
                disabled={isSaving}
              />
              <p className="text-xs text-stone-500 !mt-2">
                This value is read by the backend. Changes will take effect on the next AI generation request.
              </p>
            </div>
          </CardContent>
          <CardFooter>
            <Button onClick={handleSave} disabled={isSaving} className="ml-auto">
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Model Config
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
};

export const SettingsView = memo(SettingsViewComponent);
