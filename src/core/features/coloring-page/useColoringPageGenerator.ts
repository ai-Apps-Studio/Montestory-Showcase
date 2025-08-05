import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import { addPdfBrandingFooter } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { getFunctions, httpsCallable } from 'firebase/functions';

// Define the type for the result of the callable function
interface GenerateImageResult {
  base64Image?: string;
  error?: string;
}

const functions = getFunctions();
// This assumes a Cloud Function named 'generateColoringPageImage' exists.
const generateColoringPageImage = httpsCallable< { prompt: string }, GenerateImageResult>(functions, 'generateColoringPageImage');

export const useColoringPageGenerator = () => {
  const { userProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  const generateImage = useCallback(async (prompt: string) => {
    if (!prompt.trim()) {
      toast.error("Please enter a prompt for the coloring page.");
      return;
    }

    setIsLoading(true);
    setGeneratedImage(null);
    const toastId = toast.loading('Generating your coloring page...');

    try {
      const result = await generateColoringPageImage({ prompt });
      
      if (result.data.error) {
        throw new Error(result.data.error);
      }

      if (result.data.base64Image) {
        const imageUrl = `data:image/jpeg;base64,${result.data.base64Image}`;
        setGeneratedImage(imageUrl);
        toast.success('Image generated successfully!', { id: toastId });
      } else {
        throw new Error('No image data received from the server.');
      }
    } catch (error: any) {
      console.error("Error generating coloring page:", error);
      toast.error(error.message || 'Failed to generate image.', { id: toastId });
    } finally {
      setIsLoading(false);
    }
  }, []);

  const downloadPdf = useCallback((image: string, prompt: string) => {
    if (!image) return;
    const doc = new jsPDF('p', 'mm', 'a4');
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;

    const imgWidth = pageWidth - margin * 2;
    const imgHeight = pageHeight - margin * 4;

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text(prompt, pageWidth / 2, margin + 5, { align: 'center', maxWidth: pageWidth - margin * 2 });
    
    doc.addImage(image, 'JPEG', margin, margin + 15, imgWidth, Math.min(imgHeight, imgWidth));

    addPdfBrandingFooter(doc, 'Sparky Studio', undefined, undefined, userProfile?.plan);
    doc.save(`${prompt.replace(/ /g, '_').slice(0, 20)}_coloring_page.pdf`);
  }, [userProfile?.plan]);

  return {
    isLoading,
    generatedImage,
    generateImage,
    downloadPdf,
  };
};