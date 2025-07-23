/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { getFunctions, httpsCallable } from 'firebase/functions';
import toast from 'react-hot-toast';
import { Loader2, Database } from 'lucide-react';

const functions = getFunctions();
// Numele funcției este un placeholder. Asigurați-vă că se potrivește cu funcția reală.
const seedDatabaseCallable = httpsCallable(functions, 'seedDatabase');

export function SeederControlPanel() {
  const [isLoading, setIsLoading] = useState(false);

  const handleSeed = async () => {
    if (!window.confirm('Are you sure you want to seed the database? This may overwrite existing data.')) return;
    
    setIsLoading(true);
    const toastId = toast.loading('Seeding database...');
    try {
      await seedDatabaseCallable();
      toast.success('Database seeded successfully!', { id: toastId });
    } catch (error) {
      console.error("Error seeding database:", error);
      toast.error('Failed to seed database.', { id: toastId });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white dark:bg-gray-800 rounded-lg shadow">
      <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-200">Database Seeder</h3>
      <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Use this panel to populate the database with initial data for testing.</p>
      <div className="mt-4">
        <button onClick={handleSeed} disabled={isLoading} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:opacity-50">
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Database className="mr-2 h-4 w-4" />}
          Seed Database
        </button>
      </div>
    </div>
  );
}