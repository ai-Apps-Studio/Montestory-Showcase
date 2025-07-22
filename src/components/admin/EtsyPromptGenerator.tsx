/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Project } from '../../types';
import { Loader2, Sparkles, Copy } from 'lucide-react';
import toast from 'react-hot-toast';

interface EtsyPromptGeneratorProps {
  project: Project; // The project we are generating a description for
}

interface GeneratedContent {
  title: string;
  description: string;
  tags: string[];
}

// Helper function to copy text to clipboard
const copyToClipboard = (text: string, fieldName: string) => {
  if (!text) {
    toast.error(`${fieldName} is empty!`);
    return;
  }
  navigator.clipboard.writeText(text);
  toast.success(`${fieldName} copied to clipboard!`);
};

export function EtsyPromptGenerator({ project }: EtsyPromptGeneratorProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [generatedContent, setGeneratedContent] = useState<GeneratedContent | null>(null);

  // Form state - pre-filled with project data but editable
  const [formData, setFormData] = useState({
    targetAudience: 'Parents, educators, therapists',
    ageRange: '3-5 years',
    keyBenefits: 'Learn letters in a fun way, develop vocabulary, independent activity for kids, ready to print material.',
    packageContent: '26 flashcards (A-Z), high-resolution PDF file, A4 and US Letter formats.',
    styleTheme: 'Watercolor, friendly animals, warm colors, safari, minimalist design.',
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const buildMasterPrompt = () => {
    return `
**Role:** You are a digital marketing and SEO expert specializing in the Etsy platform, with a deep understanding of educational products for children, especially those based on Montessori pedagogy. You are creative, empathetic, and focus on the benefits for parents and children.

**Objective:** Generate a complete and optimized description for a new digital product, ready to be copied directly to Etsy.

**Product Context:**
*   **Product Name:** "${project.title}"
*   **Target Audience:** ${formData.targetAudience}
*   **Recommended Age:** ${formData.ageRange}
*   **Key Benefits:** ${formData.keyBenefits}
*   **Package Content:** ${formData.packageContent}
*   **Style/Theme:** ${formData.styleTheme}

**Output Requirements:**
Generate a JSON object with the following keys: "title", "description", "tags".
- "title": A string of max 140 characters, optimized for search. Include keywords like "Printable", "Montessori", "Learning Activity", "Homeschool", "Toddler", "Preschool" and the specific theme.
- "description": A Markdown-formatted string containing the following sections: An introductory paragraph (Hook), Detailed Benefits (Bullet Points), "What You'll Receive", "Easy to Use", and an important note specifying it's a digital product.
- "tags": An array of 13 relevant string tags, which can be copied directly into the Etsy tags section. Include both general and specific terms.
`;
  };

  const handleGenerate = async () => {
    setIsLoading(true);
    setGeneratedContent(null);
    const masterPrompt = buildMasterPrompt();

    // TODO: Replace with the actual call to your Firebase Function `askSparky`
    // For now, we simulate a successful response for demonstration.
    console.log("--- MASTER PROMPT ---");
    console.log(masterPrompt);

    // SIMULATED AI CALL
    await new Promise(resolve => setTimeout(resolve, 2000));
    const simulatedResponse: GeneratedContent = {
      title: "Safari Alphabet Flashcards, Printable Montessori Cards, Toddler Learning Activity, Homeschool Preschool ABCs",
      description: `Transform learning the alphabet into a delightful safari adventure! 🦁 Our beautifully designed watercolor flashcards are perfect for little hands and curious minds.\n\n✨ **Key Benefits:**\n- **Engaging Learning:** Each card features a friendly animal, making letter recognition a joyful experience.\n- **Skill Development:** Helps develop vocabulary, letter-sound association, and fine motor skills.\n- **Instant Access:** Print at home and start learning in minutes! Perfect for busy parents and educators.\n\n📦 **What You'll Receive:**\n- 1 High-Resolution PDF file in A4 format.\n- 1 High-Resolution PDF file in US Letter format.\n- 26 unique alphabet flashcards (A-Z).\n\n💡 **Easy to Use:**\n1. **Download:** Instantly access your files after purchase.\n2. **Print:** Use your home printer or a local print shop.\n3. **Play & Learn:** Cut out the cards and start the fun!\n\n**PLEASE NOTE:** This is a digital download. No physical product will be shipped.`,
      tags: ["Montessori", "Printable ABCs", "Safari Nursery", "Homeschooling", "Toddler Activity", "Preschool Learning", "Alphabet Cards", "Educational Toy", "Learning Binder", "Busy Book Page", "Digital Download", "Watercolor Animal", "Jungle Theme"]
    };
    setGeneratedContent(simulatedResponse);
    // END SIMULATION

    setIsLoading(false);
    toast.success("Etsy content generated!");
  };

  return (
    <div className="p-4 sm:p-6 bg-gray-50 dark:bg-gray-900/50 rounded-lg shadow-sm">
      <h2 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-4">Etsy Content Generator</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Form Section */}
        <div className="space-y-4">
          <h3 className="font-semibold">1. Provide Product Context</h3>
          <div>
            <label htmlFor="targetAudience" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Target Audience</label>
            <input type="text" name="targetAudience" value={formData.targetAudience} onChange={handleInputChange} className="mt-1 block w-full input-style" />
          </div>
          <div>
            <label htmlFor="keyBenefits" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Key Benefits</label>
            <textarea name="keyBenefits" value={formData.keyBenefits} onChange={handleInputChange} rows={3} className="mt-1 block w-full input-style" />
          </div>
          <div>
            <label htmlFor="packageContent" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Package Content</label>
            <textarea name="packageContent" value={formData.packageContent} onChange={handleInputChange} rows={3} className="mt-1 block w-full input-style" />
          </div>
          <button onClick={handleGenerate} disabled={isLoading} className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md inline-flex items-center justify-center gap-2">
            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
            Generate Etsy Content
          </button>
        </div>

        {/* Results Section */}
        <div className="space-y-4">
          <h3 className="font-semibold">2. Copy Generated Content</h3>
          {generatedContent ? (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Generated Title</label>
                <div className="flex items-center space-x-2">
                  <input type="text" readOnly value={generatedContent.title} className="flex-grow input-style bg-gray-100 dark:bg-gray-700" />
                  <button onClick={() => copyToClipboard(generatedContent.title, 'Title')} className="p-2 btn-copy" title="Copy Title"><Copy size={18} /></button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Generated Description</label>
                <div className="flex items-start space-x-2">
                  <textarea readOnly value={generatedContent.description} rows={10} className="flex-grow input-style bg-gray-100 dark:bg-gray-700" />
                  <button onClick={() => copyToClipboard(generatedContent.description, 'Description')} className="p-2 btn-copy" title="Copy Description"><Copy size={18} /></button>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Generated Tags (comma-separated)</label>
                <div className="flex items-center space-x-2">
                  <input type="text" readOnly value={generatedContent.tags.join(', ')} className="flex-grow input-style bg-gray-100 dark:bg-gray-700" />
                  <button onClick={() => copyToClipboard(generatedContent.tags.join(', '), 'Tags')} className="p-2 btn-copy" title="Copy Tags"><Copy size={18} /></button>
                </div>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full bg-gray-100 dark:bg-gray-800 rounded-md p-8 text-gray-500">
              {isLoading ? <Loader2 className="animate-spin text-purple-500" size={32} /> : 'Generated content will appear here.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}