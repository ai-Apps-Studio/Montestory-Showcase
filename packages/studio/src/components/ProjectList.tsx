/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Loader2, Folder, FilePlus, Search, LayoutGrid, List } from 'lucide-react';
import { Project } from 'packages/studio/src/types';
import { useAppState, useAppDispatch } from '@/hooks/useAppContext';
import { useIsIntersecting } from '@/hooks/useIsIntersecting';
import { Input } from 'packages/shared/components/ui/Input';
import { Button } from 'packages/studio/src/components/ui/Button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from 'packages/studio/src/components/ui/Card';

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
  onCreateNew: () => void;
}

export function ProjectList({ onProjectSelect, onCreateNew }: ProjectListProps) {
  const {
    projects,
    isLoadingProjects,
    sortBy,
    hasMore,
    loadMore,
    isLoadingMore,
  } = useAppState();
  const dispatch = useAppDispatch();
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [loaderRef, isIntersecting] = useIsIntersecting({
    root: null,
    rootMargin: '200px', // Start loading 200px before the element is visible
    threshold: 0,
  });

  useEffect(() => {
    if (isIntersecting && hasMore && !isLoadingMore) {
      loadMore();
    }
  }, [isIntersecting, hasMore, isLoadingMore, loadMore]);

  // Client-side search on the currently loaded projects
  const filteredProjects = useMemo(() => {
    return projects.filter(project =>
      project.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [projects, searchTerm]);

  if (isLoadingProjects) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="animate-spin text-stone-400" />
      </div>
    );
  }

  if (projects.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 p-12 text-center dark:border-stone-700">
        <Folder size={48} className="text-stone-400" />
        <h3 className="mt-4 text-lg font-semibold">No Projects Yet</h3>
        <p className="mt-1 text-sm text-stone-500">
          Get started by creating a new project in this workspace.
        </p>
        <Button onClick={onCreateNew} className="mt-6">
          <FilePlus className="mr-2 h-4 w-4" /> Create First Project
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="mt-6 mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="relative flex-grow sm:flex-grow-0">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500 dark:text-stone-400" />
          <Input
            type="text"
            placeholder="Search projects..."
            className="w-full pl-10 sm:w-64"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>
        <div className="flex items-center gap-4 self-end sm:self-center">
          <label htmlFor="sort-by" className="text-sm font-medium text-stone-600 dark:text-stone-300">
            Sort by:
          </label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={e => dispatch({ type: 'SET_SORT_BY', payload: e.target.value })}
            className="block w-auto rounded-md border-stone-300 bg-white py-2 pl-3 pr-10 text-sm focus:border-purple-500 focus:outline-none focus:ring-purple-500 dark:border-stone-600 dark:bg-stone-800"
          >
            <option value="modifiedDate">Last Modified</option>
            <option value="name">Name (A-Z)</option>
          </select>
          <div className="flex items-center rounded-md bg-stone-200 p-0.5 dark:bg-stone-700">
            <Button
              variant={viewMode === 'grid' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              aria-label="Grid view"
              className="h-8 w-8 p-0"
            >
              <LayoutGrid className="h-4 w-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'secondary' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              aria-label="List view"
              className="h-8 w-8 p-0"
            >
              <List className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {filteredProjects.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProjects.map(project => (
              <Card
                key={project.id}
                onClick={() => onProjectSelect(project)}
                className="cursor-pointer transition-all hover:border-purple-400 hover:shadow-lg"
              >
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Folder size={16} className="text-purple-500" />
                    {project.name}
                  </CardTitle>
                  <CardDescription className="line-clamp-2">
                    {project.description || 'No description available.'}
                  </CardDescription>
                </CardHeader>
                <CardFooter>
                  <p className="text-xs text-stone-500 dark:text-stone-400">
                    Last modified: {project.modifiedDate?.toDate().toLocaleDateString() || 'N/A'}
                  </p>
                </CardFooter>
              </Card>
            ))}
          </div>
        ) : (
          <div className="space-y-2">
            {filteredProjects.map(project => (
              <div
                key={project.id}
                onClick={() => onProjectSelect(project)}
                className="flex cursor-pointer items-center justify-between rounded-md border border-stone-200 bg-white p-3 transition-all hover:border-purple-400 hover:shadow-md dark:border-stone-700 dark:bg-stone-800"
              >
                <div className="flex items-center gap-3">
                  <Folder size={16} className="text-purple-500" />
                  <span className="font-medium text-stone-800 dark:text-stone-100">{project.name}</span>
                </div>
                <p className="text-xs text-stone-500 dark:text-stone-400">
                  Last modified: {project.modifiedDate?.toDate().toLocaleDateString() || 'N/A'}
                </p>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="mt-10 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 p-12 text-center dark:border-stone-700">
          <Search size={48} className="text-stone-400" />
          <h3 className="mt-4 text-lg font-semibold">No Projects Found</h3>
          <p className="mt-1 text-sm text-stone-500">Your search for "{searchTerm}" did not match any projects.</p>
        </div>
      )}

      {!isLoadingProjects && (
        <div ref={loaderRef} className="mt-8 flex h-10 items-center justify-center">
          {isLoadingMore && <Loader2 className="h-6 w-6 animate-spin text-stone-400" />}
        </div>
      )}
    </>
  );
}
