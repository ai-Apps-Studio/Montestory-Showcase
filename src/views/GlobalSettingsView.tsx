/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect, useContext } from 'react';
import type { AppSettings } from '../types';
import { useAppContext } from '../contexts/AppContext';

export const GlobalSettingsView: React.FC = () => {
  const { appSettings, handleSaveGlobalSettings, isLoading } = useAppContext();
  const [localSettings, setLocalSettings] = useState<AppSettings>(appSettings);

  useEffect(() => {
    setLocalSettings(appSettings);
  }, [appSettings]);

  const handleSave = () => {
    handleSaveGlobalSettings(localSettings);
  };

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <h2 className="text-3xl font-bold text-purple-700 mb-6">Global Settings</h2>
      <div className="bg-white p-6 rounded-lg shadow-md border border-purple-100 space-y-4">
        <div>
          <label htmlFor="apiKey" className="form-label">Gemini API Key</label>
          <input type="password" id="apiKey" value={localSettings.apiKey} onChange={e => setLocalSettings(prev => ({...prev, apiKey: e.target.value}))} className="form-input mt-1" placeholder="Enter your Google AI Studio API Key" />
        </div>
        <div>
          <label htmlFor="brandName" className="form-label">Brand Name</label>
          <input type="text" id="brandName" value={localSettings.brandName} onChange={e => setLocalSettings(prev => ({...prev, brandName: e.target.value}))} className="form-input mt-1" />
        </div>
        <div className="flex justify-end"><button onClick={handleSave} disabled={isLoading} className="btn-primary">Save Settings</button></div>
      </div>
    </div>
  );
};