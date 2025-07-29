--- a/home/user/sparky-studio-work/functions/src/index.ts
+++ b/home/user/sparky-studio-work/functions/src/index.ts
@@ -1,15 +1,61 @@
 /**
  * @license
  * SPDX-License-Identifier: Apache-2.0
  */
 
 import { onCall, HttpsError } from "firebase-functions/v2/https";
-import { logger } from 'firebase-functions/v2';
+import * as admin from 'firebase-admin';
+import { VertexAI } from '@google-cloud/vertexai';
 
-/**
- * A placeholder or old function that is now handled by the 'sparky-tuner' codebase.
- * This is being removed to prevent deployment conflicts.
- */
-export const generateProjectFromPrompt = onCall<{ prompt: string }>(async (request) => {
-  logger.error('This function is deprecated and should not be called.');
-  throw new HttpsError('unimplemented', 'This function has been moved.');
-});
+if (admin.apps.length === 0) {
+  admin.initializeApp();
+}
+const db = admin.firestore();
+
+/**
+ * A callable function that generates content using Vertex AI.
+ * It dynamically uses a fine-tuned model if one is specified in the app settings,
+ * otherwise it falls back to the base Gemini model.
+ */
+export const generateContent = onCall(async (request) => {
+  if (!request.auth) {
+    throw new HttpsError('unauthenticated', 'The function must be called while authenticated.');
+  }
+  const prompt = request.data.prompt;
+  if (!prompt || typeof prompt !== 'string') {
+    throw new HttpsError('invalid-argument', 'The function must be called with a "prompt" string argument.');
+  }
+
+  try {
+    const settingsRef = db.doc('config/app_settings');
+    const settingsSnap = await settingsRef.get();
+    const settings = settingsSnap.data();
+
+    const vertex_ai = new VertexAI({ project: process.env.GCLOUD_PROJECT, location: 'us-central1' });
+
+    const baseModel = 'gemini-1.5-flash-001';
+    const tunedModelEndpoint = settings?.tunedModelEndpoint;
+    const modelToUse = tunedModelEndpoint || baseModel;
+
+    console.log(`Using model: ${modelToUse}`);
+
+    const generativeModel = vertex_ai.getGenerativeModel({ model: modelToUse });
+    const result = await generativeModel.generateContent(prompt);
+    const response = result.response;
+    const text = response.candidates?.[0]?.content?.parts?.[0]?.text;
+
+    if (!text) {
+      // This can happen if the model returns no candidates or a blocked response.
+      throw new HttpsError('not-found', 'The model did not return any content. The prompt may have been blocked.');
+    }
+
+    return { text };
+  } catch (error) {
+    console.error('Error generating content with Vertex AI:', error);
+    if (error instanceof HttpsError) {
+      throw error;
+    }
+    throw new HttpsError('internal', 'Failed to generate content.');
+  }
+});

