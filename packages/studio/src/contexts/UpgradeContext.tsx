/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { createContext } from 'react';

export type UpgradeReason = 'ai_limit' | 'project_limit' | 'premium_module' | null;

export const UpgradeReasonContext = createContext<UpgradeReason>(null);