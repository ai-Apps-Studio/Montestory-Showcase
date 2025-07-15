/**
+ * @license
+ * SPDX-License-Identifier: Apache-2.0
+ */
+
+import {onCall, HttpsError} from "firebase-functions/v2/https";
+import * as admin from "firebase-admin";
+import * as logger from "firebase-functions/logger";
+
+// Ensure Firebase Admin is initialized (it's often done in index.ts)
+if (admin.apps.length === 0) {
+  admin.initializeApp();
+}
+
+const db = admin.firestore();
+const storage = admin.storage();
+
+/**
+ * A callable function to export training data, restricted to admin users.
+ */
+export const exportTrainingData = onCall(async (request) => {
+  // Correct v2 syntax for checking authentication and admin privileges
+  if (request.auth?.token?.admin !== true) {
+    throw new HttpsError(
+      "permission-denied",
+      "Must be an administrative user to trigger data export.",
+    );
+  }
+
+  logger.info("Admin-triggered training data export has started.");
+
+  const snapshot = await db.collection("training_data_golden_examples").get();
+  if (snapshot.empty) {
+    logger.warn("No training data found to export.");
+    return {status: "no-data", message: "No documents found to export."};
+  }
+
+  const jsonlData = snapshot.docs
+    .map((doc) => JSON.stringify(doc.data()))
+    .join("\n");
+
+  const bucketName = process.env.GCLOUD_PROJECT + "_exports"; // Example bucket name
+  const bucket = storage.bucket(bucketName);
+  const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
+  const fileName = `training-exports/export-${timestamp}.jsonl`;
+  const file = bucket.file(fileName);
+
+  await file.save(jsonlData, {contentType: "application/jsonl"});
+
+  const successMsg = `Successfully exported ${snapshot.size} records to gs://${bucketName}/${fileName}.`;
+  logger.info(successMsg);
+  return {status: "success", message: successMsg};
+});

