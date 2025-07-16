--- a/home/user/sparky-studio-work/src/views/DashboardView.tsx
+++ b/home/user/sparky-studio-work/src/views/DashboardView.tsx
@@ -1,22 +1,16 @@
 /**
  * @license
  * SPDX-License-Identifier: Apache-2.0
  */
 import React from 'react';
 import { Loader2, Edit3, Trash2 } from 'lucide-react';
-import { Project } from '../types';
 import { AVAILABLE_MODULES } from '../modules';
+import { useAppContext } from '../contexts/AppContext';
 
-interface DashboardViewProps {
-  projects: Project[];
-  isLoading: boolean;
-  setCurrentProject: (project: Project) => void;
-  setActiveView: (view: ActiveView) => void;
-  handleDeleteProject: (projectId: string) => void;
-}
-
-export const DashboardView: React.FC<DashboardViewProps> = ({ projects, isLoading, setCurrentProject, setActiveView, handleDeleteProject }) => (
-  <div className="p-6">
+export const DashboardView: React.FC = () => {
+  const { projects, isLoadingProjects, setCurrentProject, setActiveView, handleDeleteProject } = useAppContext();
+  return (
+    <div className="p-6">
     <h2 className="text-3xl font-bold text-purple-700 mb-6">Dashboard</h2>
-    {isLoading && <Loader2 className="animate-spin mb-4" />}
+    {isLoadingProjects && <Loader2 className="animate-spin mb-4" />}
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
       {projects.map(project => (
         <div key={project.id} className="bg-white p-5 rounded-lg shadow-lg border border-purple-200 hover:shadow-xl transition-shadow">
@@ -28,8 +22,9 @@
           </div>
         </div>
       ))}
-      {projects.length === 0 && !isLoading && <p className="text-stone-600 col-span-full">No projects yet. Get started by creating one!</p>}
+      {projects.length === 0 && !isLoadingProjects && <p className="text-stone-600 col-span-full">No projects yet. Get started by creating one!</p>}
     </div>
   </div>
-);
+  );
+};

