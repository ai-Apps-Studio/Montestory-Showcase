/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import * as functions from "firebase-functions";
import * as admin from "firebase-admin";

admin.initializeApp();
const db = admin.firestore();

export const createProject = functions.https.onCall(async (data, context) => {
	// 1. Authentication Check
	if (!context.auth) {
		throw new functions.https.HttpsError(
			"unauthenticated",
			"The function must be called while authenticated."
		);
	}
	const userId = context.auth.uid;

	// 2. Data Validation
	const { blueprintText, originalPrompt, workspaceId } = data;
	if (
		!blueprintText ||
		typeof blueprintText !== "string" ||
		!workspaceId ||
		typeof workspaceId !== "string"
	) {
		throw new functions.https.HttpsError(
			"invalid-argument",
			"The function must be called with blueprintText and workspaceId."
		);
	}

	// 3. Parse Blueprint and Create Project Data
	let blueprintData: any;
	try {
		// The client sends a JSON string, we parse it here.
		blueprintData = JSON.parse(blueprintText);
	} catch (e) {
		throw new functions.https.HttpsError(
			"invalid-argument",
			"The blueprintText is not valid JSON."
		);
	}

	const newProjectRef = db
		.collection("workspaces")
		.doc(workspaceId)
		.collection("projects")
		.doc();

	const projectData = {
		id: newProjectRef.id,
		title: blueprintData.title || "Untitled Project",
		creationDate: admin.firestore.FieldValue.serverTimestamp(),
		updatedDate: admin.firestore.FieldValue.serverTimestamp(),
		status: "draft",
		productType: "workshopKit", // Default or could be derived from blueprint
		configData: blueprintData.config || {},
		generatedData: blueprintData,
		originalPrompt: originalPrompt || "",
		userId: userId,
		workspaceId: workspaceId,
	};

	// 4. Save to Firestore
	await newProjectRef.set(projectData);

	// 5. Return the full project data to the client
	return projectData;
});