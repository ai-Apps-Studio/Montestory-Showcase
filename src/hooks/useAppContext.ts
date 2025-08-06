/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useContext, Dispatch } from 'react';
import {
  AppStateContext,
  AppDispatchContext,
  AppState,
  AppAction,
} from '@/contexts/AppContext';

export const useAppState = (): AppState => {
  const context = useContext(AppStateContext);
  if (context === undefined) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};

export const useAppDispatch = (): Dispatch<AppAction> => {
  const context = useContext(AppDispatchContext);
  if (context === undefined) {
    throw new Error('useAppDispatch must be used within an AppProvider');
  }
  return context;
};