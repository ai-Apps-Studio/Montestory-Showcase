/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Loader2, AlertTriangle } from 'lucide-react';

interface StatefulViewProps<T> {
  isLoading: boolean;
  error: string | null;
  data: T[] | null | undefined;
  children: React.ReactNode;
  loadingContent?: React.ReactNode;
  errorContent?: (error: string) => React.ReactNode;
  emptyContent?: React.ReactNode;
}

const DefaultLoading = () => (
  <div className="flex flex-col items-center justify-center h-full text-stone-500 p-8">
    <Loader2 className="animate-spin mb-4" size={48} />
    <p>Loading...</p>
  </div>
);

const DefaultError = ({ error }: { error: string }) => (
  <div className="flex flex-col items-center justify-center h-full text-red-500 p-8">
    <AlertTriangle className="mb-4" size={48} />
    <p>{error}</p>
  </div>
);

const DefaultEmpty = () => (
  <div className="flex flex-col items-center justify-center h-full text-stone-400 p-8">
    <p>No data to display.</p>
  </div>
);

export function StatefulView<T>({
  isLoading,
  error,
  data,
  children,
  loadingContent,
  errorContent,
  emptyContent,
}: StatefulViewProps<T>) {
  if (isLoading) return <>{loadingContent || <DefaultLoading />}</>;
  if (error) return <>{errorContent ? errorContent(error) : <DefaultError error={error} />}</>;
  if (!data || data.length === 0) return <>{emptyContent || <DefaultEmpty />}</>;
  return <>{children}</>;
}