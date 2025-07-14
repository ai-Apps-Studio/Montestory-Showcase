import { onRequest } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import * as logger from "firebase-functions/logger";
import * as admin from "firebase-admin";
import { Storage } from "@google-cloud/storage";
import { v1 } from "@google-cloud/firestore";

admin.initializeApp();
const db = admin.firestore();
const storage = new Storage();
const firestoreClient = new v1.FirestoreAdminClient();

// --- CONFIGURATION ---
const SHARED_BUCKET = "vertex-bucket-sparky-firebase";
const TRAINING_DATA_FOLDER = "sparky-training-data";
const BACKUP_FOLDER = "sparky-studio-firestore-backups";
const SEED_DATA_PATH = "initial-seed-data/training_data.jsonl";
// IMPORTANT: Înlocuiți placeholder-ul de mai jos cu UID-ul copiat din Firebase Authentication
const ADMIN_ID = "8xAPV6tNUEbdt8lqX1di0xh8Gwi1";
const ADMIN_NAME = "Ciprian Popa";
// ---------------------

async function exportTrainingData(): Promise<{ success: boolean; message: string; file: string | null; count: number }> {
  logger.info("Starting exportTrainingData logic...");
  const query = db.collection("ai_training_data")
      .where("is_for_training", "==", true)
      .where("exported_to_gcs", "==", false);
  const snapshot = await query.get();

  if (snapshot.empty) {
    const message = "No new training data to export.";
    logger.info(message);
    return { success: true, message, file: null, count: 0 };
  }

  const jsonlData = snapshot.docs.map(doc => {
    const data = doc.data();
    return JSON.stringify({
      input_text: data.prompt || data.prompt_original || "",
      output_text: data.completion || data.generated_content || "",
    });
  }).join("\n");

  const date = new Date().toISOString().split("T")[0];
  const fileName = `${TRAINING_DATA_FOLDER}/training_data_${date}_${snapshot.size}-entries.jsonl`;
  const file = storage.bucket(SHARED_BUCKET).file(fileName);

  await file.save(jsonlData, { contentType: "application/jsonl" });
  logger.info(`Successfully uploaded ${fileName} to ${SHARED_BUCKET}.`);

  const batch = db.batch();
  snapshot.docs.forEach(doc => batch.update(doc.ref, { exported_to_gcs: true }));
  await batch.commit();

  const successMessage = `Successfully exported ${snapshot.size} documents to ${fileName}.`;
  logger.info(successMessage);
  return { success: true, message: successMessage, file: fileName, count: snapshot.size };
}

async function backupDatabase() {
  const projectId = process.env.GCLOUD_PROJECT;
  if (!projectId) throw new Error("GCLOUD_PROJECT environment variable not set.");

  const databaseName = firestoreClient.databasePath(projectId, '(default)');
  const date = new Date().toISOString().split("T")[0];
  const outputUriPrefix = `gs://${SHARED_BUCKET}/${BACKUP_FOLDER}/${date}`;

  logger.info(`Starting daily Firestore export to ${outputUriPrefix}`);
  const [response] = await firestoreClient.exportDocuments({ name: databaseName, outputUriPrefix, collectionIds: [] });
  logger.info(`Backup operation started: ${response.name}`);
  return { success: true, message: `Backup started to ${outputUriPrefix}`, operation: response.name };
}

export const helloSparky = onRequest((req, res) => {
  logger.info("helloSparky triggered!");
  res.json({ message: "Hello from a JSON-loving Sparky!" });
});

export const runExportNow = onRequest({ cors: true }, async (request, response) => {
  logger.info("Manually triggering training data export...");
  try {
    const result = await exportTrainingData();
    response.status(200).json({ success: true, ...result });
  } catch (error) {
    logger.error("Manual export failed:", error);
    response.status(500).json({ success: false, message: "An error occurred." });
  }
});

export const generate_initial_training_data = onRequest({ cors: true }, async (request, response) => {
  logger.info("Manually triggering golden examples seed job...");
  const file = storage.bucket(SHARED_BUCKET).file(SEED_DATA_PATH);

  try {
    const [exists] = await file.exists();
    if (!exists) {
      const message = `Seed file not found: gs://${SHARED_BUCKET}/${SEED_DATA_PATH}`;
      logger.error(message);
      return response.status(404).json({ success: false, message });
    }

    const [content] = await file.download();
    const lines = content.toString().split('\n').filter(line => line.trim());
    if (lines.length === 0) {
      return response.status(200).json({ success: true, message: "Seed file is empty.", count: 0 });
    }

    const batch = db.batch();
    lines.forEach(line => {
      const { output_text } = JSON.parse(line);
      const projectBlueprint = JSON.parse(output_text);
      const projectRef = db.collection('projects').doc();
      batch.set(projectRef, { ...projectBlueprint, ownerId: ADMIN_ID, createdAt: admin.firestore.FieldValue.serverTimestamp() });
      const templateRef = db.collection('templates').doc();
      batch.set(templateRef, { ...projectBlueprint, creatorId: ADMIN_ID, creatorName: ADMIN_NAME, originalProjectId: projectRef.id, status: 'approved', createdAt: admin.firestore.FieldValue.serverTimestamp(), numberOfUses: 0, averageRating: 0, price: 0 });
    });
    await batch.commit();

    const successMessage = `Successfully seeded ${lines.length} golden examples.`;
    logger.info(successMessage);
    response.status(200).json({ success: true, message: successMessage, count: lines.length });
  } catch (error) {
    logger.error("Golden examples seed job failed:", error);
    response.status(500).json({ success: false, message: "An error occurred during the seed process." });
  }
});

export const dailyMaintenance = onSchedule("every 24 hours", async (event) => {
  logger.info("Starting daily maintenance job...");
  try {
    await exportTrainingData();
    await backupDatabase();
    logger.info("Daily maintenance job completed successfully.");
  } catch (error) {
    logger.error("Daily maintenance job failed:", error);
  }
});