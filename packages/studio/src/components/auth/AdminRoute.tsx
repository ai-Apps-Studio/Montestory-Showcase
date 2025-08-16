/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { ViewSpinner } from '../ui/Spinners';

export const AdminRoute: React.FC = () => {
  const { isAdmin, loading } = useAuth();

  if (loading) {
    return <ViewSpinner />;
  }

  return isAdmin ? <Outlet /> : <Navigate to="/studio" replace />;
};