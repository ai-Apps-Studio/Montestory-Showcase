"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.exportTrainingDataToGCS = exportTrainingDataToGCS;
var admin = require("firebase-admin");
var storage_1 = require("firebase-admin/storage");
/**
 * Queries the 'ai_training_data' collection in Firestore, transforms the documents
 * into the conversational JSONL format required by Vertex AI, splits them into
 * training and validation sets, and uploads them to Google Cloud Storage.
 */
function exportTrainingDataToGCS() {
    return __awaiter(this, void 0, void 0, function () {
        var db, bucket, snapshot, allExamples, docRefsToUpdate, validationSize, validationData, trainingData, batch, result;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    console.log("Starting the export of training data to GCS...");
                    db = admin.firestore();
                    bucket = (0, storage_1.getStorage)().bucket("ai-play-learn-app.firebasestorage.app");
                    return [4 /*yield*/, db
                            .collection("ai_training_data")
                            .where("is_for_training", "==", true)
                            .where("exported_to_gcs", "==", false)
                            .get()];
                case 1:
                    snapshot = _a.sent();
                    if (snapshot.empty) {
                        console.log("No new documents to export. Process finished.");
                        return [2 /*return*/, { message: "No new documents to export.", documentsProcessed: 0 }];
                    }
                    console.log("Found ".concat(snapshot.docs.length, " documents to process."));
                    allExamples = [];
                    docRefsToUpdate = [];
                    snapshot.docs.forEach(function (doc) {
                        var data = doc.data();
                        // Ensure the document has the required fields
                        var prompt = data.prompt || data.prompt_original;
                        var completion = data.completion || data.generated_content;
                        if (!prompt || !completion) {
                            console.warn("Skipping document ".concat(doc.id, " due to missing fields."));
                            return;
                        }
                        // Construct the conversational format
                        var conversationalExample = {
                            contents: [
                                {
                                    role: "user",
                                    parts: [{ text: prompt }],
                                },
                                {
                                    role: "model",
                                    parts: [{ text: completion }],
                                },
                            ],
                        };
                        allExamples.push(JSON.stringify(conversationalExample));
                        docRefsToUpdate.push(doc.ref);
                    });
                    validationSize = Math.floor(allExamples.length * 0.2);
                    validationData = allExamples.slice(0, validationSize);
                    trainingData = allExamples.slice(validationSize);
                    console.log("Splitting data: ".concat(trainingData.length, " for training, ").concat(validationData.length, " for validation."));
                    // Upload to Google Cloud Storage
                    return [4 /*yield*/, bucket.file("ai-tuning-data/training_data.jsonl").save(trainingData.join("\n"))];
                case 2:
                    // Upload to Google Cloud Storage
                    _a.sent();
                    console.log("Successfully uploaded training_data.jsonl");
                    if (!(validationData.length > 0)) return [3 /*break*/, 4];
                    return [4 /*yield*/, bucket.file("ai-tuning-data/validation_data.jsonl").save(validationData.join("\n"))];
                case 3:
                    _a.sent();
                    console.log("Successfully uploaded validation_data.jsonl");
                    _a.label = 4;
                case 4:
                    batch = db.batch();
                    docRefsToUpdate.forEach(function (ref) {
                        batch.update(ref, { exported_to_gcs: true });
                    });
                    return [4 /*yield*/, batch.commit()];
                case 5:
                    _a.sent();
                    console.log("Successfully marked ".concat(docRefsToUpdate.length, " documents as exported."));
                    result = {
                        message: "Export completed successfully.",
                        documentsProcessed: docRefsToUpdate.length,
                        trainingSetSize: trainingData.length,
                        validationSetSize: validationData.length,
                    };
                    console.log(result);
                    return [2 /*return*/, result];
            }
        });
    });
}
