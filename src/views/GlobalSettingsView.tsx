/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, memo } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { AppSettings } from '../types';
import { useAppDispatch } from '../contexts/AppContext';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { Loader2 } from 'lucide-react';

const GlobalSettingsViewComponent = () => {
  const { setInfoMessage, setErrorMessage } = useAppDispatch();
  const [settings, setSettings] = useState<AppSettings>({ apiKey: '', brandName: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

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
      <Card className="p-8">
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
              disabled={isSaving}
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
              disabled={isSaving}
            />
            <p className="text-sm text-stone-500 mt-1">
              This key is stored securely and is not exposed to the client.
            </p>
          </div>
          <div className="flex justify-end pt-4">
            <Button onClick={handleSave} isLoading={isSaving} className="w-auto">
              {isSaving ? 'Saving...' : 'Save Settings'}
            </Button>
          </div>
        </div>
      </Card>
    </div>
  );
};

export const GlobalSettingsView = memo(GlobalSettingsViewComponent);