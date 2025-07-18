/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useCallback } from 'react';
import { ref, listAll, getDownloadURL } from 'firebase/storage';
import { storage } from '../firebase';

export function useProjectAssets(workspaceId?: string, projectId?: string) {
  const [assets, setAssets] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  const fetchAssets = useCallback(async () => {
    if (!workspaceId || !projectId) {
      setAssets([]);
      setIsLoading(false);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const assetsRef = ref(storage, `workspaces/${workspaceId}/projects/${projectId}/assets`);
      const res = await listAll(assetsRef);
      const urlPromises = res.items.map(itemRef => getDownloadURL(itemRef));
      const urls = await Promise.all(urlPromises);
      setAssets(urls.sort().reverse()); // Sortează pentru a afișa cele mai noi primele
    } catch (e: any) {
      console.error("Failed to fetch project assets:", e);
      setError(e);
    } finally {
      setIsLoading(false);
    }
  }, [workspaceId, projectId]);

  useEffect(() => {
    fetchAssets();
  }, [fetchAssets]);

  return { assets, isLoading, error, refetchAssets: fetchAssets };
}