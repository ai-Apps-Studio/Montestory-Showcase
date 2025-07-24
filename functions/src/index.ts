--- a/home/user/sparky-studio-work/functions/src/index.ts
+++ b/home/user/sparky-studio-work/functions/src/index.ts
@@ -1,192 +1,63 @@
 /**
  * @license
  * SPDX-License-Identifier: Apache-2.0
  */
 
-// Using v2 SDK for better type safety and modern features
-import {initializeApp} from "firebase-admin/app";
-import {getFirestore, FieldValue} from "firebase-admin/firestore";
-import {onCall, HttpsError, CallableRequest} from "firebase-functions/v2/https";
-import {logger} from "firebase-functions/v2";
-import {VertexAI} from "@google-cloud/vertexai";
+import * as functions from "firebase-functions";
 import * as admin from "firebase-admin";
 
-// Initialize Firebase Admin SDK and Firestore
-initializeApp();
-const db = getFirestore();
-
-/**
- * A helper function to ensure the user is authenticated and return their auth data.
- * Throws an HttpsError if the user is not authenticated.
- * @param request The request object from the client.
- * @returns The authenticated user's data.
- */
-function getValidatedAuth(request: CallableRequest): NonNullable<typeof request.auth> {
-  if (!request.auth) {
-    logger.warn("Unauthenticated user attempted to call a protected function.");
-    throw new HttpsError("unauthenticated", "The function must be called while authenticated.");
-  }
-  return request.auth;
-}
-
-/**
- * A callable function that revokes all refresh tokens for the calling user.
- * This effectively signs the user out of all devices. The user's current
- * session (ID token) will remain valid until it expires (up to 1 hour).
- */
-export const revokeAllUserSessions = onCall(async (request) => {
-  const auth = getValidatedAuth(request);
-  const uid = auth.uid;
-
-  try {
-    // Revoke all refresh tokens for the user.
-    await admin.auth().revokeRefreshTokens(uid);
-    logger.info(`Successfully revoked all sessions for user: ${uid}`);
-    return {success: true, message: "All sessions have been successfully revoked."};
-  } catch (error) {
-    logger.error(`Failed to revoke sessions for user: ${uid}`, error);
-    throw new HttpsError(
-        "internal",
-        "Unable to revoke sessions. Please try again later.",
-    );
-  }
-});
-
-/**
- * Generates content using Vertex AI, dynamically selecting a fine-tuned model if available.
- */
-export const generateContent = onCall<{prompt: string}>(async (request) => {
-  getValidatedAuth(request);
-  const {prompt} = request.data;
-
-  if (!prompt || typeof prompt !== "string") {
-    throw new HttpsError("invalid-argument", "The function must be called with a 'prompt' string argument.");
-  }
-
-  try {
-    const vertexAI = new VertexAI({project: process.env.GCLOUD_PROJECT, location: "us-central1"});
-    const configRef = db.doc("config/app_settings");
-    const configSnap = await configRef.get();
-    const tunedModelEndpoint = configSnap.data()?.tunedModelEndpoint;
-
-    const modelToUse = tunedModelEndpoint || "gemini-1.5-flash-001";
-    logger.info(`Using model: ${modelToUse}`);
-
-    const generativeModel = vertexAI.getGenerativeModel({model: modelToUse});
-    const resp = await generativeModel.generateContent(prompt);
-    const responseText = resp.response.candidates?.[0]?.content?.parts?.[0]?.text || "";
-
-    if (!responseText) {
-      throw new HttpsError("not-found", "The model did not return any content. The prompt may have been blocked.");
-    }
-    return {text: responseText};
-  } catch (error) {
-    logger.error("Error calling Vertex AI:", error);
-    if (error instanceof HttpsError) throw error;
-    throw new HttpsError("internal", "Failed to generate content from Vertex AI.");
-  }
-});
-
-/**
- * Creates a new project from a blueprint and saves it to Firestore.
- */
-export const createProject = onCall<{blueprintText: string; originalPrompt: string}>(async (request) => {
-  const auth = getValidatedAuth(request);
-  const {blueprintText, originalPrompt} = request.data;
-
-  if (!blueprintText || !originalPrompt) {
-    throw new HttpsError("invalid-argument", "The function must be called with 'blueprintText' and 'originalPrompt'.");
-  }
-
-  try {
-    const blueprint = JSON.parse(blueprintText);
-    const projectsQuery = db.collection("projects").where("ownerId", "==", auth.uid);
-    const userProjectsSnap = await projectsQuery.get();
-    const newOrder = userProjectsSnap.size;
-
-    const newProjectData = {
-      ...blueprint,
-      ownerId: auth.uid,
-      originalPrompt,
-      createdAt: FieldValue.serverTimestamp(),
-      order: newOrder,
-    };
-
-    const projectRef = await db.collection("projects").add(newProjectData);
-    return {...newProjectData, id: projectRef.id};
-  } catch (error) {
-    logger.error("Error creating project in Firestore:", error);
-    if (error instanceof SyntaxError) {
-      throw new HttpsError("invalid-argument", "The blueprint text was not valid JSON.");
-    }
-    throw new HttpsError("internal", "Failed to create project.");
-  }
-});
-
-/**
- * Securely deletes a user's project after verifying ownership.
- */
-export const deleteProject = onCall<{projectId: string}>(async (request) => {
-  const auth = getValidatedAuth(request);
-  const {projectId} = request.data;
-
-  if (!projectId) {
-    throw new HttpsError("invalid-argument", "The function must be called with a 'projectId'.");
-  }
-
-  const projectRef = db.collection("projects").doc(projectId);
-  try {
-    const doc = await projectRef.get();
-    if (!doc.exists) {
-      throw new HttpsError("not-found", "Project not found.");
-    }
-    if (doc.data()?.ownerId !== auth.uid) {
-      throw new HttpsError("permission-denied", "You do not have permission to delete this project.");
-    }
-    await projectRef.delete();
-    return {success: true, message: "Project deleted successfully."};
-  } catch (error) {
-    logger.error("Error deleting project:", error);
-    if (error instanceof HttpsError) throw error;
-    throw new HttpsError("internal", "Failed to delete project.");
-  }
-});
-
-/**
- * Securely updates a project's title after verifying ownership.
- */
-export const updateProjectTitle = onCall<{projectId: string; newTitle: string}>(async (request) => {
-  const auth = getValidatedAuth(request);
-  const {projectId, newTitle} = request.data;
-
-  if (!projectId || !newTitle) {
-    throw new HttpsError("invalid-argument", "The function must be called with a 'projectId' and 'newTitle'.");
-  }
-
-  const projectRef = db.collection("projects").doc(projectId);
-  try {
-    const doc = await projectRef.get();
-    if (!doc.exists) {
-      throw new HttpsError("not-found", "Project not found.");
-    }
-    if (doc.data()?.ownerId !== auth.uid) {
-      throw new HttpsError("permission-denied", "You do not have permission to edit this project.");
-    }
-    await projectRef.update({guideTitle: newTitle});
-    return {success: true, message: "Project title updated successfully."};
-  } catch (error) {
-    logger.error("Error updating project title:", error);
-    if (error instanceof HttpsError) throw error;
-    throw new HttpsError("internal", "Failed to update project title.");
-  }
-});
-
-/**
- * Securely duplicates a user's project after verifying ownership.
- */
-export const duplicateProject = onCall<{projectId: string}>(async (request) => {
-  const auth = getValidatedAuth(request);
-  const {projectId} = request.data;
-
-  if (!projectId) {
-    throw new HttpsError("invalid-argument", "The function must be called with a 'projectId'.");
-  }
-
-  const projectRef = db.collection("projects").doc(projectId);
-  try {
-    const originalDoc = await projectRef.get();
-    if (!originalDoc.exists) {
-      throw new HttpsError("not-found", "Project to duplicate not found.");
-    }
-
-    const originalData = originalDoc.data();
-    if (originalData?.ownerId !== auth.uid) {
-      throw new HttpsError("permission-denied", "You do not have permission to duplicate this project.");
-    }
-
-    const projectsQuery = db.collection("projects").where("ownerId", "==", auth.uid).orderBy("order", "desc").limit(1);
-    const lastProjectSnap = await projectsQuery.get();
-    const lastOrder = lastProjectSnap.docs[0]?.data().order ?? -1;
-
-    const newProjectData = {
-      ...originalData,
-      guideTitle: `${originalData?.guideTitle || "Untitled"} (Copy)`,
-      createdAt: FieldValue.serverTimestamp(),
-      order: lastOrder + 1,
-    };
-
-    const newProjectRef = await db.collection("projects").add(newProjectData);
-    return {...newProjectData, id: newProjectRef.id};
-  } catch (error) {
-    logger.error("Error duplicating project:", error);
-    if (error instanceof HttpsError) throw error;
-    throw new HttpsError("internal", "Failed to duplicate project.");
-  }
-});
+admin.initializeApp();
+const db = admin.firestore();
+
+export const createProject = functions.https.onCall(async (data, context) => {
+  // 1. Authentication Check
+  if (!context.auth) {
+    throw new functions.https.HttpsError(
+      "unauthenticated",
+      "The function must be called while authenticated."
+    );
+  }
+  const userId = context.auth.uid;
+
+  // 2. Data Validation
+  const { blueprintText, originalPrompt, workspaceId } = data;
+  if (
+    !blueprintText ||
+    typeof blueprintText !== "string" ||
+    !workspaceId ||
+    typeof workspaceId !== "string"
+  ) {
+    throw new functions.https.HttpsError(
+      "invalid-argument",
+      "The function must be called with blueprintText and workspaceId."
+    );
+  }
+
+  // 3. Parse Blueprint and Create Project Data
+  let blueprintData: any;
+  try {
+    // The client sends a JSON string, we parse it here.
+    blueprintData = JSON.parse(blueprintText);
+  } catch (e) {
+    throw new functions.https.HttpsError(
+      "invalid-argument",
+      "The blueprintText is not valid JSON."
+    );
+  }
+
+  const newProjectRef = db
+    .collection("workspaces")
+    .doc(workspaceId)
+    .collection("projects")
+    .doc();
+
+  const projectData = {
+    id: newProjectRef.id,
+    title: blueprintData.title || "Untitled Project",
+    creationDate: admin.firestore.FieldValue.serverTimestamp(),
+    updatedDate: admin.firestore.FieldValue.serverTimestamp(),
+    status: "draft",
+    productType: "workshopKit", // Default or could be derived from blueprint
+    configData: blueprintData.config || {},
+    generatedData: blueprintData,
+    originalPrompt: originalPrompt || "",
+    userId: userId,
+    workspaceId: workspaceId,
+  };
+
+  // 4. Save to Firestore
+  await newProjectRef.set(projectData);
+
+  // 5. Return the full project data to the client
+  return projectData;
+});
