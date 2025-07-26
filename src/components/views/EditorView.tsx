--- a/src/components/views/EditorView.tsx
+++ b/src/components/views/EditorView.tsx
@@ -4,11 +4,17 @@
  */
 
 import React, { useState, useEffect, useCallback } from 'react';
+import { getFunctions, httpsCallable } from 'firebase/functions';
 import { ChatPanel } from '@/components/ui/ChatPanel';
 import { CanvasPanel } from '@/components/ui/CanvasPanel';
 import { WorkshopEditor } from '@/components/ui/WorkshopEditor';
 import { Button } from '@/components/ui/Button';
 import { Project, Message } from '@/types';
+import toast from 'react-hot-toast';
+
+const functions = getFunctions();
+// This callable function should take a prompt and return a complete Project object.
+const generateProjectFromPrompt = httpsCallable<{ prompt: string }, Project>(functions, 'generateProjectFromPrompt');
 
 const initialMessages: Message[] = [
     { id: '1', text: 'Hello! I am Sparky, your AI assistant. How can I help you create something amazing today?', sender: 'ai' }
@@ -18,8 +24,7 @@
 
 /**
  * Renders the main editor view, which includes the chat panel and the workshop canvas.
- * This component manages the responsive layout and all state for the editor.
+ * This component manages the responsive layout and all state for the editor.
  */
 export function EditorView() {
   const [activeTab, setActiveTab] = useState<'chat' | 'canvas'>('chat');
@@ -32,18 +37,14 @@
   const [error, setError] = useState<string | null>(null);
 
   useEffect(() => {
     setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
-    const handleResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
+    const handleResize = () => setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
     window.addEventListener('resize', handleResize);
     return () => window.removeEventListener('resize', handleResize);
   }, []);
 
   /**
-   * Handles the logic for generating a project from a user prompt.
-   * This function orchestrates the entire user-AI interaction flow.
+   * Handles the logic for generating a project from a user prompt by calling a Firebase Function.
+   * This function orchestrates the entire user-AI interaction flow.
    */
   const handleSendMessage = useCallback(async (message: string) => {
     const userMessage: Message = { id: Date.now().toString(), text: message, sender: 'user' };
@@ -53,34 +54,31 @@
     setError(null);
     setProject(null);
 
-    // Simulate API call to the AI backend
-    await new Promise(resolve => setTimeout(resolve, 1500));
     let aiResponse: Message;
 
-    if (message.toLowerCase().includes('error')) {
-      const errorText = "The AI failed to generate a valid project. Please try rephrasing your request.";
+    try {
+      const result = await generateProjectFromPrompt({ prompt: message });
+      const newProject = result.data;
+      if (!newProject || !newProject.id) {
+        throw new Error("The AI returned an invalid project structure.");
+      }
+      setProject(newProject);
+      aiResponse = { id: Date.now().toString(), text: `I've created a draft for your project: "${newProject.title}". You can see it on the canvas.`, sender: 'ai' };
+    } catch (err: any) {
+      console.error("Error calling Firebase Function:", err);
+      const errorText = err.message || "The AI failed to generate a valid project. Please try rephrasing your request.";
       setError(errorText);
       aiResponse = { id: Date.now().toString(), text: errorText, sender: 'ai' };
-    } else {
-      const mockProject: Project = {
-        id: `proj_${Date.now()}`,
-        title: `Generated Project: ${message.substring(0, 30)}...`,
-        content: `This is the generated content for your request: "${message}"`,
-        createdDate: new Date(), updatedDate: new Date(), components: [], status: 'draft',
-      };
-      setProject(mockProject);
-      aiResponse = { id: Date.now().toString(), text: `I've created a draft for your project: "${mockProject.title}". You can see it on the canvas.`, sender: 'ai' };
+      toast.error(errorText);
+    } finally {
+      setIsParsing(false);
     }
     
     setMessages(prev => [...prev, aiResponse]);
-    setIsParsing(false);
   }, []);
 
   // Mobile View with Bottom Tabs
   if (isMobile) {
     return (
       <div className="flex flex-col h-full">
         <div className="flex-grow overflow-y-auto">
-          {activeTab === 'chat' && <ChatPanel messages={messages} onSendMessage={handleSendMessage} isGenerating={isParsing} />}
+          {activeTab === 'chat' && <ChatPanel messages={messages} onSendMessage={handleSendMessage} isGenerating={isParsing} />}
           {activeTab === 'canvas' && <CanvasPanel><WorkshopEditor project={project} isParsing={isParsing} error={error} /></CanvasPanel>}
         </div>
         <div className="flex-shrink-0 grid grid-cols-2 gap-px border-t bg-stone-100 dark:bg-stone-900">
@@ -95,8 +93,8 @@
   // Desktop View with Side-by-Side Panels
   return (
     <div className="grid grid-cols-1 md:grid-cols-[350px_1fr] lg:grid-cols-[400px_1fr] h-full">
-      <ChatPanel messages={messages} onSendMessage={handleSendMessage} isGenerating={isParsing} />
+      <ChatPanel messages={messages} onSendMessage={handleSendMessage} isGenerating={isParsing} />
       <CanvasPanel><WorkshopEditor project={project} isParsing={isParsing} error={error} /></CanvasPanel>
     </div>
   );
 }

