/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useAppState, useAppDispatch } from '@/hooks/useAppContext';
import { db } from '@/firebase';
import { doc, updateDoc, writeBatch, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { Project, WorkshopComponent, Workspace, UserWorkspaceMembership } from '@/types';

// --- DEFINIȚIE MUTATĂ AICI PENTRU A REZOLVA EROAREA DE BUILD ---
interface ComponentTypeDefinition {
  id: string;
  name: string;
  renderConfigEditor?: (
    currentConfig: Record<string, any>,
    onConfigChange: (field: string, value: any) => void
  ) => React.ReactNode;
}

const AVAILABLE_COMPONENT_TYPES: ComponentTypeDefinition[] = [
  {
    id: 'coloringPage',
    name: 'Coloring Page',
    renderConfigEditor: (currentConfig, onConfigChange) => (
      React.createElement('div', null,
        React.createElement('label', { htmlFor: 'coloringPageSubject', className: 'block text-sm font-medium text-stone-700' }, 'Primary Subject/Theme for Image'),
        React.createElement('input', {
          type: 'text',
          id: 'coloringPageSubject',
          name: 'imageSubject',
          className: 'form-input mt-1', // Asigură-te că ai stiluri globale pentru .form-input
          value: currentConfig.imageSubject || "",
          onChange: (e: React.ChangeEvent<HTMLInputElement>) => onConfigChange('imageSubject', e.target.value),
          placeholder: 'e.g., Friendly Dragon, Space Adventure'
        }),
        React.createElement('p', { className: 'text-xs text-stone-500 mt-1' }, 'This subject will guide the AI image generation for this specific coloring page.')
      )
    )
  },
  { id: 'certificate', name: 'Certificate of Achievement' },
  { id: 'activitySheet', name: 'Activity Sheet' },
  { id: 'instructionGuide', name: 'Instruction Guide' },
  { id: 'storyPage', name: 'Story Page' },
  {
    id: 'customText',
    name: 'Custom Text Block',
    renderConfigEditor: (currentConfig, onConfigChange) => (
      React.createElement('div', null,
        React.createElement('label', { htmlFor: 'customTextContent', className: 'block text-sm font-medium text-stone-700' }, 'Text Content'),
        React.createElement('textarea', {
          id: 'customTextContent',
          name: 'textContent',
          rows: 5,
          className: 'form-input mt-1', // Asigură-te că ai stiluri globale pentru .form-input
          value: currentConfig.textContent || "",
          onChange: (e: React.ChangeEvent<HTMLTextAreaElement>) => onConfigChange('textContent', e.target.value),
          placeholder: 'Enter your custom text here...'
        })
      )
    )
  },
  { id: 'placeholder', name: 'Generic Placeholder' },
];
// --- SFÂRȘIT DEFINIȚIE MUTATĂ ---


/**
 * A comprehensive hook to manage the state and submission logic for the application's primary modals.
 * @param {Project | null} project - The current project being edited, required for component-related actions.
 */
export const useModalManager = (project?: Project | null) => {
    const { currentUser } = useAuth();
    const { activeWorkspace } = useAppState();
    const dispatch = useAppDispatch();
    const [isSubmitting, setIsSubmitting] = useState(false);

    // State for "Add Component" Modal
    const [isAddComponentModalOpen, setAddComponentModalOpen] = useState(false);
    const [newComponentName, setNewComponentName] = useState('');
    const [newComponentType, setNewComponentType] = useState<string>(AVAILABLE_COMPONENT_TYPES[0]?.id ?? '');

    // State for "Configure Component" Modal
    const [isComponentConfigModalOpen, setComponentConfigModalOpen] = useState(false);
    const [componentToConfigure, setComponentToConfigure] = useState<Omit<WorkshopComponent, 'id'> | null>(null);
    const [currentConfigForModal, setCurrentConfigForModal] = useState<Record<string, any>>({});

    // State for "Create Workspace" Modal
    const [isCreateWorkspaceModalOpen, setCreateWorkspaceModalOpen] = useState(false);
    const [newWorkspaceName, setNewWorkspaceName] = useState('');

    // --- "Add Component" Modal ---
    const openAddComponentModal = useCallback(() => setAddComponentModalOpen(true), []);

    const closeAddComponentModal = useCallback(() => {
        setAddComponentModalOpen(false);
        setNewComponentName('');
        setNewComponentType(AVAILABLE_COMPONENT_TYPES[0]?.id ?? '');
    }, []);

    const addComponentToProject = useCallback(async (componentData: Omit<WorkshopComponent, 'id'>) => {
        if (!project || !activeWorkspace) {
            return toast.error("No active project selected.");
        }
        const newComponent: WorkshopComponent = { id: `comp_${Date.now()}`, ...componentData };
        const updatedComponents = [...(project.components || []), newComponent];
        const projectRef = doc(db, "workspaces", activeWorkspace.id, "projects", project.id);
        await updateDoc(projectRef, { components: updatedComponents, updatedDate: serverTimestamp() });
    }, [project, activeWorkspace]);

    const submitAddComponentModal = useCallback(() => {
        if (!newComponentName.trim() || !newComponentType) {
            return toast.error("Component name and type are required.");
        }
        const componentTypeDefinition = AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === newComponentType);
        if (!componentTypeDefinition) {
            return toast.error("Invalid component type selected.");
        }
        const componentData: Omit<WorkshopComponent, 'id'> = {
            name: newComponentName,
            type: newComponentType,
            config: {},
        };
        if (componentTypeDefinition.renderConfigEditor) {
            setComponentToConfigure(componentData);
            setCurrentConfigForModal({});
            setComponentConfigModalOpen(true);
        } else {
            addComponentToProject(componentData);
        }
        closeAddComponentModal();
    }, [newComponentName, newComponentType, addComponentToProject, closeAddComponentModal]);

    // --- "Configure Component" Modal ---
    const closeComponentConfigModal = useCallback(() => {
        setComponentConfigModalOpen(false);
        setComponentToConfigure(null);
        setCurrentConfigForModal({});
    }, []);

    const submitComponentConfigModal = useCallback(() => {
        if (!componentToConfigure) return;
        addComponentToProject({
            ...componentToConfigure,
            config: currentConfigForModal,
        });
        closeComponentConfigModal();
    }, [componentToConfigure, currentConfigForModal, addComponentToProject, closeComponentConfigModal]);

    // --- "Create Workspace" Modal ---
    const openCreateWorkspaceModal = useCallback(() => setCreateWorkspaceModalOpen(true), []);
    const closeCreateWorkspaceModal = useCallback(() => {
        setCreateWorkspaceModalOpen(false);
        setNewWorkspaceName('');
    }, []);

    const submitCreateWorkspaceModal = useCallback(async () => {
        if (!newWorkspaceName.trim() || !currentUser) {
            return toast.error("Workspace name is required and you must be logged in.");
        }
        setIsSubmitting(true);
        const batch = writeBatch(db);
        const workspaceRef = doc(collection(db, 'workspaces'));
        const membershipRef = doc(collection(db, 'workspace_members'));
        const newWorkspaceData: Workspace = { id: workspaceRef.id, name: newWorkspaceName, ownerId: currentUser.uid, memberIds: [currentUser.uid], createdAt: serverTimestamp() as Timestamp };
        const membershipData: UserWorkspaceMembership = { id: membershipRef.id, workspaceId: workspaceRef.id, userId: currentUser.uid, role: 'owner', joinedAt: serverTimestamp() as Timestamp };
        batch.set(workspaceRef, newWorkspaceData);
        batch.set(membershipRef, membershipData);
        await batch.commit();
        toast.success(`Workspace "${newWorkspaceName}" created!`);
        dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: newWorkspaceData });
        closeCreateWorkspaceModal();
        setIsSubmitting(false);
    }, [newWorkspaceName, currentUser, dispatch, closeCreateWorkspaceModal]);

    return {
        isSubmitting,
        isAddComponentModalOpen, openAddComponentModal, closeAddComponentModal, submitAddComponentModal,
        newComponentName, setNewComponentName, newComponentType, setNewComponentType,
        isComponentConfigModalOpen, closeComponentConfigModal, submitComponentConfigModal,
        componentToConfigure, currentConfigForModal, setCurrentConfigForModal,
        isCreateWorkspaceModalOpen, openCreateWorkspaceModal, closeCreateWorkspaceModal,
        submitCreateWorkspaceModal, newWorkspaceName, setNewWorkspaceName,
    };
};
