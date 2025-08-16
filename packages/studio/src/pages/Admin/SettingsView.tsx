/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { getAuth } from 'firebase/auth';

import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

export function SettingsView() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [tunedModelEndpoint, setTunedModelEndpoint] = useState('');

  useEffect(() => {
    // Helper to construct the full Cloud Function URL
    const getApiUrl = (functionName) => `https://us-central1-ai-play-learn-app.cloudfunctions.net/default-${functionName}`;

    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) throw new Error("User not authenticated.");
        
        const token = await user.getIdToken();

        const response = await fetch(getApiUrl('fetchAdminSettings'), {
            method: 'POST', // Using POST to be consistent, can be GET
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: `HTTP error! Status: ${response.status}` }));
            throw new Error(errorData.error || `Failed to fetch settings.`);
        }
        
        const config = await response.json();
        setTunedModelEndpoint(config.tunedModelEndpoint || '');

      } catch (error: any) {
        console.error("Error fetching settings:", error);
        toast.error(error.message || "Failed to load settings.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    const getApiUrl = (functionName) => `https://us-central1-ai-play-learn-app.cloudfunctions.net/default-${functionName}`;

    setIsSaving(true);
    const toastId = toast.loading("Saving settings...");
    try {
        const auth = getAuth();
        const user = auth.currentUser;
        if (!user) throw new Error("User not authenticated.");

        const token = await user.getIdToken();

        const response = await fetch(getApiUrl('saveAdminSettings'), {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tunedModelEndpoint: tunedModelEndpoint,
            })
        });

        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: `HTTP error! Status: ${response.status}` }));
            throw new Error(errorData.error || `Failed to save settings.`);
        }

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
        <CardTitle>Application Settings (v1.3 - Cache Defeated)</CardTitle>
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