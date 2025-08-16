
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import JSZip from 'jszip';
import { FileItem } from '../types';

export const exportAsZip = async (fileList: FileItem[], outputFilename: string): Promise<void> => {
  if (!fileList || fileList.length === 0) {
    throw new Error("File list cannot be empty.");
  }
  if (!outputFilename.toLowerCase().endsWith('.zip')) {
    outputFilename += '.zip';
  }

  const zip = new JSZip();
  fileList.forEach(fileItem => {
    zip.file(fileItem.filename, fileItem.data);
  });

  try {
    const zipBlob = await zip.generateAsync({ type: "blob" });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(zipBlob);
    link.download = outputFilename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(link.href);
  } catch (error) {
    console.error("Error generating ZIP:", error);
    throw new Error(`Failed to generate ZIP file: ${(error as Error).message}`);
  }
};
