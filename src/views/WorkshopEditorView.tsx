/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { 
    Loader2, Sparkles, ListPlus, Trash2, PlusCircle, Video, PlayIcon, 
    Star, Save, Download, ChevronLeft 
} from 'lucide-react';
import { GoogleGenAI } from '@google/genai';
import { AVAILABLE_MODULES } from '../modules';
import { AVAILABLE_COMPONENT_TYPES } from '../constants';
import type { 
    Project, ActiveView, UserProfile, VisualStyle, PersonalizationData 
} from '../types';

interface WorkshopEditorViewProps {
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
    handleMarketplaceDataChange: (field: keyof NonNullable<Project['marketplaceData']>, value: string | number) => void;
    handlePublishToMarketplace: (status: 'live' | 'private') => void;
    handleGenerateVideoScript: () => Promise<void>;
    handleConceptualVeoGeneration: () => void;
    isLoading: boolean;
    aiRef: React.RefObject<GoogleGenAI | null>;
}

export const WorkshopEditorView: React.FC<WorkshopEditorViewProps> = ({
    currentProject, setCurrentProject, setActiveView, setShowAddComponentModal,
    userProfile, visualStyles, projects, isGiftModeActive, personalizationData,
    handleUpdateProject, handleGenerateBlueprint, handleGenerateFinalAssets, handleAddSuggestedComponents,
    handleRemoveComponent, handleMarketplaceDataChange, handlePublishToMarketplace,
    handleGenerateVideoScript, handleConceptualVeoGeneration,
    isLoading, aiRef
}) => {
    const module = AVAILABLE_MODULES[currentProject.productType];
    if (!module) return <p>Unknown project type: {currentProject.productType}</p>;

    const handleConfigChange = (newConfig: Record<string, any>) => {
        setCurrentProject(prev => prev ? {...prev, configData: newConfig} : null);
    };

    return (
        <div className="p-6">
            <button onClick={() => setActiveView('dashboard')} className="btn-secondary-outline mb-6 text-sm flex items-center gap-1.5"><ChevronLeft size={16}/> Back to Dashboard</button>
            <h2 className="text-3xl font-bold text-purple-700 mb-2">{currentProject.title}</h2>
            <input type="text" value={currentProject.title} onChange={(e) => setCurrentProject(p => p ? {...p, title:e.target.value} : null)} onBlur={() => handleUpdateProject({ title: currentProject.title })} className="form-input mb-4 text-2xl font-semibold w-full max-w-lg"/>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                    {/* --- 1. Configuration --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">1. Configuration ({module.displayName})</h3>
                        {module.renderConfigForm(currentProject.configData, handleConfigChange, isGiftModeActive, personalizationData, aiRef, module.moduleId === 'marketingContentEngine' ? projects : undefined)}
                    </div>

                    {/* --- 2. AI Blueprint --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">2. AI Blueprint</h3>
                        <button onClick={handleGenerateBlueprint} disabled={isLoading || !aiRef.current} className="btn-primary-outline mb-4 flex items-center gap-1.5">
                            {isLoading ? <Loader2 className="animate-spin" /> : <Sparkles size={16}/>} Generate/Regenerate Blueprint
                        </button>
                        {currentProject.generatedData && (
                            <div className="space-y-2 text-sm text-stone-700 bg-slate-50 p-3 rounded-md">
                                <p><strong>Title:</strong> {currentProject.generatedData.guideTitle || currentProject.generatedData.storyTitle || currentProject.generatedData.etsyTitle || currentProject.generatedData.tptTitle || 'N/A'}</p>
                                <p><strong>Intro/Plot/Desc:</strong> {(currentProject.generatedData.guideIntroduction || currentProject.generatedData.etsyDescription || JSON.stringify(currentProject.generatedData.plotOutline?.[0])).substring(0,150)}...</p>
                                {currentProject.generatedData.suggested_component_list && currentProject.generatedData.suggested_component_list.length > 0 && (
                                    <div className="mt-3 pt-3 border-t">
                                        <p className="font-semibold text-purple-500">AI Suggested Components:</p>
                                        <ul className="list-disc list-inside text-xs">
                                            {currentProject.generatedData.suggested_component_list.map((s: any, i:number) => <li key={i}>{s.name} ({s.type})</li>)}
                                        </ul>
                                        <button onClick={handleAddSuggestedComponents} className="btn-secondary-sm mt-2 flex items-center gap-1.5">
                                            <ListPlus size={14}/> Add Suggested Components
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                    
                    {/* --- 3. Project Components --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">3. Project Components</h3>
                        {(currentProject.components || []).map(comp => (
                            <div key={comp.id} className="flex justify-between items-center p-2 border-b last:border-b-0">
                                <span>{comp.name} <span className="text-xs text-stone-500">({AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === comp.type)?.name || comp.type})</span></span>
                                {comp.config && Object.keys(comp.config).length > 0 && 
                                    <span className="text-xs text-blue-500 ml-2 truncate max-w-[150px]" title={JSON.stringify(comp.config)}>
                                        {Object.entries(comp.config).map(([k,v]) => `${k}:${String(v).substring(0,15)}..`).join(', ')}
                                    </span>
                                }
                                <button onClick={() => handleRemoveComponent(comp.id)} className="text-red-500 hover:text-red-700"><Trash2 size={16}/></button>
                            </div>
                        ))}
                        <button onClick={() => setShowAddComponentModal(true)} className="btn-secondary-outline mt-3 text-sm flex items-center gap-1.5"><PlusCircle size={16}/> Add Component</button>
                    </div>

                    {/* --- Video Script --- */}
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">Video Script (Optional)</h3>
                        <textarea 
                            value={currentProject.videoScriptPrompt || ""} 
                            onChange={(e) => handleUpdateProject({ videoScriptPrompt: e.target.value })}
                            placeholder="Enter existing script or generate one..."
                            rows={4} className="form-input w-full mb-2"
                        />
                        <div className="flex flex-wrap gap-2">
                            <button 
                                onClick={handleGenerateVideoScript} 
                                disabled={isLoading || !aiRef.current || !currentProject.generatedData}
                                className="btn-secondary-outline text-sm flex items-center gap-1.5"
                            >
                               {isLoading ? <Loader2 className="animate-spin" size={16}/> : <Video size={16}/>} Generate Video Script (AI)
                            </button>
                            {currentProject.videoScriptPrompt && (
                                <button 
                                    onClick={handleConceptualVeoGeneration} 
                                    disabled={isLoading}
                                    className="btn-success-outline text-sm flex items-center justify-center gap-1.5"
                                >
                                   {isLoading ? <Loader2 className="animate-spin" size={16}/> : <PlayIcon size={16}/>} Generează Video cu Veo
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* --- Right Column: Settings & Actions --- */}
                <div className="space-y-6">
                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">Project Settings</h3>
                        <div>
                            <label htmlFor="visualStyle" className="form-label">Visual Style</label>
                            <select id="visualStyle" value={currentProject.visualStyleId || ""} onChange={(e) => handleUpdateProject({ visualStyleId: e.target.value })} className="form-select mt-1 bg-white">
                                <option value="">None (Use default)</option>
                                {visualStyles.map(vs => <option key={vs.id} value={vs.id}>{vs.name}</option>)}
                            </select>
                        </div>
                    </div>
                    
                    {userProfile?.isAdmin && (
                        <div className="bg-white p-5 rounded-lg shadow-md border border-yellow-300">
                            <h3 className="text-xl font-semibold text-yellow-800 mb-3 flex items-center gap-2"><Star size={20} className="text-yellow-600"/> Marketplace Listing</h3>
                            <div className="space-y-4">
                                <div>
                                    <label htmlFor="publicDescription" className="form-label">Public Description</label>
                                    <textarea id="publicDescription" value={currentProject.marketplaceData?.publicDescription || ''} onChange={(e) => handleMarketplaceDataChange('publicDescription', e.target.value)} className="form-input mt-1" rows={4} placeholder="Engaging description for the marketplace..."/>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label htmlFor="price" className="form-label">Price ($)</label>
                                        <input type="number" id="price" value={currentProject.marketplaceData?.price ?? 0} onChange={(e) => handleMarketplaceDataChange('price', parseFloat(e.target.value) || 0)} className="form-input mt-1"/>
                                    </div>
                                    <div>
                                        <label htmlFor="coverImageUrl" className="form-label">Cover Image URL</label>
                                        <input type="text" id="coverImageUrl" value={currentProject.marketplaceData?.coverImageUrl || ''} onChange={(e) => handleMarketplaceDataChange('coverImageUrl', e.target.value)} className="form-input mt-1" placeholder="https://example.com/image.png"/>
                                    </div>
                                </div>
                                <div className="mt-2 text-sm">
                                    <strong>Status: </strong> 
                                    <span className={`font-semibold capitalize px-2 py-0.5 rounded-full text-xs ${ currentProject.marketplaceStatus === 'live' ? 'text-green-800 bg-green-100' : currentProject.marketplaceStatus === 'pending_review' ? 'text-orange-800 bg-orange-100' : currentProject.marketplaceStatus === 'rejected' ? 'text-red-800 bg-red-100' : 'text-stone-700 bg-stone-100'}`}>
                                        {currentProject.marketplaceStatus?.replace('_', ' ') || 'Private'}
                                    </span>
                                </div>
                                <div className="flex gap-2 pt-3 border-t">
                                    <button onClick={() => handlePublishToMarketplace('live')} className="btn-success-outline flex-1 text-sm disabled:opacity-50" disabled={isLoading || currentProject.marketplaceStatus === 'live'}>Publish to Marketplace</button>
                                    <button onClick={() => handlePublishToMarketplace('private')} className="btn-secondary-outline flex-1 text-sm disabled:opacity-50" disabled={isLoading || currentProject.marketplaceStatus === 'private'}>Unpublish</button>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="bg-white p-5 rounded-lg shadow-md border border-purple-100">
                        <h3 className="text-xl font-semibold text-purple-600 mb-3">Actions</h3>
                        <div className="space-y-3">
                            <button onClick={() => handleUpdateProject({})} disabled={isLoading} className="btn-primary w-full flex items-center justify-center gap-1.5">
                                <Save size={16}/> Save Project Changes
                            </button>
                            <button onClick={handleGenerateFinalAssets} disabled={isLoading || !currentProject.generatedData || !aiRef.current} className="btn-success w-full flex items-center justify-center gap-1.5">
                                {isLoading ? <Loader2 className="animate-spin"/> : <Download size={16}/>} Generate & Download Final Assets
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};