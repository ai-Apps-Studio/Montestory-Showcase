/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { db } from './lib/firebase';
import { collection, doc, updateDoc, addDoc, deleteDoc, serverTimestamp } from "firebase/firestore";
import {
    Loader2, Edit3, Trash2, PlusCircle, Sparkles, ListPlus, Download, Save, Video, Play as PlayIcon, Star, Edit2,
    LayoutDashboard, Library, Tags, Palette, Briefcase, Paintbrush, ToyBrick, Crown, Settings
} from 'lucide-react';

import { 
    Project, UserProfile, VisualStyle, WorkshopCategory, WorkshopTag, PersonalizationData, WorkshopComponent,
    ActiveView, UpgradeReason, UserWorkspace, ComponentTypeDefinition
} from './types';
import { AVAILABLE_MODULES } from './modules.tsx';
import { Modal } from './components';

// --- Component Types ---
export const AVAILABLE_COMPONENT_TYPES: ComponentTypeDefinition[] = [
  { id: 'coloringPage', name: 'Coloring Page', renderConfigEditor: (config, onChange) => ( <div> <label>Subject</label> <input value={config.imageSubject || ""} onChange={e => onChange('imageSubject', e.target.value)} /> </div> )},
  { id: 'certificate', name: 'Certificate' },
  { id: 'activitySheet', name: 'Activity Sheet' },
  { id: 'customText', name: 'Custom Text', renderConfigEditor: (config, onChange) => ( <div> <label>Text</label> <textarea value={config.textContent || ""} onChange={e => onChange('textContent', e.target.value)} /> </div> )},
];

// --- View Components ---

export const DashboardView: React.FC<{
  projects: Project[];
  isLoading: boolean;
  setCurrentProject: (project: Project) => void;
  setActiveView: (view: ActiveView) => void;
  handleDeleteProject: (projectId: string) => void;
}> = ({ projects, isLoading, setCurrentProject, setActiveView, handleDeleteProject }) => (
  <div className="p-6">
    <h2 className="text-3xl font-bold text-purple-700 mb-6">Dashboard</h2>
    {isLoading && <Loader2 className="animate-spin mb-4" />}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {projects.map(project => (
        <div key={project.id} className="bg-white p-5 rounded-lg shadow-lg border border-purple-200 hover:shadow-xl transition-shadow">
          <h3 className="text-xl font-semibold text-purple-600 mb-2">{project.title}</h3>
          <p className="text-sm text-stone-500 mb-3">Last Updated: {project.updatedDate ? new Date(typeof project.updatedDate === 'string' ? project.updatedDate : project.updatedDate.toDate()).toLocaleDateString() : 'N/A'}</p>
          <div className="flex space-x-2">
            <button onClick={() => { setCurrentProject(project); setActiveView('editProject'); }} className="btn-secondary-sm flex items-center gap-1.5"><Edit3 size={14}/> Edit</button>
            <button onClick={() => handleDeleteProject(project.id)} className="btn-danger-sm flex items-center gap-1.5"><Trash2 size={14}/> Delete</button>
          </div>
        </div>
      ))}
      {!projects.length && !isLoading && <p>No projects yet. Create one!</p>}
    </div>
  </div>
);

export const CreateProjectView: React.FC<{
  userProfile: UserProfile | null;
  isLoading: boolean;
  setActiveView: (view: ActiveView) => void;
  setUpgradeReason: (reason: UpgradeReason) => void;
  setErrorMessage: (message: string | null) => void;
  handleCreateProject: (productType: string, initialConfig: Record<string, any>) => void;
}> = ({ userProfile, isLoading, setActiveView, setUpgradeReason, setErrorMessage, handleCreateProject }) => (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-purple-700 mb-8">Create New Project</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(AVAILABLE_MODULES).map(module => (
          <button 
            key={module.moduleId} 
            onClick={() => {
              if (module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator') {
                setUpgradeReason('premium_module');
                setErrorMessage(`The "${module.displayName}" module is a Premium feature.`);
                setActiveView('upgradeToPremium');
              } else {
                handleCreateProject(module.moduleId, {});
              }
            }}
            disabled={isLoading || (module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator')}
            className="p-6 bg-white rounded-lg shadow-lg border-2 text-left transition-all hover:shadow-xl hover:border-purple-500"
          >
            <module.icon size={32} className="mb-3 text-purple-600" />
            <h3 className="text-xl font-semibold text-purple-700">{module.displayName}</h3>
            {module.isPremium && <span className="text-xs text-yellow-600">Premium</span>}
          </button>
        ))}
      </div>
    </div>
);

export const WorkshopEditorView: React.FC<{
    currentProject: Project;
    setCurrentProject: React.Dispatch<React.SetStateAction<Project | null>>;
    setActiveView: (view: ActiveView) => void;
    setShowAddComponentModal: (show: boolean) => void;
    userProfile: UserProfile | null;
    visualStyles: VisualStyle[];
    projects: Project[];
    isGiftModeActive: boolean;
    personalizationData: PersonalizationData;
    handleUpdateProject: (data: Partial<Project>) => Promise<void>;
    handleGenerateBlueprint: () => Promise<void>;
    handleGenerateFinalAssets: () => Promise<void>;
    handleAddSuggestedComponents: () => Promise<void>;
    handleRemoveComponent: (id: string) => void;
    isLoading: boolean;
    aiRef: React.RefObject<GoogleGenAI | null>;
}> = ({
    currentProject, setCurrentProject, setActiveView, setShowAddComponentModal,
    userProfile, visualStyles, projects, isGiftModeActive, personalizationData,
    handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents,
    handleRemoveComponent, isLoading, aiRef
}) => {
    const module = AVAILABLE_MODULES[currentProject.productType];
    if (!module) return <p>Unknown project type: {currentProject.productType}</p>;

    const handleConfigChange = (newConfig: Record<string, any>) => {
        setCurrentProject(prev => prev ? {...prev, configData: newConfig} : null);
    };

    return (
        <div className="p-6">
            <input type="text" value={currentProject.title} onChange={(e) => setCurrentProject(p => p ? {...p, title: e.target.value} : null)} onBlur={() => handleUpdateProject({ title: currentProject.title })} className="form-input mb-4 text-2xl font-semibold w-full max-w-lg"/>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">1. Configuration</h3>
                        {module.renderConfigForm(currentProject.configData, handleConfigChange, isGiftModeActive, personalizationData, aiRef, projects)}
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-md">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">2. AI Blueprint</h3>
                        <button onClick={handleGenerateBlueprint} disabled={isLoading || !aiRef.current} className="btn-primary-outline mb-4"><Sparkles size={16}/> Generate Blueprint</button>
                        {/* Blueprint preview */}
                    </div>
                    <div className="bg-white p-5 rounded-lg shadow-md">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">3. Components</h3>
                        <button onClick={() => setShowAddComponentModal(true)} className="btn-secondary-outline mt-3 text-sm"><PlusCircle size={16}/> Add Component</button>
                    </div>
                </div>
                <div className="space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md">
                         <h3 className="text-xl font-semibold text-purple-600 mb-3">Actions</h3>
                        <div className="space-y-3">
                            <button onClick={() => handleUpdateProject({})} disabled={isLoading} className="btn-primary w-full"><Save size={16}/> Save Project</button>
                            <button onClick={handleGenerateFinalAssets} disabled={isLoading || !currentProject.generatedData} className="btn-success w-full"><Download size={16}/> Generate Final Assets</button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export const GlobalSettingsView: React.FC<{
  appSettings: { apiKey: string; brandName: string; defaultLanguage: string; };
  handleSaveGlobalSettings: (newSettings: { apiKey: string; brandName: string; defaultLanguage: string; }) => void;
}> = ({ appSettings, handleSaveGlobalSettings }) => (
    <div className="p-6 max-w-2xl mx-auto">
        <h2 className="text-3xl font-bold text-purple-700 mb-6">Global Settings</h2>
        <div className="bg-white p-6 rounded-lg shadow-md">
          {/* Form fields for settings */}
        </div>
    </div>
);

export const WorkspacesView: React.FC<{
    userWorkspaces: UserWorkspace[];
    activeWorkspace: UserWorkspace | null;
    isLoadingWorkspaces: boolean;
    setActiveWorkspace: (ws: UserWorkspace) => void;
    setShowCreateWorkspaceModal: (show: boolean) => void;
}> = ({ userWorkspaces, activeWorkspace, isLoadingWorkspaces, setActiveWorkspace, setShowCreateWorkspaceModal }) => (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-purple-700 mb-6">Workspaces</h2>
       <button onClick={() => setShowCreateWorkspaceModal(true)} className="btn-primary mb-6">Create Workspace</button>
    </div>
);

export const TaxonomiesManagerView: React.FC<{
    title: string;
    items: Array<{id: string; name: string; slug?: string; prompt?: string; isDefault?: boolean }>;
    collectionName: "workshopCategories" | "workshopTags" | "visualStyles";
    activeWorkspace: UserWorkspace | null;
    setIsLoading: (loading: boolean) => void;
    setErrorMessage: (message: string | null) => void;
    setInfoMessage: (message: string | null) => void;
}> = ({ title, items, collectionName, activeWorkspace, setIsLoading, setErrorMessage, setInfoMessage }) => {
    type T = {id: string; name: string; slug?: string; prompt?: string; isDefault?: boolean };
    const [editingItem, setEditingItem] = useState<Partial<T> | null>(null);

    const handleSave = async (itemToSave: Partial<T>) => { /* ... implementation ... */ };
    const handleDelete = async (itemId: string) => { /* ... implementation ... */ };
    
    return (
      <div className="p-6">
        <h2 className="text-3xl font-bold text-purple-700 mb-6">{title}</h2>
        <button onClick={() => setEditingItem({ name: '' })} className="btn-primary mb-6">Add New {title.slice(0,-1)}</button>
        {/* Render items and editing modal */}
      </div>
    );
};

export const PricingPageView: React.FC<{ setActiveView: (view: ActiveView) => void; }> = ({ setActiveView }) => (
    <div className="p-6 max-w-4xl mx-auto text-center">
      <h2 className="text-4xl font-bold text-purple-700 mb-4">Choose Plan</h2>
      {/* Pricing cards */}
    </div>
);