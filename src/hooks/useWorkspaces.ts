/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useAppState } from '@/contexts/AppContext';

/**
 * Custom hook to access workspace-related state from the global AppContext.
 * This hook serves as a convenient selector for workspace data, ensuring a single
 * source of truth managed by the AppProvider.
 * @returns An object containing the user's workspaces, the active workspace, and the loading state.
 */
 */
export function useWorkspaces() {
  const { workspaces, activeWorkspace, isLoadingWorkspaces } = useAppState();

  return {
    workspaces,
    activeWorkspace,
    isLoading: isLoadingWorkspaces,
  };
}