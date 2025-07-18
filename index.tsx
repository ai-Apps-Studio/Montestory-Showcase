--- a/home/user/sparky-studio-work/index.tsx
+++ b/home/user/sparky-studio-work/index.tsx
@@ -10,6 +10,7 @@
 import { AppProvider, useAppContext } from './src/contexts/AppContext';
 import { AuthProvider, useAuth } from './src/contexts/AuthContext';
 import { AppSidebar } from './src/components/AppSidebar';
+import { WorkshopEditorView } from './src/views/WorkshopEditorView';
 import { DashboardView } from './src/views/DashboardView';
 import { ProjectPreviewView } from './src/views/ProjectPreviewView';
 import { CreateProjectView } from './src/views/CreateProjectView';
 import { Modal } from './src/components/Modal';
@@ -102,6 +103,10 @@
         return <TaxonomiesManagerView />;
       case 'workspaces':
         return <WorkspacesView />;
+      case 'workshop-editor':
+        if (currentProject) return <WorkshopEditorView project={currentProject} />;
+        // Fallback în cazul în care nu există un proiect curent
return <DashboardView onProjectSelect={handleProjectSelect} onNewProject={() => setActiveView('create-project')} />;
case 'project-preview':
  if (currentProject) return <ProjectPreviewView project={currentProject} />;
  // Fallback în cazul în care nu există un proiect curent
+        return <DashboardView onProjectSelect={handleProjectSelect} onNewProject={() => setActiveView('create-project')} />;
       default:
         return <DashboardView onProjectSelect={handleProjectSelect} onNewProject={() => setActiveView('create-project')} />;
     }

