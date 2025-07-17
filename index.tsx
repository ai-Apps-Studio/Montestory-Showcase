--- a/home/user/sparky-studio-work/index.tsx
+++ b/home/user/sparky-studio-work/index.tsx
@@ -10,7 +10,7 @@
 import { AuthProvider, useAuth } from './AuthContext';
 import { AppProvider, useAppContext } from './src/contexts/AppContext';
 import { useUserProfile } from './src/hooks/useUserProfile';
-import { useWorkspaces } from './src/hooks/useWorkspaces';
+import { useModalManager } from './src/hooks/useModalManager';
 import Login from './Login';
 import SignUp from './SignUp';
 import { WorkshopEditorView } from './src/views/WorkshopEditorView';
@@ -28,7 +28,6 @@
 import { loadStripe } from '@stripe/stripe-js';
 import { useStripe } from '@stripe/react-stripe-js';
 import { Stripe } from '@stripe/stripe-js';
-import { useSubscriptionStatus } from './src/hooks/useSubscriptionStatus';
 import { UpgradeReason, WorkshopComponent, UserWorkspace, UserWorkspaceMembership } from './src/types';
 
 function AIPlayLearnStudioApp() {
@@ -47,33 +46,24 @@
   const { currentUser, loading: authLoading, logout } = useAuth();
 
   // Most state is now in AppContext, we only need a few local states here.
-  const [showAddComponentModal, setShowAddComponentModal] = useState(false);
-  const [newComponentName, setNewComponentName] = useState('');
-  const [newComponentType, setNewComponentType] = useState<string>(AVAILABLE_COMPONENT_TYPES[0]?.id || '');
-  const [componentToConfigure, setComponentToConfigure] = useState<Omit<WorkshopComponent, 'id'> | null>(null);
-  const [currentConfigForModal, setCurrentConfigForModal] = useState<Record<string, any>>({});
   const [activeClientAccessKey, setActiveClientAccessKey] = useState<string | null>(null);
   const [upgradeReason, setUpgradeReason] = useState<UpgradeReason>(null);
-  const [showCreateWorkspaceModal, setShowCreateWorkspaceModal] = useState(false);
-  const [newWorkspaceName, setNewWorkspaceName] = useState('');
   const [isWorkspaceSwitcherOpen, setIsWorkspaceSwitcherOpen] = useState(false);
   const [recentlyDeletedProject, setRecentlyDeletedProject] = useState<{id: string; undoTimeout: NodeJS.Timeout} | null>(null);
   const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
   
   // Using the central context
   const {
-    userProfile, isLoadingProfile, activeWorkspace, setActiveWorkspace, isLoadingWorkspaces,
+    userProfile, isLoadingProfile, activeWorkspace, setActiveWorkspace, userWorkspaces, isLoadingWorkspaces,
     projects, isLoadingProjects, categories, tags, visualStyles, selectedVisualStyle, setSelectedVisualStyle, appSettings,
     isLoadingTaxonomies, currentProject, setCurrentProject, activeView, setActiveView, isGiftModeActive,
     setIsGiftModeActive, personalizationData, setPersonalizationData, isLoading, setIsLoading,
-    errorMessage, setErrorMessage, infoMessage, setInfoMessage, showComponentConfigModal, setShowComponentConfigModal
+    errorMessage, setErrorMessage, infoMessage, setInfoMessage, aiRef
   } = useAppContext();
 
-  // Using the new custom hook to manage workspace data
-  const { userWorkspaces, setUserWorkspaces } = useWorkspaces(currentUser);
+  // Using the new custom hook to manage all modal windows
+  const modalManager = useModalManager();
 
   const stripePromise = useRef<Promise<Stripe | null> | null>(null);
 
@@ -82,136 +72,6 @@
       stripePromise.current = loadStripe(STRIPE_PUBLISHABLE_KEY);
     }
   }, []);
-
-  const handleUpdateProject = async (updatedProjectData: Partial<Project>) => {
-    if (!currentProject || !activeWorkspace) { setErrorMessage("No project selected or workspace missing."); return; }
-    setIsLoading(true);
-    try {
-      const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", currentProject.id);
-      await updateDoc(projectRef, { ...updatedProjectData, updatedDate: serverTimestamp() });
-      setCurrentProject(prev => prev ? { ...prev, ...updatedProjectData, updatedDate: new Date().toISOString() } : null); 
-      setInfoMessage("Project updated successfully.");
-    } catch (error) {
-      console.error("Error updating project:", error);
-      setErrorMessage("Failed to update project.");
-    }
-    setIsLoading(false);
-  };
-
-  const handleDeleteProject = async (projectId: string) => {
-    if (!activeWorkspace) { setErrorMessage("Workspace missing."); return; }
-    try {
-      if (!activeWorkspace) {
-        setErrorMessage("Workspace missing.");
-        return;
-      }
-
-      // Clear any previous undo timeout to avoid conflicts
-      if (recentlyDeletedProject) {
-        clearTimeout(recentlyDeletedProject.undoTimeout);
-      }
-
-      const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", projectId);
-
-      // Set an 'archivedUntil' timestamp 5 minutes in the future.
-      // A scheduled Cloud Function can later use this to permanently delete the document.
-      const archiveDurationMinutes = 5;
-      const archivedUntil = Timestamp.fromMillis(Date.now() + archiveDurationMinutes * 60 * 1000);
-
-      // Perform a "soft delete" by updating the status
-      await updateDoc(projectRef, { status: 'archived', archivedUntil: archivedUntil });
-
-      // Set up the undo notification
-      setInfoMessage("Project moved to trash.");
-      const undoTimeout = setTimeout(() => {
-        setRecentlyDeletedProject(null);
-      }, 7000); // The "Undo" button will be visible for 7 seconds
-
-      setRecentlyDeletedProject({ id: projectId, undoTimeout });
-
-      }
-      setInfoMessage("Project deleted successfully.");
-    } catch (error) {
-      console.error("Error deleting project:", error);
-      setErrorMessage("Failed to delete project.");
-    }
-  };
-
-  const handleGenerateVideoScript = async () => {
-    if (!currentProject || !currentProject.generatedData) {
-      setErrorMessage("Project blueprint not ready for video script generation."); return;
-    }
-    if (!await checkAndIncrementAiUsage()) return;
-
-    setIsLoading(true); setErrorMessage(null); setInfoMessage("Generating video script...");
-    try {
-      const blueprintJson = JSON.stringify(currentProject.generatedData);
-      const prompt = `You are a creative director writing a prompt for a generative AI video model like Veo. Based on the workshop blueprint ${blueprintJson}, write a detailed, scene-by-scene script for an 8-second promotional video. Describe the visual action, camera movement, and any text overlays for at least 4 scenes. Output only the script text.`;
-      
-      // Use Firebase Callable Function
-      const response: any = await apiService.generateTextContent({ prompt });
-      const scriptText = (response.data.text || '').trim();
-      await handleUpdateProject({ videoScriptPrompt: scriptText });
-      setInfoMessage("Video script generated successfully!");
-    } catch (error) {
-      console.error("Error generating video script:", error);
-      setErrorMessage(`Failed to generate video script: ${(error as Error).message}`);
-    }
-    setIsLoading(false);
-  };
-
-  const handleCreateWorkspace = async () => {
-    if (!currentUser || !newWorkspaceName.trim()) {
-      setErrorMessage("Workspace name is required.");
-      return;
-    }
-    setIsLoading(true); // Reuse general isLoading
-    try {
-      const newWorkspaceRef = doc(collection(db, "workspaces"));
-      const newWorkspaceMemberRef = doc(collection(db, "workspace_members"));
-      
-      const workspaceData: UserWorkspace = {
-        id: newWorkspaceRef.id,
-        workspace_name: newWorkspaceName,
-        owner_user_id: currentUser.uid,
-        user_email: currentUser.email || '',
-        created_at: serverTimestamp() as Timestamp, // Cast for immediate use
-        member_uids: [currentUser.uid]
-      };
-      
-      const membershipData: UserWorkspaceMembership = {
-        id: newWorkspaceMemberRef.id,
-        workspaceId: newWorkspaceRef.id,
-        userId: currentUser.uid,
-        role: 'owner',
-        joinedAt: serverTimestamp() as Timestamp
-      };
-
-      const batch = writeBatch(db);
-      batch.set(newWorkspaceRef, workspaceData);
-      batch.set(newWorkspaceMemberRef, membershipData);
-
-      const categoriesCollectionRef = collection(db, "workspaces", newWorkspaceRef.id, "workshopCategories");
-      initialWorkshopCategoriesGlobal.forEach(cat => {
-        const newCatRef = doc(categoriesCollectionRef);
-        const uniqueSlug = `${cat.slug}-${Date.now().toString().slice(-3)}${Math.random().toString(16).slice(2, 5)}`;
-        batch.set(newCatRef, { ...cat, slug: uniqueSlug, createdAt: serverTimestamp() });
-      });
-
-      const visualStylesCollectionRef = collection(db, "workspaces", newWorkspaceRef.id, "visualStyles");
-      initialVisualStylesGlobal.forEach(style => {
-        const newStyleRef = doc(visualStylesCollectionRef);
-        batch.set(newStyleRef, { ...style, createdAt: serverTimestamp() });
-      });
-      
-      const tagsCollectionRef = collection(db, "workspaces", newWorkspaceRef.id, "workshopTags");
-      const placeholderTagRef = doc(tagsCollectionRef, '_init');
-      batch.set(placeholderTagRef, { initialized: true, createdAt: serverTimestamp() });
-
-      await batch.commit();
-
-      const createdWorkspace = { ...workspaceData, created_at: Timestamp.now() } as UserWorkspace;
-      setActiveWorkspace(createdWorkspace);
-      setUserWorkspaces(prev => [...prev, createdWorkspace]);
-      setInfoMessage(`Workspace "${newWorkspaceName}" created successfully!`);
-      setShowCreateWorkspaceModal(false);
-      setNewWorkspaceName('');
-    } catch (error) {
-      console.error("Error creating workspace:", error);
-      setErrorMessage("Failed to create workspace.");
-    }
-    setIsLoading(false);
-  };
 
   // Placeholder for a function that might be defined in ./utils
   const addPageIfNeeded = (doc: any, yPos: number, spaceNeeded: number, pageCounter: {current:number}, totalPages: number): number => {
@@ -236,34 +96,6 @@
     setRecentlyDeletedProject(null); // Hide the undo notification
   };
   
-    const handleMarketplaceDataChange = (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => {
-        if (!currentProject) return;
-        setCurrentProject(prev => {
-            if (!prev) return null;
-            const existingMarketplaceData = prev.marketplaceData || { publicDescription: '', price: 0, coverImageUrl: '' };
-            return {
-                ...prev,
-                marketplaceData: {
-                    ...existingMarketplaceData,
-                    [field]: value
-                }
-            };
-        });
-    };
-    
-    const handlePublishToMarketplace = (status: 'live' | 'private') => {
-        if (!currentProject) {
-            setErrorMessage("No project selected.");
-            return;
-        }
-        const updatedData = {
-            marketplaceStatus: status,
-            marketplaceData: currentProject.marketplaceData || { publicDescription: '', price: 0, coverImageUrl: '' }
-        };
-        handleUpdateProject(updatedData);
-    };
-
 
   const renderActiveView = () => {
     if (authLoading || isLoadingWorkspaces || isLoadingTaxonomies || isLoadingProfile) return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /> <p className="ml-3 text-lg text-purple-700">{authLoading ? 'Authenticating...' : 'Loading Studio Data...'}</p></div>;
@@ -285,13 +115,13 @@
       case 'signup': return <SignUp setActiveView={setActiveView} setAppInfoMessage={setInfoMessage} />;
       case 'dashboard': return <DashboardView />;
       case 'createProject': return <CreateProjectView />;
-      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setShowAddComponentModal, handleMarketplaceDataChange, handlePublishToMarketplace, handleGenerateVideoScript, handleConceptualVeoGeneration }} /> : <DashboardView />;
+      case 'editProject': return currentProject ? <WorkshopEditorView {...{ currentProject, setShowAddComponentModal: modalManager.openAddComponentModal }} /> : <DashboardView />;
       case 'globalSettings': return <GlobalSettingsView />;
       case 'categories': return <TaxonomiesManagerView title="Categories" items={categories} collectionName="workshopCategories" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
       case 'tags': return <TaxonomiesManagerView title="Tags" items={tags} collectionName="workshopTags" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
       case 'visualStyles': return <TaxonomiesManagerView title="Visual Styles" items={visualStyles} collectionName="visualStyles" {...{activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage}} />;
       case 'upgradeToPremium': return <UpgradeReasonContext.Provider value={upgradeReason}><RenderUpgradeToPremiumView stripePromise={stripePromise} /></UpgradeReasonContext.Provider>;
       case 'adminPanel': return <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="animate-spin" /></div>}><AdminPanelLazy /></Suspense>;
-      case 'productPipeline': return <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="animate-spin" /></div>}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} allProjects={projects} /></Suspense>;
-      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal}} />;
+      case 'productPipeline': return <Suspense fallback={<div className="flex items-center justify-center h-full"><Loader2 className="animate-spin" /></div>}><ProductPipelineEngineLazy onProductCreationInitiated={(id,name)=>{ setActiveView('adminPanel'); setInfoMessage(`New product '${name}' (ID: ${id}) pipeline started.`) }} allProjects={projects} /></Suspense>;
+      case 'workspaces': return <WorkspacesView {...{userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal: modalManager.openCreateWorkspaceModal}} />;
       case 'liteColoringPage': return <Suspense fallback={<RubyGem className="animate-spin" />}>
                                           <LiteColoringPageGeneratorLazy
                                             aiRef={aiRef} 
@@ -321,11 +151,11 @@
       setActiveWorkspace(userWorkspaces[0]); 
       return <div className="flex items-center justify-center h-screen"><Loader2 size={48} className="animate-spin text-purple-600" /><p className="ml-3 text-lg text-purple-700">Initializing Workspace...</p></div>;
   } 
-  if (currentUser && userWorkspaces.length === 0 && !isLoadingWorkspaces && activeView !== 'workspaces' && !showCreateWorkspaceModal) {
+  if (currentUser && userWorkspaces.length === 0 && !isLoadingWorkspaces && activeView !== 'workspaces' && !modalManager.isCreateWorkspaceModalOpen) {
     return (
         <div className="flex flex-col items-center justify-center h-screen p-4">
             <AlertTriangle size={48} className="text-red-500 mb-4" />
             <p className="text-xl text-red-700 text-center mb-2">No workspace found!</p>
             <p className="text-stone-600 text-center mb-4">A workspace is required to use the studio. One should have been created for you automatically.</p>
-             <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-4">Create Your First Workspace</button>
+             <button onClick={modalManager.openCreateWorkspaceModal} className="btn-primary mb-4">Create Your First Workspace</button>
             <p className="text-stone-500 text-center text-sm">If the problem persists, contact support. User: {currentUser.email}</p>
             <button onClick={() => logout().catch(e => console.error("Logout error",e))} className="btn-danger mt-6">Logout and Try Again</button>
         </div>
@@ -362,7 +192,7 @@
                             ))}
                             <div className="border-t border-purple-200 my-1"></div>
                             <button
-                                onClick={() => { setShowCreateWorkspaceModal(true); setIsWorkspaceSwitcherOpen(false); }}
+                                onClick={() => { modalManager.openCreateWorkspaceModal(); setIsWorkspaceSwitcherOpen(false); }}
                                 className="w-full text-left px-3 py-2 text-sm text-purple-600 hover:bg-purple-50 flex items-center gap-2"
                             >
                                <PlusCircle size={16}/> Create New Workspace
@@ -386,7 +216,7 @@
 
             if (actionItem.isDynamicCreate && !activeWorkspace && currentUser && userWorkspaces.length === 0) {
                 label = "Create First Workspace";
-                clickAction = () => setShowCreateWorkspaceModal(true);
+                clickAction = modalManager.openCreateWorkspaceModal;
             } else if (actionItem.isDynamicCreate && activeWorkspace) {
                  label = "New Project"; 
                  view = 'createProject';
@@ -478,47 +408,47 @@
         </Suspense>
       </main>
       
-      {showCreateWorkspaceModal && (
-        <Modal title="Create New Workspace" onClose={() => setShowCreateWorkspaceModal(false)}>
+      {modalManager.isCreateWorkspaceModalOpen && (
+        <Modal title="Create New Workspace" onClose={modalManager.closeCreateWorkspaceModal}>
           <div className="space-y-4">
             <div>
               <label htmlFor="newWorkspaceName" className="form-label">Workspace Name *</label>
               <input 
                 type="text" 
                 id="newWorkspaceName" 
-                value={newWorkspaceName} 
-                onChange={(e) => setNewWorkspaceName(e.target.value)} 
+                value={modalManager.newWorkspaceName} 
+                onChange={(e) => modalManager.setNewWorkspaceName(e.target.value)} 
                 className="form-input mt-1" 
                 required 
               />
             </div>
             <div className="flex justify-end space-x-2">
-              <button onClick={() => setShowCreateWorkspaceModal(false)} className="btn-secondary-outline">Cancel</button>
-              <button onClick={handleCreateWorkspace} className="btn-primary" disabled={isLoading || !newWorkspaceName.trim()}>
+              <button onClick={modalManager.closeCreateWorkspaceModal} className="btn-secondary-outline">Cancel</button>
+              <button onClick={modalManager.submitCreateWorkspaceModal} className="btn-primary" disabled={isLoading || !modalManager.newWorkspaceName.trim()}>
                 {isLoading ? <Loader2 className="animate-spin" /> : "Create Workspace"}
               </button>
             </div>
           </div>
         </Modal>
       )}
 
-      {showAddComponentModal && currentProject && (
-          <Modal title="Add New Component" onClose={() => setShowAddComponentModal(false)}>
+      {modalManager.isAddComponentModalOpen && currentProject && (
+          <Modal title="Add New Component" onClose={modalManager.closeAddComponentModal}>
             <div className="space-y-4">
-              <div><label htmlFor="newComponentName" className="form-label">Component Name *</label><input type="text" id="newComponentName" value={newComponentName} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewComponentName(e.target.value)} className="form-input mt-1" required/></div>
-              <div><label htmlFor="newComponentType" className="form-label">Component Type *</label><select id="newComponentType" value={newComponentType} onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setNewComponentType(e.target.value)} className="form-select mt-1 bg-white">{AVAILABLE_COMPONENT_TYPES.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}</select></div>
-              <div className="flex justify-end space-x-2"><button onClick={() => setShowAddComponentModal(false)} className="btn-secondary-outline">Cancel</button><button onClick={handleAddComponent} className="btn-primary">Add Component</button></div>
+              <div><label htmlFor="newComponentName" className="form-label">Component Name *</label><input type="text" id="newComponentName" value={modalManager.newComponentName} onChange={(e) => modalManager.setNewComponentName(e.target.value)} className="form-input mt-1" required/></div>
+              <div><label htmlFor="newComponentType" className="form-label">Component Type *</label><select id="newComponentType" value={modalManager.newComponentType} onChange={(e) => modalManager.setNewComponentType(e.target.value)} className="form-select mt-1 bg-white">{AVAILABLE_COMPONENT_TYPES.map(ct => <option key={ct.id} value={ct.id}>{ct.name}</option>)}</select></div>
+              <div className="flex justify-end space-x-2"><button onClick={modalManager.closeAddComponentModal} className="btn-secondary-outline">Cancel</button><button onClick={modalManager.submitAddComponentModal} className="btn-primary">Add Component</button></div>
             </div>
           </Modal>
         )}
 
-        {showComponentConfigModal && componentToConfigure && currentProject && (
-          <Modal title={`Configure: ${componentToConfigure.name}`} onClose={() => { setShowComponentConfigModal(false); setComponentToConfigure(null); setCurrentConfigForModal({}); }}>
+        {modalManager.isComponentConfigModalOpen && modalManager.componentToConfigure && currentProject && (
+          <Modal title={`Configure: ${modalManager.componentToConfigure.name}`} onClose={modalManager.closeComponentConfigModal}>
             <div className="space-y-4">
-              {AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === componentToConfigure.type)?.renderConfigEditor?.(
-                currentConfigForModal,
-                (field, value) => setCurrentConfigForModal(prev => ({ ...prev, [field]: value }))
+              {AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === modalManager.componentToConfigure.type)?.renderConfigEditor?.(
+                modalManager.currentConfigForModal,
+                (field, value) => modalManager.setCurrentConfigForModal(prev => ({ ...prev, [field]: value }))
               ) || <p>No specific configuration for this component type.</p>}
               <div className="flex justify-end space-x-2">
-                <button onClick={() => { setShowComponentConfigModal(false); setComponentToConfigure(null); setCurrentConfigForModal({});}} className="btn-secondary-outline">Cancel</button>
-                <button onClick={handleSaveComponentConfiguration} className="btn-primary">Save Configuration</button>
+                <button onClick={modalManager.closeComponentConfigModal} className="btn-secondary-outline">Cancel</button>
+                <button onClick={modalManager.submitComponentConfigModal} className="btn-primary">Save Configuration</button>
               </div>
             </div>
           </Modal>

