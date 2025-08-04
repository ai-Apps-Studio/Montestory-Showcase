/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Template, UserCreation, Gift, UserCreationWithTemplate, EtsySyncInfo, NewProductWizardData, GenerationLogEntry, MockupImage, DeliverableAsset } from './DbModels'; 
import { GoogleGenAI, GenerateContentResponse } from "@google/genai"; 

const API_BASE_URL = '/api/admin'; // Conceptual base URL

// Simulate a delay
const simulateNetworkDelay = (ms: number = 500) => new Promise(resolve => setTimeout(resolve, ms));

export const defaultEtsySyncInfo: EtsySyncInfo = {
  listingId: null,
  listingUrl: null,
  status: 'local_draft', 
  lastSyncedAt: null,
  lastManualUpdateAt: null,
};

const defaultDeliverableAsset: DeliverableAsset | null = null;

let mockTemplatesDB: Template[] = [
  {
    templateId: 'tpl_welcome_abc123',
    etsyProductId: 'ETSY_P001',
    name: 'Welcome Sign - Abstract Floral',
    description: 'A beautiful welcome sign for events or home decor, featuring abstract floral designs.',
    status: 'active',
    templateData: { type: 'sign', elements: [{ type: 'text', content: 'Welcome', font: 'Arial' }], background: 'floral_pattern.svg' },
    previewImageUrl: 'https://via.placeholder.com/150/A0D2DB/3F3F3F?text=WelcomeSign',
    createdAt: new Date(Date.now() - 86400000 * 2), // 2 days ago
    etsyTitle: 'Elegant Floral Welcome Sign - Printable Wall Art, Event Decor',
    etsyDescription: 'Welcome guests in style with this stunning abstract floral welcome sign! Perfect for weddings, parties, or as beautiful home decor. High-resolution digital download, ready to print.\n\n🍂 What You\'ll Receive:\n- 1 PDF File (High-Resolution)\n- 1 JPG File (300 DPI)\n\n🌟 Perfect For...\n- Weddings\n- Bridal Showers\n- Baby Showers\n- Housewarmings\n- Entryway Decor\n\n💡 Why You\'ll Love It:\n- Instant digital download - print as many as you need!\n- Beautiful and unique abstract floral design.\n- Versatile for various events or home styling.\n\n📥 Instant Digital Download:\nThis is a digital product. No physical item will be shipped. You can download the files immediately after purchase.',
    etsyTags: ['welcome sign', 'printable wall art', 'event decor', 'floral sign', 'digital download', 'wedding welcome', 'party sign', 'home decor', 'abstract floral', 'instant download', 'entryway art', 'housewarming gift', 'elegant printable'],
    etsyMaterials: ['Digital Download', 'Printable PDF', 'High-Resolution JPG'],
    mockupImages: [{ name: 'Living Room Mockup', url: 'https://via.placeholder.com/300/CCCCCC/808080?text=Mockup1_LivingRoom', id:'mockup1' }, { name: 'Styled Frame Mockup', url: 'https://via.placeholder.com/300/DDDDDD/707070?text=Mockup2_Frame', id:'mockup2' }],
    finalZipUrl: 'https://example.com/assets/WelcomeSign_v1.zip', // This will be updated by deliverableAsset
    pipelineStatus: 'completed_generation',
    generationLog: [
        { step: 'Product Assets Generated', status: 'success', message: 'PDF and JPG client files created.', timestamp: new Date(Date.now() - 86400000) },
        { step: 'Marketing Images Generated', status: 'success', message: '2 mockup images created.', timestamp: new Date(Date.now() - 86400000) },
        { step: 'Promotional Video Generated', status: 'success', message: 'Placeholder MP4 video created.', timestamp: new Date(Date.now() - 86400000) },
        { step: 'Deliverable Asset Packaged', status: 'success', message: 'Final ZIP created and stored.', timestamp: new Date(Date.now() - 86400000 / 2) },
    ],
    etsySyncInfo: { ...defaultEtsySyncInfo, status: 'listed', listingId: '123456789', listingUrl: 'https://www.etsy.com/listing/123456789', lastSyncedAt: new Date() },
    deliverableAsset: {
      assetUrl: 'https://example.com/assets/WelcomeSign_v1.zip',
      assetType: 'zip_bundle',
      fileSizeBytes: 1234567, // Approx 1.2MB
      version: 1,
      generatedAt: new Date(Date.now() - 86400000 / 2) // Approx 12 hours ago
    }
  },
  {
    templateId: 'tpl_birthday_invite_xyz789',
    etsyProductId: 'ETSY_P002',
    name: 'Dinosaur Birthday Invitation',
    description: 'Fun and colorful dinosaur-themed birthday invitation template.',
    status: 'draft',
    templateData: { theme: 'dinosaur', fields: ['name', 'age', 'date', 'time', 'location', 'rsvp'] },
    previewImageUrl: 'https://via.placeholder.com/150/C1E1C1/4A4A4A?text=DinoInvite',
    createdAt: new Date(Date.now() - 86400000 * 5), // 5 days ago
    etsyTitle: 'Editable Dinosaur Birthday Invitation - Printable T-Rex Party Invite',
    etsyDescription: 'Roar! Get ready for a dino-mite birthday party with this editable dinosaur invitation. Customize with your party details and print at home or your favorite print shop. Includes a matching thank you card design.\n\n**What\'s Included:**\n- Editable Invitation Template (5x7 inches)\n- Matching Thank You Card Template\n\n**Features:**\n- Easy to edit text\n- Fun dinosaur theme\n- High-resolution for printing\n\n**How It Works:**\n1. Purchase the listing.\n2. Download the PDF with a link to the Canva template.\n3. Edit your details in Canva (free account needed).\n4. Download & Print!\n\nPlease note: This is a digital product. No physical item will be sent.',
    etsyTags: ['dinosaur invitation', 'birthday invite', 'printable invitation', 'editable template', 't-rex party', 'kids party', 'dino birthday', 'instant download', 'canva template', 'boys birthday', 'girls birthday', 'jurassic party', 'party supplies'],
    etsyMaterials: ['Digital Template', 'Canva Link', 'Printable PDF instructions'],
    mockupImages: [ { name: 'Invite Mockup', url: 'https://via.placeholder.com/300/EEEEEE/606060?text=InviteMockup', id:'mockup3' } ],
    pipelineStatus: 'proposal',
    generationLog: [],
    etsySyncInfo: defaultEtsySyncInfo,
    deliverableAsset: null,
  }
];

let mockCreationsDB: UserCreationWithTemplate[] = [
    {
        creationId: 'uc_abc123',
        templateId: 'tpl_welcome_abc123',
        etsyOrderId: 'ORDER_001',
        customerEmail: 'customer1@example.com',
        accessKey: 'key_customer_one',
        personalizedData: { content: "Welcome to Our Home" },
        isGift: false,
        createdAt: new Date(),
        lastModified: new Date(),
        template: mockTemplatesDB[0]
    }
];
let mockGiftsDB: Gift[] = [];


let ai: GoogleGenAI | null = null;
if (process.env.API_KEY) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

const parseJsonResponseHelper = (responseText: string): any => {
    let jsonStr = responseText.trim();
    const fenceRegex = /^```(\w*)?\s*\n?(.*?)\n?\s*```$/s;
    const match = jsonStr.match(fenceRegex);
    if (match && match[2]) jsonStr = match[2].trim();
    try {
      return JSON.parse(jsonStr);
    } catch (e) {
      console.error("Failed to parse JSON from AI:", e, "Original text:", responseText);
      throw new Error("AI returned invalid JSON. " + (e as Error).message);
    }
};


// --- ProductPipelineEngine Functions (Wizard) ---
export const getAIProductIdea = async (): Promise<string> => {
    await simulateNetworkDelay();
    if (!ai) return "Eco-friendly Reusable Grocery Bag with Cat Print";
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-04-17',
            contents: "Suggest a unique, marketable printable product idea for Etsy, suitable for children or families. Example: 'Printable Space-Themed Chore Chart for Kids'. Be concise, one sentence."
        });
        return response.text.trim();
    } catch (error) {
        console.error("AI Product Idea Generation Failed:", error);
        return "Printable Woodland Animal Nursery Art Set";
    }
};

export const generateAIMarketingContent = async (baseIdea: string): Promise<{ etsyTitle: string; etsyDescription: string; etsyTags: string[] }> => {
    await simulateNetworkDelay();
    if (!ai) return {
        etsyTitle: `Amazing ${baseIdea}`,
        etsyDescription: `This is a wonderful ${baseIdea}. Perfect for all occasions. Buy it now!`,
        etsyTags: baseIdea.toLowerCase().split(" ").concat(["printable", "digital", "download", "gift"]),
    };
    try {
        const prompt = `Based on the product idea "${baseIdea}", generate an Etsy listing.
        Output JSON with keys: "etsyTitle" (max 140 chars), "etsyDescription" (200-300 words, include features, benefits, what's included, how to use, emoji-rich, markdown formatted), "etsyTags" (array of 13 relevant tags). Language: English.`;
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-04-17',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const parsed = parseJsonResponseHelper(response.text);
        return {
            etsyTitle: parsed.etsyTitle || `Generated: ${baseIdea}`,
            etsyDescription: parsed.etsyDescription || `A fantastic ${baseIdea} for your needs.`,
            etsyTags: parsed.etsyTags || baseIdea.toLowerCase().split(" ").concat(["printable"])
        };
    } catch (error) {
        console.error("AI Marketing Content Generation Failed:", error);
        return {
            etsyTitle: `Charming ${baseIdea}`,
            etsyDescription: `Discover the joy of ${baseIdea}. High quality and instantly downloadable.`,
            etsyTags: baseIdea.toLowerCase().split(" "),
        };
    }
};

// --- Generation Orchestrator (Simulated) ---
export const triggerGenerationPipeline = async (templateId: string): Promise<void> => {
    console.log(`[API SERVICE] Triggering generation pipeline for templateId: ${templateId}`);
    const templateIndex = mockTemplatesDB.findIndex(t => t.templateId === templateId);
    if (templateIndex === -1) {
        console.error(`[API SERVICE] Template ${templateId} not found for pipeline.`);
        return;
    }

    const currentTemplate = mockTemplatesDB[templateIndex];
    currentTemplate.pipelineStatus = 'generating';
    currentTemplate.generationLog = currentTemplate.generationLog ? [...currentTemplate.generationLog] : [];
    
    const addLog = (step: string, status: GenerationLogEntry['status'], message: string) => {
        currentTemplate.generationLog!.push({ step, status, message, timestamp: new Date() });
    };

    try {
        addLog('Pipeline Started', 'in_progress', 'Generation process initiated.');

        // Simulate generating Etsy Tags
        await simulateNetworkDelay(1000);
        if (!currentTemplate.etsyTags || currentTemplate.etsyTags.length === 0) {
            currentTemplate.etsyTags = await suggestEtsyTags(currentTemplate.etsyTitle || currentTemplate.name, currentTemplate.etsyDescription || '');
        }
        addLog('Etsy Tags Generated/Ensured', 'success', `Tags: ${currentTemplate.etsyTags.join(', ')}`);
        
        // Simulate generating Mockup Images
        await simulateNetworkDelay(1500);
        if (!currentTemplate.mockupImages || currentTemplate.mockupImages.length === 0) {
            currentTemplate.mockupImages = [
                { name: 'Mockup Scene 1', url: `https://via.placeholder.com/400x300/E8E8E8/A0A0A0?text=${encodeURIComponent(currentTemplate.name)}_Mockup1`, id: `mockup_${Date.now()}_1`},
                { name: 'Mockup Scene 2', url: `https://via.placeholder.com/400x300/F0F0F0/B0B0B0?text=${encodeURIComponent(currentTemplate.name)}_Mockup2`, id: `mockup_${Date.now()}_2`},
            ];
        }
        addLog('Mockup Images Generated', 'success', `${currentTemplate.mockupImages.length} mockups conceptualized.`);

        // Simulate suggesting Etsy Price
        await simulateNetworkDelay(1000);
        if (!currentTemplate.suggestedPrice) {
             const keywordsForPrice = currentTemplate.etsyTags ? currentTemplate.etsyTags.slice(0,3) : [currentTemplate.name];
             currentTemplate.suggestedPrice = await suggestEtsyPrice(keywordsForPrice);
        }
        addLog('Etsy Price Suggested', 'success', `Price: ${currentTemplate.suggestedPrice.amount} ${currentTemplate.suggestedPrice.currency}`);

        // Simulate packaging final ZIP (conceptual - the actual ZIP is client-side for AdminPanel export)
        await simulateNetworkDelay(1000);
        addLog('Final ZIP Packaged (Conceptual)', 'success', 'Product files, mockups, listing details conceptualized for ZIP.');
        
        // Pilonul 2: Actualizare DeliverableAsset
        const currentVersion = currentTemplate.deliverableAsset?.version || 0;
        const newAsset: DeliverableAsset = {
            assetUrl: `https://mock-cloud-storage.com/assets/${currentTemplate.templateId}_v${currentVersion + 1}.zip`,
            assetType: 'zip_bundle',
            fileSizeBytes: Math.floor(Math.random() * 4000000) + 1000000, // 1MB - 5MB
            version: currentVersion + 1,
            generatedAt: new Date()
        };
        currentTemplate.deliverableAsset = newAsset;
        currentTemplate.finalZipUrl = newAsset.assetUrl; // Keep finalZipUrl in sync if used elsewhere
        addLog('Deliverable Asset Stored', 'success', `Asset URL: ${newAsset.assetUrl}, Version: ${newAsset.version}`);


        currentTemplate.pipelineStatus = 'completed_generation';
        currentTemplate.etsySyncInfo.status = 'unlisted'; // Ready to be listed
        addLog('Pipeline Completed', 'success', 'Product generation finished successfully.');

    } catch (error: any) {
        console.error(`[API SERVICE] Error in pipeline for ${templateId}:`, error);
        addLog('Pipeline Error', 'error', error.message || 'An unknown error occurred in the pipeline.');
        currentTemplate.pipelineStatus = 'failed';
    }
    console.log(`[API SERVICE] Pipeline finished for templateId: ${templateId}. Status: ${currentTemplate.pipelineStatus}`);
};


export const createAndOrchestrateProduct = async (productData: NewProductWizardData): Promise<{ success: boolean; newTemplateId: string; newTemplateName: string }> => {
    await simulateNetworkDelay(1000);
    const newTemplateId = `tpl_wiz_${Date.now()}`;
    const newTemplate: Template = {
        templateId: newTemplateId,
        etsyProductId: `ETSY_WIZ_${Date.now()}`,
        name: productData.etsyTitle,
        description: productData.etsyDescription,
        baseIdea: productData.baseIdea,
        status: 'draft', // Templates start as draft
        templateData: { 
            wizard_input_base_idea: productData.baseIdea,
            generator_module_to_use: "auto_select_based_on_idea", 
        },
        previewImageUrl: `https://via.placeholder.com/150/RANDOM/FFF?text=${encodeURIComponent(productData.etsyTitle.substring(0,10))}`,
        createdAt: new Date(),
        etsyTitle: productData.etsyTitle,
        etsyDescription: productData.etsyDescription,
        etsyTags: productData.etsyTags,
        etsyMaterials: ["Digital Download"], 
        mockupImages: [],
        pipelineStatus: 'generating', 
        generationLog: [{ step: 'Product Proposal Created from Wizard', status: 'success', message: `Base idea: ${productData.baseIdea}`, timestamp: new Date() }],
        etsySyncInfo: { ...defaultEtsySyncInfo, status: 'local_draft'}, // Initial Etsy status
        deliverableAsset: null, // Initialize deliverable asset
    };
    mockTemplatesDB.unshift(newTemplate); // Add to the beginning of the array
    console.log(`[API SERVICE] Product ${newTemplate.name} (ID: ${newTemplate.templateId}) created from wizard. Triggering pipeline...`);
    
    triggerGenerationPipeline(newTemplate.templateId).catch(error => {
        console.error(`[API SERVICE] Background pipeline trigger failed for ${newTemplate.templateId}:`, error);
        // Update status to 'failed' if immediate trigger fails, though pipeline itself handles internal errors.
        const index = mockTemplatesDB.findIndex(t => t.templateId === newTemplate.templateId);
        if (index !== -1) {
            mockTemplatesDB[index].pipelineStatus = 'failed';
            mockTemplatesDB[index].generationLog?.push({step: 'Pipeline Trigger Failed', status:'error', message: 'Could not start background generation.', timestamp: new Date()});
        }
    });
    
    return { success: true, newTemplateId: newTemplate.templateId, newTemplateName: newTemplate.name };
};

// --- AdminPanel Functions ---
export const getTemplates = async (): Promise<Template[]> => {
    await simulateNetworkDelay();
    return [...mockTemplatesDB].sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime()); // Sort by newest first
};

export const createTemplate = async (templateData: Omit<Template, 'templateId' | 'createdAt' | 'etsySyncInfo' | 'deliverableAsset'>): Promise<Template> => {
    await simulateNetworkDelay();
    const newTemplate: Template = {
        ...templateData,
        templateId: `tpl_manual_${Date.now()}`,
        createdAt: new Date(),
        etsySyncInfo: defaultEtsySyncInfo, 
        deliverableAsset: defaultDeliverableAsset,
        generationLog: templateData.generationLog || [{ step: 'Template Manually Created', status: 'success', message: 'Initial entry.', timestamp: new Date()}],
        pipelineStatus: templateData.pipelineStatus || 'draft', 
    };
    mockTemplatesDB.unshift(newTemplate);
    return newTemplate;
};

export const updateTemplate = async (templateId: string, updates: Partial<Template>): Promise<Template> => {
    await simulateNetworkDelay();
    const index = mockTemplatesDB.findIndex(t => t.templateId === templateId);
    if (index === -1) throw new Error("Template not found");
    
    // Preserve existing etsySyncInfo if not explicitly provided in updates
    const existingSyncInfo = mockTemplatesDB[index].etsySyncInfo;
    const updatedSyncInfo = updates.etsySyncInfo ? { ...existingSyncInfo, ...updates.etsySyncInfo } : existingSyncInfo;

    mockTemplatesDB[index] = { 
        ...mockTemplatesDB[index], 
        ...updates, 
        etsySyncInfo: updatedSyncInfo 
    };
    return mockTemplatesDB[index];
};

export const archiveTemplate = async (templateId: string): Promise<void> => {
    await simulateNetworkDelay();
    const index = mockTemplatesDB.findIndex(t => t.templateId === templateId);
    if (index === -1) throw new Error("Template not found");
    mockTemplatesDB[index].status = 'archived';
    mockTemplatesDB[index].etsySyncInfo.status = 'archived'; 
};

export const suggestEtsyTags = async (title: string, description: string): Promise<string[]> => {
    await simulateNetworkDelay();
    if (!ai) return title.toLowerCase().split(" ").slice(0, 5).concat(["printable", "digital", "download", "custom", "gift", "art", "decor", "party"]);

    try {
        const prompt = `Based on the product title "${title}" and description "${description}", suggest 13 relevant Etsy tags as a JSON array of strings. Focus on long-tail keywords. Language: English.`;
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-04-17',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const parsedTags = parseJsonResponseHelper(response.text) as string[];
        return parsedTags.slice(0, 13); 
    } catch (error) {
        console.error("AI Tag Suggestion Failed:", error);
        return title.toLowerCase().split(" ").slice(0, 8).concat(["printable", "digital", "download", "custom", "gift"]);
    }
};

export const refineEtsyContentAI = async (
    contentDetails: Partial<Template>
): Promise<{ etsyTitle: string; etsyDescription: string; etsyTags: string[] }> => {
    await simulateNetworkDelay();
    if (!ai) return {
        etsyTitle: contentDetails.etsyTitle || contentDetails.name || "New Product",
        etsyDescription: contentDetails.etsyDescription || contentDetails.description || "A wonderful new product.",
        etsyTags: contentDetails.etsyTags || ["new", "product", "printable"],
    };

    const inputContext = `
    Current Product Name/Base Idea: ${contentDetails.name || contentDetails.baseIdea || 'N/A'}
    Current Etsy Title (if any): ${contentDetails.etsyTitle || 'N/A'}
    Current Etsy Description (if any, for refinement): ${contentDetails.etsyDescription || 'N/A'}
    Current Etsy Tags (if any): ${(contentDetails.etsyTags || []).join(', ')}
    `;

    try {
        const prompt = `You are an Etsy SEO and copywriting expert. Based on the following product information:
        ${inputContext}
        Refine or generate an optimized Etsy listing. If existing content is provided, improve it. If not, generate new content.
        Output JSON with keys: "etsyTitle" (max 140 chars, compelling and keyword-rich), "etsyDescription" (250-400 words, emoji-rich, markdown formatted, structured with headings for features, benefits, what's included, how to use, call to action), "etsyTags" (array of 13 highly relevant and specific tags). Language: English.`;
        
        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-04-17',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const parsed = parseJsonResponseHelper(response.text);
        return {
            etsyTitle: parsed.etsyTitle || contentDetails.etsyTitle || contentDetails.name || "Generated Product Title",
            etsyDescription: parsed.etsyDescription || contentDetails.etsyDescription || "Generated product description.",
            etsyTags: parsed.etsyTags || contentDetails.etsyTags || ["generated", "tags"],
        };
    } catch (error) {
        console.error("AI Etsy Content Refinement Failed:", error);
        return {
            etsyTitle: contentDetails.etsyTitle || contentDetails.name || "Refined Product Title",
            etsyDescription: contentDetails.etsyDescription || "Refined product description.",
            etsyTags: contentDetails.etsyTags || ["refined", "tags"],
        };
    }
};

export const getAIMockupPrompts = async (
    contentDetails: Partial<Template>
): Promise<string[]> => {
    await simulateNetworkDelay();
    if (!ai) return [
        "Flat lay of the product on a clean, bright background.",
        "Lifestyle shot: Child happily interacting with the product in a home setting.",
        "Product in situ: Displayed in a relevant environment (e.g., nursery wall, classroom).",
        "Close-up detail shot highlighting a key feature or material.",
        "Full package shot showing all included components or variations."
    ];

    const productInfo = `
    Product Name/Base Idea: ${contentDetails.name || contentDetails.baseIdea || 'N/A'}
    Etsy Title: ${contentDetails.etsyTitle || 'N/A'}
    Description: ${contentDetails.etsyDescription || contentDetails.description || 'N/A'}
    `;

    try {
        const prompt = `You are a commercial product photographer and stylist. Based on the following product information:
        ${productInfo}
        Generate a JSON array of 5 distinct, detailed image prompts suitable for generating Etsy or social media mockup images. Each prompt should describe a scene, including:
        1.  Type of shot (e.g., flat lay, lifestyle, in-situ, detail, full package).
        2.  Setting/Background (e.g., minimalist desk, cozy nursery, classroom bulletin board).
        3.  Props (if any, e.g., related toys, craft supplies, plants).
        4.  Lighting (e.g., bright natural light, soft studio lighting).
        5.  Composition and Angle (e.g., top-down, eye-level, slightly angled).
        6.  Mood/Vibe (e.g., playful, educational, calming, sophisticated).
        Ensure the prompts are varied and compelling. Language: English. Output only the valid JSON array of strings.`;

        const response: GenerateContentResponse = await ai.models.generateContent({
            model: 'gemini-2.5-flash-preview-04-17',
            contents: prompt,
            config: { responseMimeType: "application/json" }
        });
        const parsedPrompts = parseJsonResponseHelper(response.text) as string[];
        return parsedPrompts.slice(0, 5);
    } catch (error) {
        console.error("AI Mockup Prompt Generation Failed:", error);
        return [
            `Detailed flat lay of "${contentDetails.name || 'product'}" on a textured wooden surface with soft, natural lighting.`,
            `Lifestyle image showing a child joyfully using "${contentDetails.name || 'product'}" in a brightly lit playroom.`,
            `Close-up shot of "${contentDetails.name || 'product'}", highlighting its quality and unique features, against a blurred background.`,
            `"${contentDetails.name || 'product'}" displayed elegantly in a themed setting that matches its use (e.g., on a classroom wall, in a nursery).`,
            `Full product package shot of "${contentDetails.name || 'product'}", neatly arranged with all its components visible.`
        ];
    }
};


// --- AI Pricing Engine (Modulul 2 - Prompt 2.1) ---
export const suggestEtsyPrice = async (keywords: string[]): Promise<{ amount: number; currency: string; analysisDate: Date }> => {
    await simulateNetworkDelay(1500); // Simulate network call for scraping
    console.log(`[API SERVICE MOCK] Simulating Etsy price scraping for keywords: ${keywords.join(', ')}`);
    // Simulate price calculation based on keywords length or a fixed value
    const basePrice = 5 + keywords.join('').length % 5; // Simple mock logic
    const randomFactor = (Math.random() * 4) - 2; // +/- 2 EUR
    let medianPrice = basePrice + randomFactor;
    // Simulate rounding to .99, .95, .50, .00
    const cents = Math.round((medianPrice - Math.floor(medianPrice)) * 100);
    if (cents > 0 && cents < 25) medianPrice = Math.floor(medianPrice);
    else if (cents >= 25 && cents < 60) medianPrice = Math.floor(medianPrice) + 0.50;
    else if (cents >= 60 && cents < 90) medianPrice = Math.floor(medianPrice) + 0.95;
    else if (cents >= 90) medianPrice = Math.floor(medianPrice) + 0.99;
    
    return {
        amount: parseFloat(medianPrice.toFixed(2)),
        currency: 'EUR',
        analysisDate: new Date()
    };
};


// --- Etsy API Service Simulated (Pilonul 3 - Prompt 3.1) ---
export const createEtsyListingMock = async (templateData: Template): Promise<{ success: boolean; newListingId: string }> => {
    await simulateNetworkDelay();
    const newListingId = `sim_etsy_${Date.now()}`;
    console.log(`[ETSY API MOCK] Simulating creation of Etsy listing for product: '${templateData.name}'. New ID: ${newListingId}`);
    return { success: true, newListingId };
};

export const updateEtsyListingMock = async (listingId: string, templateData: Template): Promise<{ success: boolean }> => {
    await simulateNetworkDelay();
    console.log(`[ETSY API MOCK] Simulating update of Etsy listing ID: ${listingId} for product: '${templateData.name}'.`);
    return { success: true };
};

export const uploadEtsyImageMock = async (listingId: string, imageUrl: string, imageType: 'preview' | 'mockup' = 'mockup'): Promise<{ success: boolean; imageId: string }> => {
    await simulateNetworkDelay(300); // Shorter delay for image upload simulation
    const imageId = `sim_img_${Date.now()}`;
    console.log(`[ETSY API MOCK] Simulating upload of ${imageType} image ${imageUrl.substring(0,30)}... for listing ID: ${listingId}. New Image ID: ${imageId}`);
    return { success: true, imageId };
};

// --- Etsy Sync Orchestrator (Pilonul 3 - Prompt 3.2, logic within this function) ---
export const syncWithEtsyApi = async (templateId: string): Promise<{ success: boolean; message: string; updatedTemplate?: Template }> => {
    await simulateNetworkDelay(1000);
    const templateIndex = mockTemplatesDB.findIndex(t => t.templateId === templateId);
    if (templateIndex === -1) {
        return { success: false, message: `Template ${templateId} not found.` };
    }
    const template = mockTemplatesDB[templateIndex];
    
    console.log(`[ETSY SYNC SERVICE MOCK] Initiating sync for template: ${template.name}, current status: ${template.etsySyncInfo.status}`);

    try {
        if (template.etsySyncInfo.status === 'local_draft' || template.etsySyncInfo.status === 'unlisted') {
            // Attempt to create new listing
            const createResult = await createEtsyListingMock(template);
            if (createResult.success) {
                template.etsySyncInfo.listingId = createResult.newListingId;
                template.etsySyncInfo.listingUrl = `https://www.etsy.com/listing/${createResult.newListingId}/mock-product-name`; // Mock URL
                template.etsySyncInfo.status = 'listed';
                template.etsySyncInfo.lastSyncedAt = new Date();
                
                // Simulate uploading images
                if (template.previewImageUrl) await uploadEtsyImageMock(createResult.newListingId, template.previewImageUrl, 'preview');
                if (template.mockupImages) {
                    for (const mockup of template.mockupImages) {
                        if (mockup.url) await uploadEtsyImageMock(createResult.newListingId, mockup.url);
                    }
                }
                mockTemplatesDB[templateIndex] = template;
                return { success: true, message: `Successfully created and listed product on Etsy (mock). New Listing ID: ${createResult.newListingId}`, updatedTemplate: template };
            } else {
                throw new Error("Mock Etsy listing creation failed.");
            }
        } else if (template.etsySyncInfo.status === 'needs_update' && template.etsySyncInfo.listingId) {
            // Attempt to update existing listing
            const updateResult = await updateEtsyListingMock(template.etsySyncInfo.listingId, template);
             if (updateResult.success) {
                template.etsySyncInfo.status = 'listed';
                template.etsySyncInfo.lastSyncedAt = new Date();
                // Simulate re-uploading images if they changed, or all images. For simplicity, let's re-upload one.
                if (template.mockupImages && template.mockupImages.length > 0 && template.mockupImages[0].url) {
                    await uploadEtsyImageMock(template.etsySyncInfo.listingId, template.mockupImages[0].url);
                }
                mockTemplatesDB[templateIndex] = template;
                return { success: true, message: `Successfully updated product on Etsy (mock) for Listing ID: ${template.etsySyncInfo.listingId}`, updatedTemplate: template };
            } else {
                throw new Error("Mock Etsy listing update failed.");
            }
        } else if (template.etsySyncInfo.status === 'listed') {
             return { success: true, message: "Product is already listed and synced (mock). No changes detected." , updatedTemplate: template};
        } else {
            return { success: false, message: `Cannot sync product with status: ${template.etsySyncInfo.status}. Listing ID: ${template.etsySyncInfo.listingId || 'N/A'}` };
        }
    } catch (error: any) {
        console.error(`[ETSY SYNC SERVICE MOCK] Error during sync for ${template.name}:`, error);
        template.etsySyncInfo.status = 'sync_error';
        mockTemplatesDB[templateIndex] = template;
        return { success: false, message: `Error syncing with Etsy (mock): ${error.message}`, updatedTemplate: template };
    }
};

// --- ClientEditPage Functions ---
export const getCreationByAccessKey = async (accessKey: string): Promise<UserCreationWithTemplate | null> => {
    await simulateNetworkDelay();
    const creation = mockCreationsDB.find(c => c.accessKey === accessKey);
    if (creation) {
        const template = mockTemplatesDB.find(t => t.templateId === creation.templateId);
        if (template) {
            return { ...creation, template: { ...template } }; 
        }
    }
    return null;
};

export const saveUserCreation = async (accessKey: string, personalizedData: Record<string, any>): Promise<UserCreation> => {
    await simulateNetworkDelay();
    const index = mockCreationsDB.findIndex(c => c.accessKey === accessKey);
    if (index === -1) throw new Error("Creation not found for saving.");
    mockCreationsDB[index].personalizedData = personalizedData;
    mockCreationsDB[index].lastModified = new Date();
    return { ...mockCreationsDB[index] }; 
};

export const createGiftEntry = async (creationId: string, giftData: { recipientEmail: string; senderMessage: string; deliveryDate: Date }): Promise<Gift> => {
    await simulateNetworkDelay();
    const creation = mockCreationsDB.find(c => c.creationId === creationId);
    if (!creation) throw new Error("Associated creation not found for gift.");

    const newGift: Gift = {
        giftId: `gift_${Date.now()}`,
        creationId,
        ...giftData,
        status: 'pending', 
    };
    mockGiftsDB.push(newGift);
    const creationIndex = mockCreationsDB.findIndex(c => c.creationId === creationId);
    if (creationIndex !== -1) {
        mockCreationsDB[creationIndex].isGift = true;
    }
    return newGift;
};