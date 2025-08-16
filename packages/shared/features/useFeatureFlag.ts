import { useState, useEffect } from 'react';
import { db } from '@/shared/services/firebase';
import { doc, getDoc } from 'firebase/firestore';

/**
 * A hook to check for a feature flag from a remote configuration in Firestore.
 * It fetches a document containing all flags and returns the value for a specific flag.
 * @param flagName The name of the feature flag to check.
 * @returns A boolean indicating if the flag is enabled, and a loading state.
 */
export const useFeatureFlag = (flagName: string): { enabled: boolean; loading: boolean } => {
    const [enabled, setEnabled] = useState<boolean>(false);
    const [loading, setLoading] = useState<boolean>(true);
  
    useEffect(() => {
      const fetchFlags = async () => {
        try {
          // Flags are stored in a single document for efficiency
          const flagDocRef = doc(db, 'config', 'feature_flags');
          const flagDocSnap = await getDoc(flagDocRef);
          if (flagDocSnap.exists()) {
            const flags = flagDocSnap.data();
            setEnabled(flags[flagName] === true);
          }
        } catch (error) {
          console.error("Error fetching feature flags:", error);
          setEnabled(false); // Default to false on error
        } finally {
          setLoading(false);
        }
      };
  
      fetchFlags();
    }, [flagName]);
  
    return { enabled, loading };
  };