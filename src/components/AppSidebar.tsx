--- a/home/user/sparky-studio-work/src/components/AppSidebar.tsx
+++ b/home/user/sparky-studio-work/src/components/AppSidebar.tsx
@@ -4,7 +4,7 @@
  */
 
 import React, { useState, useMemo } from 'react';
-import { Plus, LayoutDashboard, Settings, Folder, Trash2, BookOpen, Palette, Tag as TagIcon, Users, Sun, Moon, Gift, Loader2, Search } from 'lucide-react';
+import { Plus, LayoutDashboard, Settings, Folder, Trash2, BookOpen, Palette, Tag as TagIcon, Users, Sun, Moon, Gift, Loader2, Search, X } from 'lucide-react';
 import { useAppContext } from '../contexts/AppContext';
 
 interface AppSidebarProps {
@@ -75,10 +75,15 @@
               <input
                 type="text"
                 placeholder="Search projects..."
                 value={searchTerm}
                 onChange={(e) => setSearchTerm(e.target.value)}
-                className="w-full pl-8 pr-2 py-1.5 border border-stone-300 rounded-md bg-white text-sm focus:ring-purple-500 focus:border-purple-500"
+                className="w-full pl-8 pr-8 py-1.5 border border-stone-300 rounded-md bg-white text-sm focus:ring-purple-500 focus:border-purple-500"
               />
+              {searchTerm && (
+                <button onClick={() => setSearchTerm('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
+                  <X className="h-4 w-4" />
+                </button>
+              )}
             </div>
           </div>
           {isLoadingProjects ? (

