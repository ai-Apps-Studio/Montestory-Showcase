--- a/home/user/sparky-studio-work/index.tsx
+++ b/home/user/sparky-studio-work/index.tsx
@@ -48,14 +48,6 @@
       <div className="flex h-screen bg-stone-100">
         <AppSidebar
           onViewChange={handleViewChange}
-          projects={projects}
-          userWorkspaces={userWorkspaces}
-          activeWorkspace={activeWorkspace}
-          isLoading={isLoadingProjects || isLoadingWorkspaces}
           onProjectSelect={handleProjectSelect}
           onNewProject={() => setActiveView('create-project')}
-          onWorkspaceChange={handleWorkspaceChange}
         />
         <main className="flex-1 flex flex-col overflow-hidden">
           {infoMessage && <InfoBar message={infoMessage} onDismiss={() => setInfoMessage(null)} />}

