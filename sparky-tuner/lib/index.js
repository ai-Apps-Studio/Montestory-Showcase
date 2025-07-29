"use strict";
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.seedGoldenExamples = exports.revokeAdminRole = exports.grantAdminRole = exports.generateProjectFromPrompt = void 0;
// This file is the entrypoint for the 'sparky-tuner' Firebase Functions codebase.
// It exports all the functions that should be deployed under this group.
// AI-related functions
var ai_1 = require("./ai");
Object.defineProperty(exports, "generateProjectFromPrompt", { enumerable: true, get: function () { return ai_1.generateProjectFromPrompt; } });
// Admin-related functions
var admin_1 = require("./admin");
Object.defineProperty(exports, "grantAdminRole", { enumerable: true, get: function () { return admin_1.grantAdminRole; } });
Object.defineProperty(exports, "revokeAdminRole", { enumerable: true, get: function () { return admin_1.revokeAdminRole; } });
// Database seeding functions
var seed_1 = require("./seed");
Object.defineProperty(exports, "seedGoldenExamples", { enumerable: true, get: function () { return seed_1.seedGoldenExamples; } });
//# sourceMappingURL=index.js.map