/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { collection, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../../firebase-config';
import { Loader2, ShoppingCart } from 'lucide-react';
import { Project } from '../../types';

function PortfolioCard({ project }: { project: Project }) {
  const etsyUrl = project.listings?.etsy?.listingUrl;
  if (!etsyUrl || !project.showcaseImageUrl) return null;

  return (
    <a
      href={etsyUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="group block bg-white dark:bg-gray-800 rounded-lg shadow-lg overflow-hidden transform transition-transform duration-300 hover:-translate-y-2"
    >
      <img src={project.showcaseImageUrl} alt={project.title} className="w-full h-48 object-cover" />
      <div className="p-4">
        <h4 className="font-semibold text-lg text-gray-800 dark:text-gray-200 truncate group-hover:text-purple-600">
          {project.title}
        </h4>
        <div className="flex items-center mt-2 text-purple-600 dark:text-purple-400">
          <ShoppingCart size={16} className="mr-2" />
          <span className="text-sm font-medium">Vezi pe Etsy</span>
        </div>
      </div>
    </a>
  );
}

export function PublicPortfolio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFeaturedProjects = async () => {
      try {
        const projectsRef = collection(db, 'projects');
        const q = query(projectsRef, where('isFeatured', '==', true), limit(3));
        const querySnapshot = await getDocs(q);
        const featuredProjects = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Project));
        setProjects(featuredProjects);
      } catch (error) {
        console.error("Error fetching featured projects: ", error);
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedProjects();
  }, []);

  if (loading) {
    return <div className="flex justify-center p-8"><Loader2 className="animate-spin text-purple-600" /></div>;
  }

  if (projects.length === 0) {
    return null; // Nu afișa nimic dacă nu există proiecte featured
  }

  return (
    <div className="grid md:grid-cols-3 gap-8 mt-12">
      {projects.map(project => <PortfolioCard key={project.id} project={project} />)}
    </div>
  );
}