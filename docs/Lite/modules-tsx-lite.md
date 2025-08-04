/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { jsPDF } from 'jspdf';
import { Puzzle, BookOpen, PartyPopper, NotebookText, Brain, Loader2 } from 'lucide-react';
import { getFunctions, httpsCallable } from 'firebase/functions';

import { 
    WorkshopModule, WorkshopKitConfig, WorkshopKitBlueprint, StorySparkConfig, StorySparkBlueprint, 
    UltimatePartyPlannerConfig, UltimatePartyPlannerBlueprint, BoardGameConfig, BoardGameBlueprint,
    MarketingContentEngineConfig, MarketingContentEngineBlueprint, UserProfile, WorkshopComponent,
    Project, VisualStyle, FileItem
} from './types';
import { addPdfBrandingFooter } from './lib/utils';
import { parseJsonFromAiResponse } from './lib/utils';
import { AVAILABLE_COMPONENT_TYPES } from './views';
import { generateTextContent } from './firebaseFunctions';

// Tip pentru răspunsul generateImageContent
interface GenerateImageContentResult {
  imageBytes: string;
}

const WorkshopKitModule: WorkshopModule<WorkshopKitConfig, WorkshopKitBlueprint> = {
  moduleId: 'workshopKit', displayName: 'Project Kit', icon: Puzzle, categorySuggestion: 'project-kits', isPremium: false,
  renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData) => {
    const config = currentConfig as Partial<WorkshopKitConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { const { name, value, type } = e.target; const isCheckbox = type === 'checkbox'; onConfigChange({ ...config, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }); };
    return ( <div className="space-y-4"> <div> <label htmlFor="theme" className="block text-sm font-medium text-stone-700">Project Theme *</label> <input type="text" name="theme" id="theme" value={config.theme || ""} onChange={handleFormChange} className="form-input mt-1" required /> </div> <div> <label htmlFor="targetAge" className="block text-sm font-medium text-stone-700">Target Age </label> <select name="targetAge" id="targetAge" value={config.targetAge || "3-5 years"} onChange={handleFormChange} className="form-select mt-1 bg-white" disabled={isGiftModeActive && !!personalizationData.recipient_age}> {["3-5 years", "5-7 years", "7-9 years"].map(age => <option key={age} value={age}>{age}</option>)} {isGiftModeActive && personalizationData.recipient_age && !["3-5 years", "5-7 years", "7-9 years"].includes(personalizationData.recipient_age) && ( <option value={personalizationData.recipient_age} disabled>{personalizationData.recipient_age} (from Gift Mode)</option> )} </select> </div> <div className="flex items-center"> <input type="checkbox" name="includeColoringPages" id="includeColoringPages" checked={!!config.includeColoringPages} onChange={handleFormChange} className="form-checkbox" /> <label htmlFor="includeColoringPages" className="ml-2 text-sm text-stone-700">Auto-add Coloring Pages (AI may suggest more)</label> </div> <div className="flex items-center"> <input type="checkbox" name="includeCertificate" id="includeCertificate" checked={!!config.includeCertificate} onChange={handleFormChange} className="form-checkbox" /> <label htmlFor="includeCertificate" className="ml-2 text-sm text-stone-700">Auto-add Certificate (AI may suggest more)</label> </div> </div> );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle) => {
    // Eliminat orice referință la aiRef și GoogleGenAI din acest fișier.
    // și logica de generare AI trebuie să folosească Firebase Callable Functions (ex: generateTextContent)
    // Exemplu de înlocuire (pseudo):
    // const result = await generateTextContent({ prompt, ... });

    const componentList = (userDefinedComponents || []).map(c => `- ${c.name} (Type: ${c.type})`).join('\n');
    const availableComponentTypeIdsAndNames = AVAILABLE_COMPONENT_TYPES.map(ct => `'${ct.id}' (representing '${ct.name}')`).join(', ');
    
    let prompt = `You are a creative director for a children's educational content company.
    Project Title: "${projectTitle}"
    Theme: "${config.theme}"
    Target Age: "${config.targetAge}"
    ${isGiftModeActive && personalizationData.recipient_name ? `Personalized for: ${personalizationData.recipient_name}. Occasion: ${personalizationData.event}.` : ''}
    The user has already defined the following components for this project:
    ${componentList || "No specific components defined by user yet."}

    Your task is to:
    1. Create a "guideTitle" (catchy and creative, possibly incorporating the project title: ${projectTitle}).
    2. Write a "guideIntroduction" (2 paragraphs, magical and engaging for the target age).
    3. List 3-4 "learningObjectives" (array of strings).
    4. Provide "componentInstructions": An array of objects, where each object has "componentName" (matching one of the user-defined components above) and "instructions" (a short paragraph on how to prepare/use that specific component in line with the theme). If no user components, this can be an empty array.
    5. Generate "suggested_component_list": An array of 2-3 NEW and DIFFERENT printable component objects that would complement the theme and user-defined components. Each object in the array MUST have:
        - "name": A string for the component's name (e.g., "Jungle Friends Coloring Page", "Star Explorer Certificate").
        - "type": A string that MUST be one of the following exact IDs: ${availableComponentTypeIdsAndNames}.
        Example for suggested_component_list: [ { "name": "Magical Forest Coloring Sheet", "type": "coloringPage" }, { "name": "Brave Knight's Certificate", "type": "certificate" } ]

    Output a single, valid JSON object containing all these fields.
    If 'componentInstructions' or 'suggested_component_list' are not applicable or cannot be generated, provide an empty array for them.`;

    const response = await generateTextContent({ prompt });
    const parsedData = parseJsonFromAiResponse(response.data.text);
    
    let initialSuggestedComponents: Array<{ name: string; type: string; config?: Record<string, any> }> = parsedData.suggested_component_list || [];
    if (config.includeColoringPages && !initialSuggestedComponents.some(c => c.type === 'coloringPage')) {
      initialSuggestedComponents.unshift({ name: `${config.theme} Coloring Page`, type: 'coloringPage' });
    }
    if (config.includeCertificate && !initialSuggestedComponents.some(c => c.type === 'certificate')) {
      initialSuggestedComponents.unshift({ name: `${config.theme} Certificate`, type: 'certificate' });
    }
    
    return { 
        guideTitle: parsedData.guideTitle || `My ${config.theme} Project Kit`, 
        guideIntroduction: parsedData.guideIntroduction || `Welcome to the magical world of ${config.theme}! Get ready for an adventure.`, 
        learningObjectives: parsedData.learningObjectives || ['Learn new things', 'Have fun', 'Be creative'], 
        componentInstructions: parsedData.componentInstructions || [], 
        suggested_component_list: initialSuggestedComponents 
    };
  },
  generateFinalAssets: async (
    config: WorkshopKitConfig, 
    blueprint: WorkshopKitBlueprint, 
    projectComponents: WorkshopComponent[], 
    projectTitle: string, 
    aiRef: React.MutableRefObject<GoogleGenAI | null>, 
    visualStylePrompt?: string, 
    brandName?: string, 
    defaultLanguage?: string, 
    userPlan?: UserProfile['plan'],
    checkAiUsageCallback?: () => Promise<boolean>
  ): Promise<FileItem[]> => {
    const files: FileItem[] = []; 
    const mainDoc = new jsPDF(); 
    let yPos = 20; 
    const pageHeight = mainDoc.internal.pageSize.getHeight(); 
    const pageWidth = mainDoc.internal.pageSize.getWidth(); 
    const margin = 20;
    
    const addPageIfNeeded = (docInstance: jsPDF, currentY: number, spaceNeeded: number = 20): number => { 
      if (currentY + spaceNeeded > docInstance.internal.pageSize.getHeight() - margin - 10) { // 10 for footer
        addPdfBrandingFooter(docInstance, brandName, undefined, undefined, userPlan); 
        docInstance.addPage(); 
        return margin; 
      } 
      return currentY; 
    };

    mainDoc.setFontSize(22); 
    mainDoc.setFont('helvetica', 'bold'); 
    const titleLines = mainDoc.splitTextToSize(blueprint.guideTitle || projectTitle, pageWidth - margin * 2); 
    yPos = addPageIfNeeded(mainDoc, yPos, titleLines.length * 10 + 10);
    mainDoc.text(titleLines, Number(pageWidth / 2), Number(yPos), { align: 'center'}); 
    yPos += titleLines.length * 10 + 10; 
    
    mainDoc.setFontSize(12); 
    mainDoc.setFont('helvetica', 'normal'); 
    const introLines = mainDoc.splitTextToSize(blueprint.guideIntroduction || "Introduction placeholder.", pageWidth - margin * 2); 
    yPos = addPageIfNeeded(mainDoc, yPos, introLines.length * 7 + 10);
    mainDoc.text(introLines, Number(margin), Number(yPos)); 
    yPos += introLines.length * 7 + 10; 
    
    mainDoc.setFontSize(16); 
    mainDoc.setFont('helvetica', 'bold'); 
    yPos = addPageIfNeeded(mainDoc, yPos, 8);
    mainDoc.text("Learning Objectives:", Number(margin), Number(yPos)); 
    yPos += 8; 
    
    mainDoc.setFontSize(11); 
    mainDoc.setFont('helvetica', 'normal'); 
    (blueprint.learningObjectives || []).forEach(obj => { 
      const objLines = mainDoc.splitTextToSize(`• ${obj}`, pageWidth - (margin * 2 + 5)); 
      yPos = addPageIfNeeded(mainDoc, yPos, objLines.length * 6 + 2);
      mainDoc.text(objLines, Number(margin + 5), Number(yPos)); 
      yPos += objLines.length * 6 + 2; 
    }); 
    yPos += 5; 
    
    if (blueprint.componentInstructions && blueprint.componentInstructions.length > 0) { 
      mainDoc.setFontSize(16); 
      mainDoc.setFont('helvetica', 'bold'); 
      yPos = addPageIfNeeded(mainDoc, yPos, 8);
      mainDoc.text("Let's Get Started! (Component Guide):", Number(margin), Number(yPos)); 
      yPos += 8; 
      for (const instr of blueprint.componentInstructions) { 
        mainDoc.setFontSize(14); 
        mainDoc.setFont('helvetica', 'bold'); 
        yPos = addPageIfNeeded(mainDoc, yPos, 7);
        mainDoc.text(instr.componentName, Number(margin), Number(yPos)); 
        yPos += 7; 
        mainDoc.setFontSize(11); 
        mainDoc.setFont('helvetica', 'normal'); 
        const instructionLines = mainDoc.splitTextToSize(instr.instructions, pageWidth - (margin * 2 + 5)); 
        yPos = addPageIfNeeded(mainDoc, yPos, instructionLines.length * 6 + 10);
        mainDoc.text(instructionLines, Number(margin + 5), Number(yPos)); 
        yPos += instructionLines.length * 6 + 10; 
      } 
    }
    addPdfBrandingFooter(mainDoc, brandName, undefined, undefined, userPlan); 
    files.push({ filename: 'Project_Guide.pdf', data: mainDoc.output('blob') });
    
    for (const [index, component] of (projectComponents || []).entries()) { 
      const compDoc = new jsPDF(); 
      let compYPos = 20; 
      const compPageWidth = compDoc.internal.pageSize.getWidth();
      const compPageHeight = compDoc.internal.pageSize.getHeight(); 
      compDoc.setFontSize(18); 
      compDoc.setFont('helvetica', 'bold'); 
      compDoc.text(component.name, Number(margin), Number(compYPos)); 
      compYPos += 10; 
      compDoc.setFontSize(12); 
      compDoc.setFont('helvetica', 'normal'); 
      compDoc.text(`Component Type: ${AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === component.type)?.name || component.type}`, Number(margin), Number(compYPos)); 
      compYPos += 15; 
      
      if (component.type === 'coloringPage' && checkAiUsageCallback) {
        if (!await checkAiUsageCallback()) {
             compDoc.setFontSize(10); compDoc.setTextColor(255,100,0);
             const skipText = "AI image generation for this page was skipped due to usage limits. Upgrade to premium for unlimited generations.";
             compDoc.text(skipText, margin, compYPos, {maxWidth: compPageWidth - margin * 2});
        } else {
            try {
                // Step 1: Generate a detailed, high-quality prompt for the image generator.
                const imageSubjectFromConfig = component.config?.imageSubject || config.theme;
                const imagePromptRequest = `
You are an expert prompt engineer for an AI image generator creating children's coloring pages.
Your task is to generate a single, highly effective image prompt for the AI model 'imagen-3.0-generate-002'.
The final image MUST be a black and white coloring page.

INPUTS:
- Theme: "${config.theme}"
- Specific Subject: "${imageSubjectFromConfig}"
- Desired Visual Style: "${visualStylePrompt || 'simple black and white line art, bold outlines, large areas for coloring'}"
- Target Audience: Children aged ${config.targetAge || '3-7 years'}.

PROMPT REQUIREMENTS:
- The prompt must explicitly state "black and white coloring page".
- It must describe the subject matter clearly and engagingly.
- It must incorporate the desired visual style, emphasizing "bold outlines" and "minimal to no shading".
- The scene should be simple, avoiding excessive background clutter unless it's part of the theme.
- Do NOT include any instructions or conversational text in your output.

OUTPUT:
A single string containing only the finished, detailed image prompt.`;

                // Folosește Firebase Callable Function pentru generare prompt (sau local dacă vrei)
                const imagePromptGenResponse = await generateTextContent({ prompt: imagePromptRequest });
                const detailedImagePrompt = (imagePromptGenResponse.data as { text: string }).text.trim();
                
                // Step 2: Folosește Firebase Callable Function pentru generare imagine
                const functionsInstance = getFunctions();
                const generateImageFunction = httpsCallable<{ prompt: string; model: string }, GenerateImageContentResult>(functionsInstance, 'generateImageContent');
                const imageGenResponse = await generateImageFunction({
                    prompt: detailedImagePrompt,
                    model: 'imagen-3.0-generate-002'
                });
                const base64ImageBytes = (imageGenResponse.data as GenerateImageContentResult).imageBytes;

                if (base64ImageBytes) {
                    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                    const imgWidth = compPageWidth - margin * 2; 
                    const imgHeight = (compPageHeight - compYPos - margin - 15); // Adjust for footer
                    
                    compDoc.addImage(imageUrl, 'JPEG', margin, compYPos, imgWidth, Math.min(imgHeight, imgWidth) ); // Keep it square-ish
                } else {
                    throw new Error("No image data received from Imagen model.");
                }
            } catch (imageError) {
                console.error("Error during coloring page asset generation:", component.name, imageError);
                compDoc.setFontSize(10); compDoc.setTextColor(255, 0, 0);
                const errorText = `Failed to generate AI image. Details: ${(imageError as Error).message}.`;
                compDoc.text(errorText, margin, compYPos, { maxWidth: compPageWidth - margin * 2 });
            }
        }

      } else if (component.type === 'customText' && component.config?.textContent) {
        compDoc.setFontSize(12);
        compDoc.setFont('helvetica', 'normal');
        const textContentLines = compDoc.splitTextToSize(component.config.textContent, compPageWidth - margin * 2);
        compYPos = addPageIfNeeded(compDoc, compYPos, textContentLines.length * 7 + 10);
        compDoc.text(textContentLines, Number(margin), Number(compYPos));
        compYPos += textContentLines.length * 7 + 10;
      } else { 
        const placeholderText = `This is a printable page for the "${component.name}" component.
Visual Style to be applied: "${visualStylePrompt || 'default style'}".
Further content or layout will depend on the specific type: ${component.type}.`;
        const componentContentLines = compDoc.splitTextToSize(placeholderText, compPageWidth - margin * 2); 
        compYPos = addPageIfNeeded(compDoc, compYPos, componentContentLines.length * 6 + 10);
        compDoc.text(componentContentLines, Number(margin), Number(compYPos)); 
        compYPos += componentContentLines.length * 6 + 10; 
      } 
      
      if (visualStylePrompt && component.type !== 'coloringPage') { 
        compDoc.setFontSize(9); 
        compDoc.setFont('helvetica', 'italic'); 
        const styleNoteLines = compDoc.splitTextToSize(`Visual Style note: "${visualStylePrompt.substring(0,100)}${visualStylePrompt.length > 100 ? '...' : ''}"`, compPageWidth - margin * 2); 
        compYPos = addPageIfNeeded(compDoc, compYPos, styleNoteLines.length * 5 + 5);
        compDoc.text(styleNoteLines, Number(margin), Number(compYPos));
        compYPos += styleNoteLines.length * 5 + 5;
      }
      
      addPdfBrandingFooter(compDoc, brandName, undefined, undefined, userPlan); 
      files.push({ filename: `${component.name.replace(/ /g, '_')}_Printable_${index+1}.pdf`, data: compDoc.output('blob') }); 
    }
    return files;
  }
};

const StorySparkModule: WorkshopModule<StorySparkConfig, StorySparkBlueprint> = {
  moduleId: 'storySpark', displayName: 'Story Spark Book', icon: BookOpen, categorySuggestion: 'story-books', isPremium: true,
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<StorySparkConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onConfigChange({ ...config, [e.target.name]: e.target.value });
    return (
      <div className="space-y-4">
        <div><label htmlFor="characterDescription" className="block text-sm font-medium text-stone-700">Main Character Description *</label><textarea name="characterDescription" id="characterDescription" value={config.characterDescription || ""} onChange={handleFormChange} rows={3} className="form-input mt-1" required /></div>
        <div><label htmlFor="storyTheme" className="block text-sm font-medium text-stone-700">Story Theme *</label><input type="text" name="storyTheme" id="storyTheme" value={config.storyTheme || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
        <div><label htmlFor="moralOfTheStory" className="block text-sm font-medium text-stone-700">Moral of the Story</label><input type="text" name="moralOfTheStory" id="moralOfTheStory" value={config.moralOfTheStory || ""} onChange={handleFormChange} className="form-input mt-1" /></div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    // Toate referințele la aiRef și GoogleGenAI au fost eliminate. Logica AI folosește doar generateTextContent (Firebase Callable Function).

    // --- Step 1: Generate Title and Plot Outline ---
    const plotPrompt = `You are a children's story author. Based on the following inputs, generate a story title and a plot outline.
    Character: "${config.characterDescription}"
    Theme: "${config.storyTheme}"
    Moral: "${config.moralOfTheStory || 'Not specified, be creative!'}"
    ${isGiftModeActive && personalizationData.recipient_name ? `Tailor this story slightly for ${personalizationData.recipient_name}.` : ''}

    Output a single, valid JSON object with two keys:
    1. "storyTitle": A captivating title for the story.
    2. "plotOutline": An array of 5-7 objects, where each object has "step" (number) and "plot_point" (a string describing that part of the story).
    `;
    const plotResponse = await generateTextContent({ prompt: plotPrompt });
    const plotData = parseJsonFromAiResponse(plotResponse.data.text) as { storyTitle: string; plotOutline: Array<{ step: number; plot_point: string; }> };

    if (!plotData.storyTitle || !plotData.plotOutline || plotData.plotOutline.length === 0) {
        throw new Error("AI failed to generate a valid story title and plot outline.");
    }
    
    // --- Step 2: Generate Full Story Pages based on the plot ---
    const storyPagesPrompt = `You are a children's story writer. Continue the story based on the title and plot outline provided.
    Story Title: "${plotData.storyTitle}"
    Plot Outline: ${JSON.stringify(plotData.plotOutline)}

    Your task is to write the full story and format it into an array of page objects.
    The output must be a single, valid JSON object with one key: "fullStoryPages".
    This key should contain an array of 8-12 objects, each representing a page. Each object MUST have:
    - "pageNumber" (integer, starting from 1)
    - "pageText" (1-3 age-appropriate sentences of story text for this page, flowing logically from the plot.)
    - "imagePrompt" (a detailed and vivid prompt for an AI image generator like Imagen, describing the scene for this specific page. It should be suitable for a children's storybook illustration.)

    Example for a single page object:
    { "pageNumber": 1, "pageText": "Leo the lion cub woke up and stretched. Today was the day of the great jungle race!", "imagePrompt": "A cute, fluffy lion cub stretching in a sun-drenched jungle clearing, surrounded by vibrant green leaves and colorful flowers, cartoon style." }
    `;
    const storyPagesResponse = await generateTextContent({ prompt: storyPagesPrompt });
    const storyPagesData = parseJsonFromAiResponse(storyPagesResponse.data.text) as { fullStoryPages: Array<{ pageNumber: number; pageText: string; imagePrompt: string; }> };
    
    // --- Combine results and return ---
    return { 
        storyTitle: plotData.storyTitle, 
        plotOutline: plotData.plotOutline, 
        fullStoryPages: storyPagesData.fullStoryPages || [] 
    };
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback ) => {
    const files: FileItem[] = [];
    const storyDoc = new jsPDF('p', 'mm', 'a5'); // A5 format
    const margin = 10; // Margin for A5
    const pageWidth = storyDoc.internal.pageSize.getWidth();
    const pageHeight = storyDoc.internal.pageSize.getHeight();
    let totalPagesWithTitle = (blueprint.fullStoryPages?.length || 0) + 1;
    let pageCounter = 0;
    
    // Helper to add footer and increment page count
    const addFooterForPage = (doc: jsPDF) => {
        pageCounter++;
        addPdfBrandingFooter(doc, brandName, pageCounter, totalPagesWithTitle, userPlan);
    }

    // --- Title Page ---
    storyDoc.setFontSize(22); // Adjusted for A5
    storyDoc.setFont("helvetica", "bold");
    const titleLines = storyDoc.splitTextToSize(blueprint.storyTitle || projectTitle, pageWidth - margin * 2);
    let yPos = pageHeight / 3;
    storyDoc.text(titleLines, pageWidth / 2, yPos, { align: 'center' });
    addFooterForPage(storyDoc);

    // --- Story Pages ---
    if (!blueprint.fullStoryPages) {
      files.push({ filename: `${(blueprint.storyTitle || projectTitle).replace(/ /g, '_')}_A5_Storybook.pdf`, data: storyDoc.output('blob') });
      return files;
    }

    for (const page of blueprint.fullStoryPages) {
        storyDoc.addPage();
        
        // --- Top Half: Image ---
        const imageAreaTop = margin;
        const imageAreaHeight = pageHeight / 2 - margin;

        if (aiRef.current && checkAiUsageCallback && await checkAiUsageCallback()) {
            try {
                let imagePromptForImagen = page.imagePrompt;
                if (visualStylePrompt && !imagePromptForImagen.toLowerCase().includes("style:")) {
                    imagePromptForImagen = `${page.imagePrompt}. ${visualStylePrompt}`;
                }

                const imageResponse = await aiRef.current.models.generateImages({
                    model: 'imagen-3.0-generate-002',
                    prompt: imagePromptForImagen,
                    config: { numberOfImages: 1, outputMimeType: 'image/jpeg' },
                });
                const base64ImageBytes = imageResponse.generatedImages[0]?.image.imageBytes;
                if (base64ImageBytes) {
                    const imageUrl = `data:image/jpeg;base64,${base64ImageBytes}`;
                    const imgWidth = pageWidth - margin * 2;
                    const imgHeight = imageAreaHeight - (margin / 2); // Leave some space
                    storyDoc.addImage(imageUrl, 'JPEG', margin, imageAreaTop, imgWidth, imgHeight, undefined, 'FAST');
                } else { throw new Error("No image data from Imagen."); }
            } catch (imgError) {
                console.error(`Error generating image for story page ${page.pageNumber}:`, imgError);
                storyDoc.setFontSize(8); storyDoc.setTextColor(255,0,0);
                storyDoc.text(`[Image generation failed for this page]`, margin, imageAreaTop + imageAreaHeight/2, {maxWidth: pageWidth - margin*2});
            }
        } else {
            storyDoc.setFontSize(8); storyDoc.setTextColor(150,150,150);
            const imgPlaceholderText = `[Illustration placeholder for: ${page.imagePrompt.substring(0, 80)}...]`;
            storyDoc.rect(margin, imageAreaTop, pageWidth - margin*2, imageAreaHeight - (margin/2), 'S'); 
            storyDoc.text(imgPlaceholderText, margin + 5, imageAreaTop + imageAreaHeight / 2, {maxWidth: pageWidth - margin*2 -10});
        }

        // --- Bottom Half: Text ---
        const textAreaTop = pageHeight / 2 + (margin / 2);
        storyDoc.setFontSize(11); // Adjusted for A5
        storyDoc.setFont("helvetica", "normal"); 
        storyDoc.setTextColor(0,0,0);
        const textLines = storyDoc.splitTextToSize(page.pageText, pageWidth - margin * 2);
        storyDoc.text(textLines, margin, textAreaTop, { maxWidth: pageWidth - margin * 2 });
        
        addFooterForPage(storyDoc);
    }
    
    files.push({ filename: `${(blueprint.storyTitle || projectTitle).replace(/ /g, '_')}_A5_Storybook.pdf`, data: storyDoc.output('blob') });
    return files;
  }
};

const UltimatePartyPlannerModule: WorkshopModule<UltimatePartyPlannerConfig, UltimatePartyPlannerBlueprint> = {
  moduleId: 'ultimatePartyPlanner', displayName: 'Ultimate Party Planner', icon: PartyPopper, categorySuggestion: 'party-games-planners', isPremium: true,
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<UltimatePartyPlannerConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => { const { name, value, type } = e.target; const isCheckbox = type === 'checkbox'; onConfigChange({ ...config, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }); };
    return (
      <div className="space-y-4">
        <div><label htmlFor="theme" className="form-label">Party Theme *</label><input type="text" name="theme" id="theme" value={config.theme || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label htmlFor="honoreeName" className="form-label">Honoree's Name *</label><input type="text" name="honoreeName" id="honoreeName" value={config.honoreeName || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
          <div><label htmlFor="honoreeAge" className="form-label">Honoree's Age (e.g., 5th, 30th) *</label><input type="text" name="honoreeAge" id="honoreeAge" value={config.honoreeAge || ""} onChange={handleFormChange} className="form-input mt-1" required /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label htmlFor="eventDate" className="form-label">Event Date (Optional)</label><input type="date" name="eventDate" id="eventDate" value={config.eventDate || ""} onChange={handleFormChange} className="form-input mt-1 bg-white" /></div>
          <div><label htmlFor="eventLocation" className="form-label">Event Location (Optional)</label><input type="text" name="eventLocation" id="eventLocation" value={config.eventLocation || ""} onChange={handleFormChange} className="form-input mt-1" /></div>
        </div>
        <fieldset className="border border-stone-300 p-3 rounded-md">
          <legend className="text-sm font-medium text-stone-700 px-1">Decorations (Check to include)</legend>
          <div className="space-y-2 mt-1">
            <div className="flex items-center"><input type="checkbox" name="decorBanner" id="decorBanner" checked={!!config.decorBanner} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="decorBanner" className="ml-2 form-label-sm">Themed Banner</label></div>
            <div className="flex items-center"><input type="checkbox" name="decorToppers" id="decorToppers" checked={!!config.decorToppers} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="decorToppers" className="ml-2 form-label-sm">Cupcake Toppers / Food Picks</label></div>
          </div>
        </fieldset>
        <fieldset className="border border-stone-300 p-3 rounded-md">
          <legend className="text-sm font-medium text-stone-700 px-1">Games & Activities (Select)</legend>
          <div className="space-y-2 mt-1">
            <div><label htmlFor="gameMain" className="form-label-sm">Main Themed Game (Optional)</label><select name="gameMain" id="gameMain" value={config.gameMain || ""} onChange={handleFormChange} className="form-select mt-1 text-sm bg-white"><option value="">None</option><option value="escapeRoom">Themed Mini Escape Room</option><option value="treasureHunt">Themed Treasure Hunt</option></select></div>
            <div className="flex items-center"><input type="checkbox" name="gameMime" id="gameMime" checked={!!config.gameMime} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="gameMime" className="ml-2 form-label-sm">Themed Charades/Mime Game</label></div>
            <div className="flex items-center"><input type="checkbox" name="gameBingo" id="gameBingo" checked={!!config.gameBingo} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="gameBingo" className="ml-2 form-label-sm">Themed Bingo Game</label></div>
          </div>
        </fieldset>
         <div className="flex items-center"><input type="checkbox" name="generateVideoInvitation" id="generateVideoInvitation" checked={!!config.generateVideoInvitation} onChange={handleFormChange} className="form-checkbox" /><label htmlFor="generateVideoInvitation" className="ml-2 form-label-sm">Generate Short Video Invitation Script (AI)</label></div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    // Toate referințele la aiRef și GoogleGenAI au fost eliminate. Logica AI folosește doar generateTextContent (Firebase Callable Function).

    const gameSelections = [
        config.gameMain ? `Main Game: ${config.gameMain}` : '',
        config.gameMime ? 'Charades/Mime' : '',
        config.gameBingo ? 'Bingo' : ''
    ].filter(Boolean).join(', ');

    const prompt = `You are a professional party planner AI assistant.
    Party Theme: "${config.theme}"
    Honoree: ${config.honoreeName}, celebrating their ${config.honoreeAge} birthday.
    ${config.eventDate ? `Event Date: ${config.eventDate}.` : ''}
    ${config.eventLocation ? `Event Location: ${config.eventLocation}.` : ''}
    ${isGiftModeActive && personalizationData.recipient_name ? `This plan is a gift for ${personalizationData.recipient_name}.` : ''}

    Selected Decor:
    - Banner: ${config.decorBanner ? 'Yes' : 'No'}
    - Toppers: ${config.decorToppers ? 'Yes' : 'No'}

    Selected Games: ${gameSelections || 'None specified, suggest 1-2 simple themed games if appropriate.'}

    Your task is to generate a comprehensive party plan. Output a single, valid JSON object with the following structure:
    {
      "planning_guide": {
        "timeline_checklist": {
          "4_weeks_before": ["Item 1 for 4 weeks out...", "Item 2..."],
          "1_week_before": ["Item 1 for 1 week out...", "Item 2..."],
          "party_day": ["Morning of party...", "During party..."]
        },
        "themed_food_ideas": ["Creative food idea 1 (e.g., 'Dinosaur Eggs' - grapes)", "Food idea 2..."],
        "decor_suggestions": ["DIY decor idea 1 incorporating the theme...", "Store-bought suggestion..."]
      },
      "game_instructions": [ // Array of game objects. Only include if games were selected or you are suggesting some.
        {
          "game_name": "Full Game Name (e.g., Pirate Treasure Hunt)",
          "setup_instructions": "Detailed setup steps.",
          "rules_for_kids": "Simple rules explained for children."
        }
      ],
      "printable_content": { // Text for printables. AI should generate this.
        "invitation_text": "Wording for a party invitation, including placeholders for details. Make it exciting and themed.",
        "thank_you_card_text": "Short and sweet thank you message text, themed."
      }
    }
    If a section isn't applicable (e.g., no games chosen and none suggested), its value can be an empty array or object as appropriate for the structure.
    Ensure all text is creative, themed, and engaging for kids and parents.
    `;
    const response = await generateTextContent({ prompt });
    return parseJsonFromAiResponse(response.text) as UltimatePartyPlannerBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const planDoc = new jsPDF();
    let yPos = 20;
    const margin = 20;
    const pageWidth = planDoc.internal.pageSize.getWidth();
    let planPageCount = {current: 1};
    const estTotalPlanPages = 5; // Placeholder, real calculation would be more complex

    const addPageIfNeededParty = (doc: jsPDF, currentY: number, spaceNeeded: number = 10, pageCounter: {current: number}, totalPages: number) => {
        if (currentY + spaceNeeded > doc.internal.pageSize.getHeight() - margin - 10) { // 10 for footer
            addPdfBrandingFooter(doc, brandName, pageCounter.current, totalPages, userPlan);
            doc.addPage(); 
            pageCounter.current++;
            return margin;
        }
        return currentY;
    };

    // --- Generate Party Plan PDF ---
    planDoc.setFontSize(22); planDoc.setFont("helvetica", "bold");
    const planTitle = `${config.honoreeName}'s ${config.honoreeAge} ${config.theme} Party Plan!`;
    const planTitleLines = planDoc.splitTextToSize(planTitle, pageWidth - margin*2);
    yPos = addPageIfNeededParty(planDoc, yPos, planTitleLines.length * 10 + 10, planPageCount, estTotalPlanPages);
    planDoc.text(planTitleLines, pageWidth/2, yPos, {align: 'center'});
    yPos += planTitleLines.length * 10 + 10;

    if (blueprint.planning_guide) {
        const pg = blueprint.planning_guide;
        if (pg.timeline_checklist) {
            planDoc.setFontSize(16); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); planDoc.text("Timeline & Checklist", margin, yPos); yPos += 8;
            planDoc.setFontSize(11); planDoc.setFont("helvetica", "normal");
            Object.entries(pg.timeline_checklist).forEach(([timeframe, tasks]) => {
                planDoc.setFontSize(13); planDoc.setFont("helvetica", "bolditalic");
                yPos = addPageIfNeededParty(planDoc, yPos, 8, planPageCount, estTotalPlanPages); planDoc.text(timeframe.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase()), margin, yPos); yPos +=6;
                planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
                (tasks as string[]).forEach(task => { 
                    const taskLines = planDoc.splitTextToSize(`☐ ${task}`, pageWidth - margin*2 - 5);
                    yPos = addPageIfNeededParty(planDoc, yPos, taskLines.length * 5 + 2, planPageCount, estTotalPlanPages); 
                    planDoc.text(taskLines, margin + 5, yPos); yPos += taskLines.length * 5 + 2;
                });
            });
            yPos += 5;
        }
        if (pg.themed_food_ideas && pg.themed_food_ideas.length > 0) {
            planDoc.setFontSize(16); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); planDoc.text("Themed Food Ideas", margin, yPos); yPos += 8;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            pg.themed_food_ideas.forEach(idea => {
                 const ideaLines = planDoc.splitTextToSize(`• ${idea}`, pageWidth - margin*2 - 5);
                 yPos = addPageIfNeededParty(planDoc, yPos, ideaLines.length * 5 + 2, planPageCount, estTotalPlanPages);
                 planDoc.text(ideaLines, margin + 5, yPos); yPos += ideaLines.length * 5 + 2;
            });
            yPos += 5;
        }
        if (pg.decor_suggestions && pg.decor_suggestions.length > 0) {
             planDoc.setFontSize(16); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); planDoc.text("Decoration Suggestions", margin, yPos); yPos += 8;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            pg.decor_suggestions.forEach(suggestion => {
                 const sugLines = planDoc.splitTextToSize(`• ${suggestion}`, pageWidth - margin*2 - 5);
                 yPos = addPageIfNeededParty(planDoc, yPos, sugLines.length * 5 + 2, planPageCount, estTotalPlanPages);
                 planDoc.text(sugLines, margin + 5, yPos); yPos += sugLines.length * 5 + 2;
            });
            yPos += 5;
        }
    }
    
    // Add Game Instructions to Party Plan PDF
    if (blueprint.game_instructions && blueprint.game_instructions.length > 0) {
        planDoc.setFontSize(18); planDoc.setFont("helvetica", "bold");
        yPos = addPageIfNeededParty(planDoc, yPos, 12, planPageCount, estTotalPlanPages);
        planDoc.text("Party Games & Activities", margin, yPos); yPos += 10;
        
        blueprint.game_instructions.forEach(game => {
            planDoc.setFontSize(15); planDoc.setFont("helvetica", "bold");
            yPos = addPageIfNeededParty(planDoc, yPos, 10, planPageCount, estTotalPlanPages); 
            const gameNameLines = planDoc.splitTextToSize(game.game_name, pageWidth - margin*2);
            planDoc.text(gameNameLines, margin, yPos); yPos += gameNameLines.length * 7 + 5;

            planDoc.setFontSize(12); planDoc.setFont("helvetica", "italic");
            yPos = addPageIfNeededParty(planDoc, yPos, 8, planPageCount, estTotalPlanPages);
            planDoc.text("Setup:", margin, yPos); yPos += 6;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            const setupLines = planDoc.splitTextToSize(game.setup_instructions, pageWidth-margin*2 - 5);
            yPos = addPageIfNeededParty(planDoc, yPos, setupLines.length * 5 + 5, planPageCount, estTotalPlanPages); 
            planDoc.text(setupLines, margin + 5, yPos); yPos += setupLines.length*5 + 5;
            
            planDoc.setFontSize(12); planDoc.setFont("helvetica", "italic");
            yPos = addPageIfNeededParty(planDoc, yPos, 8, planPageCount, estTotalPlanPages);
            planDoc.text("Rules for Kids:", margin, yPos); yPos += 6;
            planDoc.setFontSize(10); planDoc.setFont("helvetica", "normal");
            const rulesLines = planDoc.splitTextToSize(game.rules_for_kids, pageWidth-margin*2 - 5);
            yPos = addPageIfNeededParty(planDoc, yPos, rulesLines.length * 5 + 10, planPageCount, estTotalPlanPages); 
            planDoc.text(rulesLines, margin + 5, yPos); yPos += rulesLines.length*5 + 10;
        });
    }

    addPdfBrandingFooter(planDoc, brandName, planPageCount.current, estTotalPlanPages, userPlan); // Final footer for plan
    files.push({ filename: "Party_Plan.pdf", data: planDoc.output('blob')});

    // --- Generate Printables PDF (Placeholders) ---
    const printablesDoc = new jsPDF();
    let printableYPos = margin;
    let printablePageCount = {current: 1};
    const estTotalPrintablePages = 5; // Placeholder

    printablesDoc.setFontSize(20); printablesDoc.setFont("helvetica", "bold");
    printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 12, printablePageCount, estTotalPrintablePages);
    printablesDoc.text("Party Printables", pageWidth/2, printableYPos, {align: 'center'});
    printableYPos += 15;

    if (blueprint.printable_content?.invitation_text) {
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 10, printablePageCount, estTotalPrintablePages);
        printablesDoc.text("Invitation Text Suggestion", margin, printableYPos); printableYPos += 8;
        printablesDoc.setFontSize(12); printablesDoc.setFont("helvetica", "normal");
        const inviteLines = printablesDoc.splitTextToSize(blueprint.printable_content.invitation_text, pageWidth - margin*2);
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, inviteLines.length * 6 + 15, printablePageCount, estTotalPrintablePages);
        printablesDoc.text(inviteLines, margin, printableYPos); printableYPos += inviteLines.length * 6 + 15;
    }
    
    if (blueprint.printable_content?.thank_you_card_text) {
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 10, printablePageCount, estTotalPrintablePages);
        printablesDoc.text("Thank You Card Text Suggestion", margin, printableYPos); printableYPos += 8;
        printablesDoc.setFontSize(12); printablesDoc.setFont("helvetica", "normal");
        const thanksLines = printablesDoc.splitTextToSize(blueprint.printable_content.thank_you_card_text, pageWidth - margin*2);
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, thanksLines.length * 6 + 15, printablePageCount, estTotalPrintablePages);
        printablesDoc.text(thanksLines, margin, printableYPos); printableYPos += thanksLines.length * 6 + 15;
    }

    if (config.decorBanner) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) { /* new page started */ } else { printablesDoc.addPage(); printablePageCount.current++; } // Force new page for major section
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text("Banner Elements (Placeholder)", pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Design individual banner letters/shapes here for the "${config.theme}" theme. For example, for a "Happy Birthday" banner, you might have pages for each letter.`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
        printablesDoc.setDrawColor(200); printablesDoc.rect(margin, printableYPos, pageWidth - margin*2, 60, 'S');
        printablesDoc.text("e.g., 'H-A-P-P-Y'", margin + 5, printableYPos + 30, {align: 'center', maxWidth: pageWidth - margin*2 -10});
        printableYPos += 70;
    }

    if (config.decorToppers) {
         printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1 && config.decorBanner) { /* Already on a new page from banner perhaps */ } else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text("Cupcake Toppers (Placeholders)", pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Design circular or themed topper shapes here, reflecting the "${config.theme}" theme. Create multiple designs for variety.`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
        for(let i=0; i<3; i++) {
            printablesDoc.circle(margin + 30 + i * 50, printableYPos + 25, 20, 'S');
            printablesDoc.text(`Topper ${i+1}`, margin + 30 + i * 50, printableYPos + 25, {align: 'center'});
        }
        printableYPos += 60;
    }
    
    // Placeholder pages for selected games if any
    if (config.gameMain) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) {} else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text(`Printables for: ${config.gameMain}`, pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Include placeholder designs for any cards, tokens, or sheets needed for the ${config.gameMain} game, themed to "${config.theme}".`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
    }
     if (config.gameMime) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) {} else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text(`Printables for: Charades/Mime Game`, pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Include placeholder designs for charade cards with "${config.theme}" themed words or actions.`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
    }
     if (config.gameBingo) {
        printableYPos = addPageIfNeededParty(printablesDoc, printableYPos, 20, printablePageCount, estTotalPrintablePages);
        if (printableYPos === margin && printablePageCount.current > 1) {} else { printablesDoc.addPage(); printablePageCount.current++; }
        printableYPos = margin;
        printablesDoc.setFontSize(18); printablesDoc.setFont("helvetica", "bold");
        printablesDoc.text(`Printables for: Bingo Game`, pageWidth/2, printableYPos, {align: 'center'}); printableYPos += 15;
        printablesDoc.setFontSize(12);
        printablesDoc.text(`Include placeholder designs for bingo cards and caller cards, themed to "${config.theme}".`, margin, printableYPos, {maxWidth: pageWidth-margin*2}); printableYPos += 20;
    }

    addPdfBrandingFooter(printablesDoc, brandName, printablePageCount.current, estTotalPrintablePages, userPlan);
    files.push({ filename: "Party_Printables.pdf", data: printablesDoc.output('blob')});
    
    return files;
  }
};

const BoardGameModule: WorkshopModule<BoardGameConfig, BoardGameBlueprint> = {
  moduleId: 'boardGameGenerator',
  displayName: 'Board Game Generator',
  icon: NotebookText,
  isPremium: true,
  categorySuggestion: 'party-games-planners',
  renderConfigForm: (currentConfig, onConfigChange) => {
    const config = currentConfig as Partial<BoardGameConfig>;
    const handleFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onConfigChange({ ...config, [e.target.name]: e.target.value });
    return (
      <div className="space-y-4">
        <div>
          <label htmlFor="gameTheme" className="form-label">Game Theme *</label>
          <input type="text" name="gameTheme" id="gameTheme" value={config.gameTheme || ""} onChange={handleFormChange} className="form-input mt-1" required />
        </div>
        <div>
          <label htmlFor="playerCount" className="form-label">Number of Players *</label>
          <input type="text" name="playerCount" id="playerCount" value={config.playerCount || ""} onChange={handleFormChange} className="form-input mt-1" placeholder="e.g., 2-4 players" required />
        </div>
        <div>
          <label htmlFor="gameObjective" className="form-label">Main Objective of the Game *</label>
          <textarea name="gameObjective" id="gameObjective" value={config.gameObjective || ""} onChange={handleFormChange} rows={3} className="form-input mt-1" required placeholder="e.g., Be the first to reach the castle."/>
        </div>
      </div>
    );
  },
  generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef) => {
    // Toate referințele la aiRef și GoogleGenAI au fost eliminate. Logica AI folosește doar generateTextContent (Firebase Callable Function).

    const prompt = `
You are a creative board game designer for children.
Based on the following configuration, generate the core components for a new board game.

Game Theme: "${config.gameTheme}"
Player Count: "${config.playerCount}"
Game Objective: "${config.gameObjective}"

Your task is to generate:
1. "gameTitle": A catchy and theme-appropriate title for the board game.
2. "gameRules": A simple, clear, and complete set of rules for children to understand. Structure it with headings like "Setup", "How to Play", and "Winning the Game". Use markdown for formatting.
3. "boardDesignPrompt": A detailed and imaginative prompt for an AI image generator (like Imagen) to create the game board. Describe the visual elements, paths, start/finish points, and any special spaces, all fitting the theme.

Output a single, valid JSON object with these three keys.
  `;
    const response = await generateTextContent({ prompt });
    return parseJsonFromAiResponse(response.text) as BoardGameBlueprint;
  },
  generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
    const files: FileItem[] = [];
    const safeTitle = (blueprint.gameTitle || projectTitle).replace(/ /g, '_');

    // Create PDF for the game rules
    const rulesDoc = new jsPDF();
    const margin = 20;
    const pageWidth = rulesDoc.internal.pageSize.getWidth();
    rulesDoc.setFontSize(22);
    rulesDoc.setFont('helvetica', 'bold');
    rulesDoc.text(blueprint.gameTitle, pageWidth / 2, margin, { align: 'center' });
    rulesDoc.setFontSize(12);
    rulesDoc.setFont('helvetica', 'normal');
    const rulesLines = rulesDoc.splitTextToSize(blueprint.gameRules, pageWidth - margin * 2);
    rulesDoc.text(rulesLines, margin, margin + 20);
    addPdfBrandingFooter(rulesDoc, brandName, undefined, undefined, userPlan);
    files.push({ filename: `${safeTitle}_Rules.pdf`, data: rulesDoc.output('blob') });

    // Create a placeholder PDF for the game board
    const boardDoc = new jsPDF('l', 'mm', 'a3'); // Landscape A3 for a game board
    const boardPageWidth = boardDoc.internal.pageSize.getWidth();
    boardDoc.setFontSize(18);
    boardDoc.text("Game Board (AI Design Placeholder)", boardPageWidth / 2, margin, { align: 'center' });
    boardDoc.setFontSize(10);
    const promptLines = boardDoc.splitTextToSize(`AI Image Prompt for Board: ${blueprint.boardDesignPrompt}`, boardPageWidth - margin * 2);
    boardDoc.text(promptLines, margin, margin + 20);
    boardDoc.text("Use the prompt above with an AI image generator to create the board, then print and assemble.", margin, margin + 20 + promptLines.length * 5 + 10);
    addPdfBrandingFooter(boardDoc, brandName, undefined, undefined, userPlan);
    files.push({ filename: `${safeTitle}_Board_Placeholder.pdf`, data: boardDoc.output('blob') });

    return files;
  },
};


const MarketingContentEngineModule: WorkshopModule<MarketingContentEngineConfig, MarketingContentEngineBlueprint> = {
    moduleId: 'marketingContentEngine',
    displayName: 'Marketing Content Engine',
    icon: Brain,
    isPremium: true,
    categorySuggestion: 'marketing & seo',
    renderConfigForm: (currentConfig, onConfigChange, isGiftModeActive, personalizationData, aiRef, allProjects) => {
        const config = currentConfig as Partial<MarketingContentEngineConfig>;
        const handleProjectSelection = (e: React.ChangeEvent<HTMLSelectElement>) => {
            onConfigChange({ ...config, selectedProjectId: e.target.value || null });
        };

        if (!allProjects || allProjects.length === 0) {
            return <p className="text-sm text-orange-600 bg-orange-50 p-3 rounded-md">No projects available to generate marketing content for. Please create some projects first.</p>;
        }

        return (
            <div className="space-y-4">
                <div>
                    <label htmlFor="selectedProjectId" className="block text-sm font-medium text-stone-700">Select Project to Generate Marketing For *</label>
                    <select
                        name="selectedProjectId"
                        id="selectedProjectId"
                        value={config.selectedProjectId || ""}
                        onChange={handleProjectSelection}
                        className="form-select mt-1 bg-white"
                        required
                    >
                        <option value="" disabled>-- Select a Project --</option>
                        {allProjects.map(proj => (
                            <option key={proj.id} value={proj.id}>{proj.title} ({AVAILABLE_MODULES[proj.productType]?.displayName || proj.productType})</option>
                        ))}
                    </select>
                </div>
                <p className="text-xs text-stone-500">The AI will use the selected project's theme, content, and components to generate tailored marketing materials.</p>
            </div>
        );
    },
    generateBlueprint: async (config, isGiftModeActive, personalizationData, aiRef, userDefinedComponents, projectTitle, visualStylePrompt, allProjects, availableVisualStyles) => {
        // Toate referințele la aiRef și GoogleGenAI trebuie eliminate sau comentate,
        // și logica de generare AI trebuie să folosească Firebase Callable Functions (ex: generateTextContent)
        // Exemplu de înlocuire (pseudo):
        // const result = await generateTextContent({ prompt, ... });

        if (!aiRef.current) throw new Error("AI client not initialized.");
        if (!config.selectedProjectId) throw new Error("No project selected for marketing content generation.");
        if (!allProjects) throw new Error("Project list not available.");
        if (!availableVisualStyles) throw new Error("Visual styles list not available.");

        const selectedProject = allProjects.find(p => p.id === config.selectedProjectId);
        if (!selectedProject) throw new Error("Selected project not found.");

        const projectSummaryJson = JSON.stringify({
            title: selectedProject.title,
            productType: AVAILABLE_MODULES[selectedProject.productType]?.displayName || selectedProject.productType,
            config: selectedProject.configData,
            blueprint_summary: JSON.stringify(selectedProject.generatedData).substring(0, 300) + '...',
            visual_style: availableVisualStyles.find(vs => vs.id === selectedProject.visualStyleId)?.name || 'Default'
        });

        const prompt = `You are an expert TPT and Etsy seller, specializing in educational digital products. Based on the following project summary, generate a complete marketing kit.

Project Summary:
${projectSummaryJson}

Valid Holidays List: Christmas, Easter, Halloween, Father's Day, Mother's Day, New Year's, Thanksgiving, Valentine's Day.
Valid Occasions List: Birthday, Anniversary, Baby Shower, Back to School, Graduation.

Your output must be a valid JSON object containing:
{
  "tptTitle": "A title optimized for the TPT platform.",
  "tptDescription": "A detailed description for a teacher audience.",
  "etsyTitle": "A title optimized for the Etsy platform.",
  "etsyDescription": "A description for a parent/gift-buyer audience.",
  "tags": "An array of 13 relevant keywords for both platforms.",
  "suggested_holiday": "A string suggesting the single most relevant holiday from the provided list, or null.",
  "suggested_occasion": "A string suggesting the single most relevant occasion from the provided list, or null."
}`;
        
        const response = await generateTextContent({ prompt });
        return parseJsonFromAiResponse(response.text) as MarketingContentEngineBlueprint;
    },
    generateFinalAssets: async (config, blueprint, projectComponents, projectTitle, aiRef, visualStylePrompt, brandName, defaultLanguage, userPlan, checkAiUsageCallback) => {
        const files: FileItem[] = [];

        const marketingContent = `
--- TPT (Teachers Pay Teachers) ---

TPT Title:
${blueprint.tptTitle}

TPT Description:
${blueprint.tptDescription}


--- Etsy ---

Etsy Title:
${blueprint.etsyTitle}

Etsy Description:
${blueprint.etsyDescription}


--- Shared Marketing ---

Tags (for both platforms, copy one per line):
${(blueprint.tags || []).join('\n')}

Suggested Holiday: ${blueprint.suggested_holiday || 'N/A'}
Suggested Occasion: ${blueprint.suggested_occasion || 'N/A'}
        `;
        files.push({ filename: "TPT_and_Etsy_Marketing_Kit.txt", data: new Blob([marketingContent], { type: 'text/plain;charset=utf-8' }) });
        
        return files;
    }
};


export const AVAILABLE_MODULES: Record<string, WorkshopModule<any, any>> = {
  [WorkshopKitModule.moduleId]: WorkshopKitModule,
  [StorySparkModule.moduleId]: StorySparkModule,
  [UltimatePartyPlannerModule.moduleId]: UltimatePartyPlannerModule,
  [BoardGameModule.moduleId]: BoardGameModule,
  [MarketingContentEngineModule.moduleId]: MarketingContentEngineModule,
};
