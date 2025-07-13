
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { jsPDF } from 'jspdf';
import { UserProfile } from '../types';

const jsonFenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s; 

export const parseJsonFromAiResponse = (responseText: string): any => {
    let jsonStr = responseText.trim();
    const match = jsonStr.match(jsonFenceRegex);
    if (match && match[2]) {
        jsonStr = match[2].trim();
    }
    try {
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse JSON response:", e, "\nOriginal text:", responseText);
        throw new Error(`AI response was not valid JSON. ${ (e as Error).message }`);
    }
};

export const addPdfBrandingFooter = (doc: jsPDF, brandName?: string, pageNumber?: number, totalPages?: number, userPlan?: UserProfile['plan']) => {
  const pageHeight = doc.internal.pageSize.getHeight();
  const pageWidth = doc.internal.pageSize.getWidth();
  const effectiveBrandName = brandName || "AI Creative Studio";
  
  let footerTextLine1 = `Educational material from ${effectiveBrandName}.`;
  
  if (userPlan === 'free') {
    footerTextLine1 = `Generated with FREE version of ${effectiveBrandName}.`;
    doc.setFontSize(40);
    doc.setTextColor(230, 230, 230);
    const watermarkText = "FREE VERSION";
    const watermarkTextWidth = doc.getTextWidth(watermarkText);
    doc.text(watermarkText, (pageWidth - watermarkTextWidth) / 2, pageHeight / 2);
  }
  
  const footerY = pageHeight - 10;
  doc.setDrawColor(180, 180, 180).setLineWidth(0.2).line(15, footerY - 3, pageWidth - 15, footerY - 3);
  doc.setFontSize(8).setTextColor(136, 136, 136);

  let pageInfo = pageNumber && totalPages ? `Page ${pageNumber} of ${totalPages} | ` : "";
  doc.text(`${pageInfo}${footerTextLine1}`, 15, footerY);
};
