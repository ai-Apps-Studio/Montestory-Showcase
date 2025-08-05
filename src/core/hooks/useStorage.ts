/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import {
  ref,
  uploadBytesResumable,
  getDownloadURL,
  UploadTaskSnapshot,
  deleteObject,
} from 'firebase/storage';
import { storage } from '../firebase';

/**
 * Custom hook for uploading files to Firebase Storage.
 * Provides upload progress, the final URL, and loading/error states.
 */
export function useStorage() {
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<Error | null>(null);
  const [url, setUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const uploadFile = (file: File, path: string) => {
    if (!file) return;

    setIsLoading(true);
    setError(null);
    setProgress(0);
    setUrl(null);

    const storageRef = ref(storage, path);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot: UploadTaskSnapshot) => {
        const currentProgress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setProgress(currentProgress);
      },
      (uploadError: Error) => {
        console.error("Upload failed:", uploadError);
        setError(uploadError);
        setIsLoading(false);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        setUrl(downloadURL);
        setIsLoading(false);
      }
    );
  };

  const deleteFile = async (fileUrl: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const fileRef = ref(storage, fileUrl);
      await deleteObject(fileRef);
    } catch (e: any) {
      console.error("File deletion failed:", e);
      setError(e);
      throw e; // Aruncăm eroarea pentru a putea fi prinsă de componenta care a apelat funcția
    } finally {
      setIsLoading(false);
    }
  };

  return { uploadFile, deleteFile, progress, url, error, isLoading };
}