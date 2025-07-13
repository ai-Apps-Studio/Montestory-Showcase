/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { jsPDF } from 'jspdf';
import JSZip from 'jszip';
import { PersonalizationData } from './index';

interface GiftCertificateText {
  gift_title: string;
  intro_message: string;
  buyer_message_intro: string;
  instructions_for_recipient: string;
}

const generateGiftCertificateTextViaAI = async (
  ai: GoogleGenAI, // Changed: Expect an AI instance to be passed in
  event: string,
  productType: string,
  theme: string,
  buyerMessage: string,
  language: string = "en"
): Promise<GiftCertificateText> => {
  const prompt = `
You are a creative writer specializing in heartfelt gift messages. A digital gift is being given for the special event: "${event}". The product is a "${productType}" with the theme "${theme}". ${buyerMessage ? `The buyer's personal message to the recipient is: "${buyerMessage}".` : "The buyer has not provided a personal message."}

Your task is to generate the text content for a beautiful digital gift certificate. Your output must be a single, valid JSON object with the following keys. Language: ${language}.

{
  "gift_title": "A warm and celebratory title for the certificate, like 'A Special Gift Just For You!' or 'Your Creative Adventure Awaits!'. Make it festive and related to the '${event}' if appropriate.",
  "intro_message": "A short, sweet, and magical introductory message (2-3 sentences) that incorporates the event '${event}' and the theme '${theme}', preparing the recipient for the gift they are about to receive. Address the recipient directly if their name is known from personalization, otherwise use a general term like 'Dear Friend' or 'Hello There'.",
  "buyer_message_intro": "A short, introductory phrase for the buyer's personal message if one was provided. Examples: 'Your loved one wanted to share this special message with you:', 'A few words from the person who sent you this gift:'. If no buyer message was provided, this field can be an empty string or a very brief generic sentiment like 'Sent with love and best wishes!'.",
  "instructions_for_recipient": "A simple, clear, and friendly paragraph explaining what the digital gift is (a '${productType}' about '${theme}') and how to enjoy it. For example, 'In this package, you'll find everything you need to start your adventure. Just open the other files, print the materials if needed, and let the fun begin!'"
}`;

  const response: GenerateContentResponse = await ai.models.generateContent({
    model: 'gemini-2.5-flash-preview-04-17',
    contents: prompt,
    config: { responseMimeType: "application/json" },
  });

  let jsonStr = response.text.trim();
  const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
  const match = jsonStr.match(fenceRegex);
  if (match && match[2]) {
    jsonStr = match[2].trim();
  }
  return JSON.parse(jsonStr) as GiftCertificateText;
};

const createGiftCertificatePdf = (
  certificateText: GiftCertificateText,
  giftDetails: PersonalizationData,
  productType: string,
  theme: string
): Blob => {
  const doc = new jsPDF('p', 'mm', 'a4');
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPos = 25;

  // Optional: Add a light background or border design
  doc.setFillColor(248, 248, 255); // Light lavender/blueish white
  doc.rect(0, 0, pageWidth, doc.internal.pageSize.getHeight(), 'F');
  doc.setDrawColor(220, 220, 240); // Soft border color
  doc.setLineWidth(1.5);
  doc.rect(8, 8, pageWidth - 16, doc.internal.pageSize.getHeight() - 16);
  doc.setLineWidth(0.2); // Reset line width

  // Gift Title
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(60, 60, 120); // Dark purple/blue
  doc.text(certificateText.gift_title, pageWidth / 2, yPos, { align: 'center', maxWidth: pageWidth - margin * 2 });
  yPos += doc.splitTextToSize(certificateText.gift_title, pageWidth - margin * 2).length * 10 + 15;

  // Intro Message
  doc.setFontSize(12);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(80, 80, 80);
  let intro = certificateText.intro_message;
  if(giftDetails.recipient_name && !intro.toLowerCase().includes(giftDetails.recipient_name.toLowerCase())){
    intro = `Dear ${giftDetails.recipient_name},\n\n${intro}`;
  }
  doc.text(intro, pageWidth / 2, yPos, { align: 'center', maxWidth: pageWidth - margin * 1.5 });
  yPos += doc.splitTextToSize(intro, pageWidth - margin * 1.5).length * 6 + 15;

  // Buyer Message Intro & Actual Message
  if (giftDetails.gift_message && certificateText.buyer_message_intro) {
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 100, 100);
    doc.text(certificateText.buyer_message_intro, margin, yPos, { maxWidth: pageWidth - margin * 2 });
    yPos += doc.splitTextToSize(certificateText.buyer_message_intro, pageWidth - margin * 2).length * 5 + 3;
    
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bolditalic');
    doc.setTextColor(50, 50, 50);
    const buyerMessageLines = doc.splitTextToSize(giftDetails.gift_message, pageWidth - (margin * 2 + 10));
    const messageBoxHeight = buyerMessageLines.length * 7 + 10;
    
    // Simple decorative box for buyer's message
    doc.setFillColor(253, 253, 255); 
    doc.setDrawColor(230, 230, 250);
    doc.roundedRect(margin + 5, yPos - 3 , pageWidth - (margin * 2 + 10), messageBoxHeight, 3, 3, 'FD');
    doc.text(giftDetails.gift_message, margin + 10, yPos + 5, { maxWidth: pageWidth - (margin * 2 + 20) });
    yPos += messageBoxHeight + 10;
  } else if (certificateText.buyer_message_intro) { // Generic message if no personal one
    doc.setFontSize(11);
    doc.setFont('helvetica', 'italic');
    doc.setTextColor(100,100,100);
    doc.text(certificateText.buyer_message_intro, pageWidth/2, yPos, {align: 'center', maxWidth: pageWidth - margin * 2});
    yPos += doc.splitTextToSize(certificateText.buyer_message_intro, pageWidth - margin * 2).length * 5 + 10;
  }


  // Instructions for Recipient
  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(80, 80, 80);
  doc.text("How to enjoy your gift:", margin, yPos, { maxWidth: pageWidth - margin * 2 });
  yPos += 7;
  doc.text(certificateText.instructions_for_recipient, margin, yPos, { maxWidth: pageWidth - margin * 2 });
  yPos += doc.splitTextToSize(certificateText.instructions_for_recipient, pageWidth - margin * 2).length * 5 + 20;

  // Footer
  let footerText = `A special gift for ${giftDetails.recipient_name || 'you'}`;
  if (giftDetails.gifter_name) {
    footerText += ` from ${giftDetails.gifter_name}`;
  }
  footerText += `!`;
  if (giftDetails.event) {
    footerText += ` Happy ${giftDetails.event}!`;
  }

  doc.setFontSize(10);
  doc.setFont('helvetica', 'italic');
  doc.setTextColor(150, 150, 150);
  doc.text(footerText, pageWidth / 2, doc.internal.pageSize.getHeight() - 15, { align: 'center' });

  return doc.output('blob');
};

/**
 * Generates a gift package including a personalized gift certificate.
 *
 * IMPORTANT: This function currently uses process.env.API_KEY which is NOT suitable for client-side execution.
 * It needs to be refactored to accept an initialized GoogleGenAI instance or configured API key
 * similar to how it's handled in the main application (index.tsx via appSettings).
 *
 * @param aiInstance An initialized GoogleGenAI instance.
 * @param baseProductData Array of product files with their desired filenames.
 * @param giftDetails Personalization details for the gift.
 * @param productType Type of the product (e.g., "Puzzle", "Workshop Kit").
 * @param theme Theme of the product.
 * @param language Language for the certificate text (ISO 639-1 code, defaults to "en").
 * @returns A Promise that resolves to a Blob representing the ZIP file.
 */
export const generateGiftPackage = async (
  aiInstance: GoogleGenAI, // Changed: Expect an AI instance
  baseProductData: { filename: string; blob: Blob }[],
  giftDetails: PersonalizationData,
  productType: string,
  theme: string,
  language: string = "en"
): Promise<Blob> => {
  // if (!process.env.API_KEY) { // THIS IS PROBLEMATIC CLIENT-SIDE
  //   throw new Error("API_KEY environment variable not found. Gift package generation failed.");
  // }
  // const ai = new GoogleGenAI({ apiKey: process.env.API_KEY }); // THIS WILL FAIL CLIENT-SIDE

  // Ensure an AI instance is provided
  if (!aiInstance) {
    throw new Error("GoogleGenAI instance not provided. Gift package generation failed.");
  }

  const certificateText = await generateGiftCertificateTextViaAI(
    aiInstance, // Use the passed AI instance
    giftDetails.event,
    productType,
    theme,
    giftDetails.gift_message,
    language
  );

  const certificatePdfBlob = createGiftCertificatePdf(certificateText, giftDetails, productType, theme);

  const zip = new JSZip();
  
  // Add product files to a "Product_Files" folder within the ZIP
  const productFolder = zip.folder("Product_Files");
  if (productFolder){
    baseProductData.forEach(file => {
      productFolder.file(file.filename, file.blob);
    });
  } else { // Fallback if folder creation somehow fails, though JSZip usually handles this
     baseProductData.forEach(file => {
      zip.file(`Product_Files/${file.filename}`, file.blob);
    });
  }


  const certificateFilename = `Gift_Certificate_For_${(giftDetails.recipient_name || 'Recipient').replace(/[^a-z0-9]/gi, '_')}.pdf`;
  zip.file(certificateFilename, certificatePdfBlob); // Certificate at root of ZIP

  return zip.generateAsync({ type: 'blob' });
};