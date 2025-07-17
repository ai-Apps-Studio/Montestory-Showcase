/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useState, useCallback } from 'react';
import { useAppContext } from '../contexts/AppContext';
import { AVAILABLE_COMPONENT_TYPES } from '../constants';
import type { WorkshopComponent } from '../types';

export const useModalManager = () => {
    const { 
      handleAddComponent, 
      handleCreateWorkspace, 
      setErrorMessage, 
      setActiveWorkspace,
      setIsLoading,
    } = useAppContext();

    // State for "Add Component" Modal
    const [isAddComponentModalOpen, setAddComponentModalOpen] = useState(false);
    const [newComponentName, setNewComponentName] = useState('');
    const [newComponentType, setNewComponentType] = useState<string>(AVAILABLE_COMPONENT_TYPES[0]?.id || '');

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
        setNewComponentType(AVAILABLE_COMPONENT_TYPES[0]?.id || '');
    }, []);

    const submitAddComponentModal = useCallback(() => {
        if (!newComponentName.trim() || !newComponentType) {
            setErrorMessage("Component name and type are required.");
            return;
        }
        const componentTypeDefinition = AVAILABLE_COMPONENT_TYPES.find(ct => ct.id === newComponentType);
        if (!componentTypeDefinition) {
            setErrorMessage("Invalid component type selected.");
            return;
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
            handleAddComponent(componentData);
        }
        closeAddComponentModal();
    }, [newComponentName, newComponentType, handleAddComponent, closeAddComponentModal, setErrorMessage]);

    // --- "Configure Component" Modal ---
    const closeComponentConfigModal = useCallback(() => {
        setComponentConfigModalOpen(false);
        setComponentToConfigure(null);
        setCurrentConfigForModal({});
    }, []);

    const submitComponentConfigModal = useCallback(() => {
        if (!componentToConfigure) return;
        handleAddComponent({
            ...componentToConfigure,
            config: currentConfigForModal,
        });
        closeComponentConfigModal();
    }, [componentToConfigure, currentConfigForModal, handleAddComponent, closeComponentConfigModal]);

    // --- "Create Workspace" Modal ---
    const openCreateWorkspaceModal = useCallback(() => setCreateWorkspaceModalOpen(true), []);

    const closeCreateWorkspaceModal = useCallback(() => {
        setCreateWorkspaceModalOpen(false);
        setNewWorkspaceName('');
    }, []);

    const submitCreateWorkspaceModal = useCallback(async () => {
        if (!newWorkspaceName.trim()) {
            setErrorMessage("Workspace name is required.");
            return;
        }
        setIsLoading(true);
        const newWorkspace = await handleCreateWorkspace(newWorkspaceName);
        if (newWorkspace) {
            setActiveWorkspace(newWorkspace);
            closeCreateWorkspaceModal();
        }
        setIsLoading(false);
    }, [newWorkspaceName, handleCreateWorkspace, closeCreateWorkspaceModal, setErrorMessage, setActiveWorkspace, setIsLoading]);

    return {
        isAddComponentModalOpen, openAddComponentModal, closeAddComponentModal, submitAddComponentModal,
        newComponentName, setNewComponentName, newComponentType, setNewComponentType,
        isComponentConfigModalOpen, closeComponentConfigModal, submitComponentConfigModal,
        componentToConfigure, currentConfigForModal, setCurrentConfigForModal,
        isCreateWorkspaceModalOpen, openCreateWorkspaceModal, closeCreateWorkspaceModal,
        submitCreateWorkspaceModal, newWorkspaceName, setNewWorkspaceName,
    };
};