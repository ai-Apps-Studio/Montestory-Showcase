/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import { useAuth } from '@/contexts/AuthContext';
import { useAppState, useAppDispatch } from '@/contexts/AppContext';
import { db } from '@/firebase';
import { doc, updateDoc, writeBatch, collection, serverTimestamp, Timestamp } from 'firebase/firestore';
import { AVAILABLE_COMPONENT_TYPES } from '@/components/config/constants';
import { Project, WorkshopComponent, Workspace, UserWorkspaceMembership } from '@/types';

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
