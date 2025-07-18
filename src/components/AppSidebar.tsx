--- a/home/user/sparky-studio-work/src/components/AppSidebar.tsx
+++ b/home/user/sparky-studio-work/src/components/AppSidebar.tsx
@@ -25,7 +25,9 @@
     appSettings, 
     setAppSettings, 
     isGiftModeActive, 
-    setIsGiftModeActive
+    setIsGiftModeActive,
+    categories,
+    tags
   } = useAppContext();
   const [searchTerm, setSearchTerm] = useState('');
 
@@ -39,6 +41,11 @@
     setActiveWorkspace(newWorkspace);
   };
 
+  const statusIndicator: { [key: string]: string } = {
+    draft: 'bg-stone-400',
+    published: 'bg-green-500',
+  };
+
   const filteredProjects = useMemo(() => {
     if (!searchTerm) {
       return projects;
@@ -95,9 +102,12 @@
           ) : (
             <ul className="mt-1">
               {filteredProjects.map(project => (
                 <li key={project.id}>
-                  <button onClick={() => onProjectSelect(project)} className="w-full text-left flex items-center px-2 py-1.5 text-sm text-stone-700 rounded-md hover:bg-purple-100 hover:text-purple-800">
-                    <Folder size={16} className="mr-2 flex-shrink-0" />
-                    <span className="flex-grow">{project.title}</span>
+                  <button onClick={() => onProjectSelect(project)} className="w-full text-left flex items-center justify-between px-2 py-1.5 text-sm text-stone-700 rounded-md hover:bg-purple-100 hover:text-purple-800">
+                    <div className="flex items-center gap-2 overflow-hidden">
+                      <Folder size={16} className="flex-shrink-0" />
+                      <span className="truncate">{project.title}</span>
+                    </div>
+                    <span className={`h-2 w-2 rounded-full flex-shrink-0 ${statusIndicator[project.status] || 'bg-stone-300'}`}></span>
                   </button>
                 </li>
               ))}

