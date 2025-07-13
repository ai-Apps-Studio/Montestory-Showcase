/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import JSZip from 'jszip';

export interface FileItem {
  filename: string;
  data: Blob | string | ArrayBuffer; // Allow ArrayBuffer for JSZip
}

/**
 * Creates a ZIP archive from a list of files and triggers a download.
 * @param fileList An array of FileItem objects.
 * @param outputFilename The desired name for the downloaded ZIP file.
 * @returns A Promise that resolves when the download is triggered, or rejects on error.
 */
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
    console.error("Error generating or downloading ZIP:", error);
    throw new Error(`Failed to generate ZIP file: ${error instanceof Error ? error.message : String(error)}`);
  }
};
