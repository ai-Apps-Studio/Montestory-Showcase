"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateAppConfig = exports.getAppConfig = void 0;
const functions = __importStar(require("firebase-functions"));
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
// This approach uses two separate Express apps for clarity,
// one for each function, ensuring CORS is handled correctly for both.
// --- App for getAppConfig ---
const getApp = (0, express_1.default)();
getApp.use((0, cors_1.default)({ origin: true })); // Allows requests from your web app
getApp.get("/", (req, res) => {
    // In a real implementation, you would read this from a secure source
    const config = {
        tunedModelName: "projects/your-project-id/locations/us-central1/models/your-model-id",
    };
    res.status(200).send(config);
});
exports.getAppConfig = functions.https.onRequest(getApp);
// --- App for updateAppConfig ---
const updateApp = (0, express_1.default)();
updateApp.use((0, cors_1.default)({ origin: true })); // Allows requests from your web app
updateApp.post("/", async (req, res) => {
    // IMPORTANT: Add authentication and authorization checks here!
    // Only admins should be able to call this function.
    // Example:
    /*
    const idToken = req.get('Authorization')?.split('Bearer ')[1];
    if (!idToken) {
      res.status(401).send('Unauthorized');
      return;
    }
    const decodedToken = await admin.auth().verifyIdToken(idToken);
    if (!decodedToken.isAdmin) {
      res.status(403).send('Forbidden');
      return;
    }
    */
    console.log("Received settings to update:", req.body);
    // Add logic here to save settings to Firestore or another service.
    res.status(200).send({ message: "Settings updated successfully" });
});
exports.updateAppConfig = functions.https.onRequest(updateApp);
//# sourceMappingURL=config.js.map