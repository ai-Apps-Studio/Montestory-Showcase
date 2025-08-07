/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getFunctions, httpsCallable } from 'firebase/functions';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Define the callable functions
const getAppConfig = httpsCallable(getFunctions(), 'getAppConfig');
const updateAppConfig = httpsCallable(getFunctions(), 'updateAppConfig');

export function SettingsView() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [tunedModelEndpoint, setTunedModelEndpoint] = useState('');

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const result = await getAppConfig();
        const config = result.data as { tunedModelEndpoint?: string };
        setTunedModelEndpoint(config.tunedModelEndpoint || '');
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
    const toastId = toast.loading("Saving settings...");
    try {
      await updateAppConfig({
        tunedModelEndpoint: tunedModelEndpoint,
      });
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
    <Card>
      <CardHeader>
        <CardTitle>Application Settings</CardTitle>
        <CardDescription>
          Manage core application configurations. These settings affect all users.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="model-endpoint">Fine-Tuned Model Endpoint</Label>
            <Input
              id="model-endpoint"
              value={tunedModelEndpoint}
              onChange={(e) => setTunedModelEndpoint(e.target.value)}
              placeholder="projects/.../locations/.../models/..."
            />
            <p className="text-sm text-muted-foreground">
              This value is read by the backend. Changes will take effect on the next AI generation request.
            </p>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
          Save Model Config
        </Button>
      </CardFooter>
    </Card>
  );
}