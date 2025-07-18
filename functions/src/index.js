"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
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
exports.onProjectArchived = exports.onUserCreate = void 0;
var auth_1 = require("firebase-functions/v2/auth");
var firestore_1 = require("firebase-functions/v2/firestore");
var logger = require("firebase-functions/logger");
var app_1 = require("firebase-admin/app");
var firestore_2 = require("firebase-admin/firestore");
// Initialize Firebase Admin SDK.
(0, app_1.initializeApp)();
/**
 * Handles tasks when a new user is created.
 * This is a placeholder for your existing function.
 */
exports.onUserCreate = (0, auth_1.onUserCreated)(function (event) {
    logger.info("A new user was created:", event.data.uid);
    // Your logic here... For example, creating a user profile document.
    return;
});
/**
 * Handles recursive deletion of subcollections when a project's status
 * is changed to 'archived'.
 */
exports.onProjectArchived = (0, firestore_1.onDocumentUpdated)("workspaces/{workspaceId}/projects/{projectId}", function (event) { return __awaiter(void 0, void 0, void 0, function () {
    var beforeData, afterData, projectRef, subcollectionsToDelete, _i, subcollectionsToDelete_1, subcollection, subcollectionPath;
    return __generator(this, function (_a) {
        switch (_a.label) {
            case 0:
                if (!event.data) {
                    logger.info("No data associated with the event. Exiting.");
                    return [2 /*return*/];
                }
                beforeData = event.data.before.data();
                afterData = event.data.after.data();
                // Exit if the status hasn't changed to 'archived'
                if (beforeData.status === 'archived' || afterData.status !== 'archived') {
                    logger.info("Project ".concat(event.params.projectId, " was not archived. No action taken."));
                    return [2 /*return*/];
                }
                logger.info("Project ".concat(event.params.projectId, " in workspace ").concat(event.params.workspaceId, " was archived. Cleaning up subcollections."));
                projectRef = event.data.after.ref;
                subcollectionsToDelete = ['components'];
                _i = 0, subcollectionsToDelete_1 = subcollectionsToDelete;
                _a.label = 1;
            case 1:
                if (!(_i < subcollectionsToDelete_1.length)) return [3 /*break*/, 4];
                subcollection = subcollectionsToDelete_1[_i];
                subcollectionPath = "".concat(projectRef.path, "/").concat(subcollection);
                logger.info("Starting deletion of subcollection: ".concat(subcollectionPath));
                return [4 /*yield*/, deleteCollection((0, firestore_2.getFirestore)(), subcollectionPath, 200)];
            case 2:
                _a.sent();
                _a.label = 3;
            case 3:
                _i++;
                return [3 /*break*/, 1];
            case 4:
                logger.info("Cleanup complete for archived project ".concat(event.params.projectId, "."));
                return [2 /*return*/];
        }
    });
}); });
/**
 * Deletes a collection and all its documents in batches.
 * @param {FirebaseFirestore.Firestore} db The Firestore instance.
 * @param {string} collectionPath The path to the collection to delete.
 * @param {number} batchSize The number of documents to delete in each batch.
 */
function deleteCollection(db, collectionPath, batchSize) {
    return __awaiter(this, void 0, void 0, function () {
        var collectionRef, query, snapshot, _loop_1;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    collectionRef = db.collection(collectionPath);
                    query = collectionRef.orderBy('__name__').limit(batchSize);
                    return [4 /*yield*/, query.get()];
                case 1:
                    snapshot = _a.sent();
                    _loop_1 = function () {
                        var batch;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    batch = db.batch();
                                    snapshot.docs.forEach(function (doc) {
                                        batch.delete(doc.ref);
                                    });
                                    return [4 /*yield*/, batch.commit()];
                                case 1:
                                    _b.sent();
                                    return [4 /*yield*/, query.get()];
                                case 2:
                                    // Get the next batch
                                    snapshot = _b.sent();
                                    return [2 /*return*/];
                            }
                        });
                    };
                    _a.label = 2;
                case 2:
                    if (!(snapshot.size > 0)) return [3 /*break*/, 4];
                    return [5 /*yield**/, _loop_1()];
                case 3:
                    _a.sent();
                    return [3 /*break*/, 2];
                case 4:
                    logger.info("All documents in collection ".concat(collectionPath, " have been deleted."));
                    return [2 /*return*/];
            }
        });
    });
}
