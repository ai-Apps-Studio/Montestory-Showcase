/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import { Loader2, Folder, FilePlus, Search } from 'lucide-react';
import { Project } from '@/types';
import { useAppState } from '@/contexts/AppContext';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import {
  Card,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/Card';

interface ProjectListProps {
  onProjectSelect: (project: Project) => void;
  onCreateNew: () => void;
}

const PROJECTS_PER_PAGE = 8;

export function ProjectList({ onProjectSelect, onCreateNew }: ProjectListProps) {
  const { projects, isLoadingProjects } = useAppState();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('modifiedDate'); // 'modifiedDate' or 'name'
  const [currentPage, setCurrentPage] = useState(1);

  const sortedAndFilteredProjects = useMemo(() => {
    const filtered = projects.filter(project =>
      project.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    filtered.sort((a, b) => {
      if (sortBy === 'name') {
        return a.name.localeCompare(b.name);
      }
      // Default to sorting by modifiedDate (newest first)
      const dateA = a.modifiedDate?.toMillis() || a.createdDate.toMillis();
      const dateB = b.modifiedDate?.toMillis() || b.createdDate.toMillis();
      return dateB - dateA;
    });

    return filtered;
  }, [projects, searchTerm, sortBy]);

  // Reset to the first page whenever the search term or sort order changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortBy]);

  const paginatedProjects = useMemo(() => {
    const startIndex = (currentPage - 1) * PROJECTS_PER_PAGE;
    const endIndex = startIndex + PROJECTS_PER_PAGE;
    return sortedAndFilteredProjects.slice(startIndex, endIndex);
  }, [sortedAndFilteredProjects, currentPage]);

  const totalPages = Math.ceil(sortedAndFilteredProjects.length / PROJECTS_PER_PAGE);

  if (isLoadingProjects) {
    return (
      <div className="flex justify-center p-4">
        <Loader2 className="animate-spin text-stone-400" />
      </div>
    );
  }

  if (projects.length === 0 && !isLoadingProjects) {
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
        <div className="flex items-center gap-2 self-end sm:self-center">
          <label htmlFor="sort-by" className="text-sm font-medium text-stone-600 dark:text-stone-300">
            Sort by:
          </label>
          <select
            id="sort-by"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="block w-auto rounded-md border-stone-300 bg-white py-2 pl-3 pr-10 text-sm focus:border-purple-500 focus:outline-none focus:ring-purple-500 dark:border-stone-600 dark:bg-stone-800"
          >
            <option value="modifiedDate">Last Modified</option>
            <option value="name">Name (A-Z)</option>
          </select>
        </div>
      </div>

      {paginatedProjects.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {paginatedProjects.map(project => (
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
        <div className="mt-10 flex flex-col items-center justify-center rounded-lg border-2 border-dashed border-stone-300 p-12 text-center dark:border-stone-700">
          <Search size={48} className="text-stone-400" />
          <h3 className="mt-4 text-lg font-semibold">No Projects Found</h3>
          <p className="mt-1 text-sm text-stone-500">Your search for "{searchTerm}" did not match any projects.</p>
        </div>
      )}

      {totalPages > 1 && (
        <div className="mt-8 flex items-center justify-center gap-4">
          <Button
            variant="outline"
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Previous
          </Button>
          <span className="text-sm font-medium">Page {currentPage} of {totalPages}</span>
          <Button
            variant="outline"
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Next
          </Button>
        </div>
      )}
    </>
  );
}
