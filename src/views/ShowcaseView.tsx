/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Template } from '../types';
import { useTemplates } from '../hooks/useTemplates';
import { Loader2, Star, Download, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';

const ITEMS_PER_PAGE = 8;

export const ShowcaseView: React.FC = () => {
  const { templates, isLoading, error } = useTemplates();
  const { 
    createProjectFromTemplate, 
    isLoading: isAppLoading,
    setCurrentTemplate,
    setActiveView,
  } = useAppContext();
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('newest');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredAndSortedTemplates = useMemo(() => {
    let filtered = templates;

    // Filtering logic
    if (searchTerm) {
      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      filtered = templates.filter(template =>
        template.title.toLowerCase().includes(lowerCaseSearchTerm) ||
        template.description.toLowerCase().includes(lowerCaseSearchTerm) ||
        template.creatorName.toLowerCase().includes(lowerCaseSearchTerm)
      );
    }

    // Sorting logic
    const sorted = [...filtered]; // Create a new array to avoid mutating the filtered one
    switch (sortBy) {
      case 'rating':
        sorted.sort((a, b) => b.averageRating - a.averageRating);
        break;
      case 'price_asc':
        sorted.sort((a, b) => a.price - b.price);
        break;
      case 'price_desc':
        sorted.sort((a, b) => b.price - a.price);
        break;
      // 'newest' is the default order from the hook, so no extra sorting is needed.
    }

    return sorted;
  }, [templates, searchTerm, sortBy]);

  const totalPages = Math.ceil(filteredAndSortedTemplates.length / ITEMS_PER_PAGE);

  const paginatedTemplates = useMemo(() => {
    const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
    return filteredAndSortedTemplates.slice(startIndex, startIndex + ITEMS_PER_PAGE);
  }, [filteredAndSortedTemplates, currentPage]);

  // Reset to page 1 when filters change
  useEffect(() => { setCurrentPage(1); }, [searchTerm, sortBy]);

  const handleUseTemplate = async (template: Template) => {
    if (isAppLoading) return;
    try {
      // The context function will handle loading state, navigation, and info messages.
      await createProjectFromTemplate(template);
    } catch (e) {
      // The context function should have already set an error message.
      console.error("Failed to create project from template:", e);
    }
  };

  const handleViewTemplateDetails = (template: Template) => {
    setCurrentTemplate(template);
    setActiveView('template-detail');
  };

  return (
    <div className="flex-1 flex flex-col bg-stone-100 overflow-hidden">
      <header className="flex items-center justify-between p-4 border-b border-stone-200 bg-white flex-shrink-0">
        <h2 className="text-2xl font-bold text-stone-800">Showcase</h2>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-stone-400" />
            <input type="text" placeholder="Search templates..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="form-input w-64 pl-10" />
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="sort-by" className="text-sm font-medium text-stone-600">Sort by:</label>
            <select id="sort-by" value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="form-select">
              <option value="newest">Newest</option>
              <option value="rating">Top Rated</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </header>
      <main className="flex-1 p-6 overflow-y-auto">
        {isLoading && <div className="flex justify-center items-center h-64"><Loader2 className="animate-spin text-purple-500" size={48} /></div>}
        {error && <div className="text-center text-red-600">Failed to load templates. Please try again later.</div>}
        {!isLoading && !error && (
          <>
            <div className="mb-4 text-sm text-stone-600">
              Showing {filteredAndSortedTemplates.length} of {templates.length} templates.
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {paginatedTemplates.map(template => (
              <button key={template.id} onClick={() => handleViewTemplateDetails(template)} className="text-left bg-white rounded-lg shadow-md overflow-hidden flex flex-col group transition-shadow hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2">
                <div className="aspect-video bg-stone-200 relative">
                  {template.coverImageUrl ? (
                    <img src={template.coverImageUrl} alt={template.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400">No Image</div>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <h3 className="font-bold text-lg text-stone-800 truncate">{template.title}</h3>
                  <p className="text-sm text-stone-500 mt-1">by {template.creatorName}</p>
                  <p className="text-sm text-stone-600 mt-2 flex-grow line-clamp-3">{template.description}</p>
                  <div className="flex justify-between items-center mt-4 pt-4 border-t border-stone-200">
                    <div className="flex items-center gap-1 text-amber-500">
                      <Star size={16} fill="currentColor" />
                      <span className="font-bold text-sm">{template.averageRating.toFixed(1)}</span>
                    </div>
                    <div className="text-lg font-bold text-purple-700">
                      {template.price > 0 ? `$${template.price.toFixed(2)}` : 'Free'}
                    </div>
                  </div>
                </div>
              </button>
              ))}
            </div>
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-8">
                <button onClick={() => setCurrentPage(p => Math.max(p - 1, 1))} disabled={currentPage === 1} className="p-2 rounded-md hover:bg-stone-200 disabled:opacity-50 disabled:cursor-not-allowed">
                  <ChevronLeft size={20} />
                </button>
                <span className="text-sm font-medium text-stone-700">
                  Page {currentPage} of {totalPages}
                </span>
                <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages} className="p-2 rounded-md hover:bg-stone-200 disabled:opacity-50 disabled:cursor-not-allowed">
                  <ChevronRight size={20} />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
};