/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"
import { jsPDF } from 'jspdf';

/**
 * A utility function to merge Tailwind CSS classes.
 * @param inputs The class values to merge.
 * @returns The merged class string.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Adds a branded footer to a jsPDF document.
 * @param doc The jsPDF document instance.
 * @param brandName The name of the brand, e.g., "Sparky Studio".
 * @param _customText1 Optional first line of custom text (ignored for now).
 * @param _customText2 Optional second line of custom text (ignored for now).
 * @param plan The user's plan ('free', 'premium', etc.). A watermark is added for free users.
 */
export function addPdfBrandingFooter(
  doc: jsPDF,
  brandName: string,
  _customText1?: string,
  _customText2?: string,
  plan?: string
) {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 10;

  doc.setFontSize(8);
  doc.setTextColor(150); // Muted gray color

  const footerY = pageHeight - margin;

  // Left side: Copyright
  doc.text(`© ${new Date().getFullYear()} ${brandName}. All rights reserved.`, margin, footerY);

  // Right side: Watermark for free users
  if (plan === 'free') {
    const watermark = `Created with ${brandName}`;
    const textWidth = doc.getStringUnitWidth(watermark) * doc.getFontSize() / doc.internal.scaleFactor;
    doc.text(watermark, pageWidth - margin - textWidth, footerY);
  }
}