/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect }s from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/firebase';
import { AppSettings } from 'packages/studio/src/types';

export function useGlobalAppSettings() {
  const [settings, setSettings] = useState<AppSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchSettings = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const configRef = doc(db, 'app_config', 'settings');
        const configDoc = await getDoc(configRef);
        if (configDoc.exists()) {
          setSettings(configDoc.data() as AppSettings);
        }
      } catch (err) {
        console.error("Error fetching app settings:", err);
        setError("Failed to load application settings.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchSettings();
  }, []);

  return { settings, isLoading, error };
}