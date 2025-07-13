/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { jsPDF } from 'jspdf';
import { dump as piexifDump, insert as piexifInsert, ExifDict, ImageIFD } from 'piexifjs';
import { UserProfile } from './index'; // Import UserProfile from index.tsx

/**
 * Converts a data URL string to a Blob object.
 * @param dataUrl The data URL string (e.g., from canvas.toDataURL() or FileReader.readAsDataURL()).
 * @returns A Blob object representing the data.
 * @throws An error if the data URL is invalid or the MIME type cannot be parsed.
 */
export const dataUrlToBlob = (dataUrl: string): Blob => {
  const arr = dataUrl.split(',');
  if (arr.length < 2) {
    console.warn('Invalid data URL format:', dataUrl.substring(0,50) + '...');
    throw new Error('Invalid data URL: Missing comma separator.');
  }
  
  const mimeMatch = arr[0].match(/:(.*?);/);
  if (!mimeMatch || mimeMatch.length < 2) {
     console.warn('Could not parse MIME type from data URL:', arr[0]);
    throw new Error('Could not parse MIME type from data URL.');
  }
  const mime = mimeMatch[1];
  
  let bstr: string;
  try {
    bstr = atob(arr[1]);
  } catch (e) {
    console.error('Error decoding base64 data from data URL:', e);
    throw new Error('Invalid base64 data in data URL.');
  }
  
  let n = bstr.length;
  const u8arr = new Uint8Array(n);
  while (n--) {
    u8arr[n] = bstr.charCodeAt(n);
  }
  return new Blob([u8arr], { type: mime });
};

/**
 * Adds a branded footer to the current page of a jsPDF document.
 * @param doc The jsPDF instance.
 * @param brandName Optional brand name to include in the footer.
 * @param pageNumber Optional current page number.
 * @param totalPages Optional total number of pages.
 * @param userPlan Optional user plan to adjust branding (e.g., for free tier watermarks).
 */
export const addPdfBrandingFooter = (doc: jsPDF, brandName?: string, pageNumber?: number, totalPages?: number, userPlan?: UserProfile['plan']) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const effectiveBrandName = brandName && brandName.trim() !== '' ? brandName.trim() : "AI Creative Studio"; // Consistent with app settings
  
  let footerTextLine1 = `Educational material from ${effectiveBrandName}.`;
  let footerTextLine2 = `© ${new Date().getFullYear()} ${effectiveBrandName}. All rights reserved.`;

  const originalFontSize = doc.getFontSize();
  const originalFont = doc.getFont();
  const originalTextColor = doc.getTextColor();


  if (userPlan === 'free') {
    footerTextLine1 = `Generated with FREE version of ${effectiveBrandName}.`;
    footerTextLine2 = `Upgrade to Premium for more features! © ${new Date().getFullYear()}`;
    
    // Add a more prominent watermark on the page itself if it's 'free'
    doc.setFontSize(40); // Larger watermark
    doc.setTextColor(230, 230, 230); // Very light grey for watermark
    
    // Calculate text width for centering
    const watermarkText = "FREE VERSION";
    const watermarkTextWidth = (doc.getTextWidth as (text: string | string[]) => number)(watermarkText);
    const watermarkX = (pageWidth - watermarkTextWidth) / 2;
    const watermarkY = pageHeight / 2;

    doc.text(watermarkText, watermarkX, watermarkY, { angle: 0, align: 'left' }); // Centered, no rotation for simplicity or { align: 'center', angle: 45 }
  }
  
  const footerY = pageHeight - 10;
  const lineY = footerY - 3;

  doc.setDrawColor(180, 180, 180);
  doc.setLineWidth(0.2);
  doc.line(15, lineY, pageWidth - 15, lineY);

  doc.setFontSize(8);
  doc.setTextColor(136, 136, 136); // #888888 dark gray

  let pageInfo = "";
  if (pageNumber && totalPages) {
    pageInfo = `Page ${pageNumber} of ${totalPages} | `;
  }
  
  const fullFooterTextL1 = `${pageInfo}${footerTextLine1}`;
  const textWidthL1 = (doc.getTextWidth as (text: string | string[]) => number)(fullFooterTextL1);
  const textWidthL2 = (doc.getTextWidth as (text: string | string[]) => number)(footerTextLine2);

  const availableWidth = pageWidth - 30; // 15 margin on each side

  if (textWidthL1 > availableWidth || textWidthL2 > availableWidth) { // If text is too long, stack them
    doc.text(fullFooterTextL1, pageWidth - 15 - textWidthL1, footerY - 2.5); // Adjusted Y for stacking
    doc.text(footerTextLine2, pageWidth - 15 - textWidthL2, footerY + 1.5); // Adjusted Y for stacking
  } else {
    // Attempt to put on one line if space permits, otherwise two centered lines
    const combinedText = `${fullFooterTextL1} ${footerTextLine2}`;
    if ((doc.getTextWidth as (text: string | string[]) => number)(combinedText) <= availableWidth) {
        doc.text(combinedText, pageWidth - 15 - (doc.getTextWidth as (text: string | string[]) => number)(combinedText), footerY);
    } else {
        doc.text(fullFooterTextL1, pageWidth - 15 - textWidthL1, footerY - 1.5);
        doc.text(footerTextLine2, pageWidth - 15 - textWidthL2, footerY + 2.5);
    }
  }
  
  // Reset to original text settings if they were changed
  doc.setFontSize(originalFontSize);
  doc.setFont(originalFont.fontName, originalFont.fontStyle);
  doc.setTextColor(originalTextColor);
};

/**
 * Adds EXIF/IPTC metadata to a JPG image represented by a data URL.
 * @param jpegDataUrl The data URL of the JPG image.
 * @returns A Promise that resolves with the new data URL of the JPG image including EXIF data.
 */
export const addExifDataToJpegDataUrl = async (jpegDataUrl: string): Promise<string> => {
  try {
    const exifObj: ExifDict = {
      "0th": {
        [ImageIFD.Artist]: "AI Creative Studio", 
        [ImageIFD.Software]: "AI Creative Studio App",
        [ImageIFD.ImageDescription]: "Educational material generated via AI Creative Studio.",
        [ImageIFD.Copyright]: `© ${new Date().getFullYear()} AI Creative Studio. All rights reserved.`,
      },
      "Exif": {},
      "GPS": {},
      "Interop": {},
      "1st": {},
      "thumbnail": null
    };
    const exifBytes = piexifDump(exifObj);
    const newJpegDataUrl = piexifInsert(exifBytes, jpegDataUrl);
    return newJpegDataUrl;
  } catch (error) {
    console.warn("Failed to add EXIF data, returning original image:", error);
    return jpegDataUrl; // Return original if embedding fails
  }
};