/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { getFunctions, httpsCallable } from 'firebase/functions';
import { db } from '../firebase';
import { AppSettings } from '../types';
import { useAppDispatch } from '../contexts/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Loader2 } from 'lucide-react';

const GlobalSettingsViewComponent = () => {
  const { setInfoMessage, setErrorMessage } = useAppDispatch();
  const [settings, setSettings] = useState<AppSettings>({ apiKey: '', brandName: '', tunedModelEndpoint: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      try {
        const settingsRef = doc(db, 'config', 'app_settings');
        const docSnap = await getDoc(settingsRef);
        if (docSnap.exists()) {
          setSettings(docSnap.data() as AppSettings);
        }
      } catch (error) {
        console.error("Error fetching settings:", error);
        setErrorMessage("Failed to load settings.");
      } finally {
        setIsLoading(false);
      }
    };
    fetchSettings();
  }, [setErrorMessage]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const settingsRef = doc(db, 'config', 'app_settings');
      await setDoc(settingsRef, settings, { merge: true });
      setInfoMessage("Settings saved successfully!");
    } catch (error) {
      console.error("Error saving settings:", error);
      setErrorMessage("Failed to save settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSeedData = async () => {
    if (!window.confirm('Are you sure you want to seed the database with golden examples? This action is irreversible.')) {
      return;
    }
    setIsSeeding(true);
    try {
      const functions = getFunctions();
      // Call the function in the 'sparky-tuner' codebase by prefixing the function name.
      const seedGoldenExamples = httpsCallable(functions, 'sparky-tuner-seedGoldenExamples');
      await seedGoldenExamples();
      setInfoMessage('Successfully seeded the database with golden examples.');
    } catch (error: any) {
      console.error("Error seeding data:", error);
      setErrorMessage(error.message || 'Failed to seed data.');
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
    <div className="p-8 max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold text-stone-800 mb-6">Global Settings</h1>
      <Card className="p-8 mb-8">
        <div className="space-y-4">
          <div>
            <label htmlFor="brandName" className="block text-stone-700 font-semibold mb-2">
              Brand Name
            </label>
            <Input
              type="text"
              id="brandName"
              value={settings.brandName}
              onChange={(e) => setSettings(prev => ({ ...prev, brandName: e.target.value }))}
              disabled={isSaving || isSeeding}
            />
          </div>
          <div>
            <label htmlFor="apiKey" className="block text-stone-700 font-semibold mb-2">
              Gemini API Key
            </label>
            <Input
              type="password"
              id="apiKey"
              value={settings.apiKey}
              onChange={(e) => setSettings(prev => ({ ...prev, apiKey: e.target.value }))}
              placeholder="Enter your Google AI Studio API Key"
              disabled={isSaving || isSeeding}
            />
            <p className="text-sm text-stone-500 mt-1">
              This key is stored securely and is not exposed to the client.
            </p>
          </div>
          <div>
            <label htmlFor="tunedModelEndpoint" className="block text-stone-700 font-semibold mb-2">
              Fine-Tuned Model Endpoint (Optional)
            </label>
            <Input
              type="text"
              id="tunedModelEndpoint"
              value={settings.tunedModelEndpoint || ''}
              onChange={(e) => setSettings(prev => ({ ...prev, tunedModelEndpoint: e.target.value }))}
              placeholder="e.g., projects/your-id/locations/us-central1/endpoints/12345"
              disabled={isSaving || isSeeding}
            />
            <p className="text-sm text-stone-500 mt-1">Leave blank to use the default Gemini model.</p>
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={handleSave} isLoading={isSaving} disabled={isSeeding} className="w-auto">
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>
      </Card>

      <h2 className="text-2xl font-bold text-stone-800 mb-4">Developer Actions</h2>
      <Card className="p-8">
        <div className="space-y-4">
          <div>
            <h3 className="font-semibold text-stone-700">Seed Golden Examples</h3>
            <p className="text-sm text-stone-500 mb-2">Populate the 'projects' and 'templates' collections with the initial high-quality examples from `training_data.jsonl`.</p>
            <Button onClick={handleSeedData} isLoading={isSeeding} disabled={isSaving} className="w-auto">Seed Database</Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export const GlobalSettingsView = memo(GlobalSettingsViewComponent);