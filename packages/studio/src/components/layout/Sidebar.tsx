/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';

// Contexts
import { useAuth } from '@/contexts/AuthContext';
import { useAppState, useAppDispatch } from '@/hooks/useAppContext';

// Components
import { ProjectList } from '../ProjectList';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from 'packages/studio/src/components/ui/Select';

// Icons
import { Sparkles, LogOut, LayoutDashboard, Zap, Briefcase, Settings, Menu, X, Crown, LayoutGrid, Library, Tags, Palette, ShieldCheck, FolderKanban, PlusCircle } from 'lucide-react';

// Types
import { Project } from 'packages/studio/src/types';
import { cn } from '@/lib/utils';

interface SidebarProps {
  onOpenCreateWorkspaceModal: () => void;
}

export function Sidebar({ onOpenCreateWorkspaceModal }: SidebarProps) {
    const { workspaces, activeWorkspace, isLoadingWorkspaces } = useAppState();
    const dispatch = useAppDispatch();
    const { user, logout, isAdmin } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(true);
    const location = useLocation();
    const navigate = useNavigate();

    const handleWorkspaceChange = (workspaceId: string) => {
        if (workspaceId === 'create-new') {
          onOpenCreateWorkspaceModal();
          return;
        }
        const workspace = workspaces.find((w) => w.id === workspaceId);
        if (workspace) {
          dispatch({ type: 'SET_ACTIVE_WORKSPACE', payload: workspace });
        }
    };

    const handleProjectSelect = (project: Project) => {
        navigate(`/project/${project.id}`);
    };

    const isLinkActive = (path: string) => {
        if (path === '/studio') {
          return location.pathname.startsWith('/studio') || location.pathname.startsWith('/project');
        }
        return location.pathname.startsWith(path);
    };

    const navItems = [
        { to: "/studio", icon: LayoutDashboard, label: "Studio" },
        // { to: "/editor", icon: Zap, label: "Editor" }, // This can be a project sub-route
        // { to: "/showcase", icon: LayoutGrid, label: "Showcase" },
        // { to: "/taxonomies/categories", icon: Library, label: "Categories" },
        // { to: "/taxonomies/tags", icon: Tags, label: "Tags" },
        // { to: "/taxonomies/visual-styles", icon: Palette, label: "Visual Styles" },
        // { to: "/pricing", icon: Crown, label: "Plans & Upgrade" },
        { to: "/settings", icon: Settings, label: "Settings" },
        { to: "/admin", icon: ShieldCheck, label: "Admin", adminOnly: true }
    ];

    return (
        <aside className={`flex flex-col bg-stone-800 text-stone-200 shadow-lg transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
            <div className="flex h-16 items-center justify-center border-b border-stone-700 p-4">
                <Link to="/studio" className="flex items-center gap-2 font-semibold text-stone-50">
                    <Sparkles className="h-8 w-8 text-purple-400" />
                    {!isCollapsed && <span className="ml-2 text-xl font-bold">Sparky</span>}
                </Link>
            </div>

            <nav className="flex-grow space-y-1 p-2">
                {navItems.map(item => {
                    if (item.adminOnly && !isAdmin) return null;
                    return (<NavLink
                        key={item.to}
                        to={item.to}
                        title={item.label}
                        className={cn(
                            'flex items-center gap-3 rounded-lg px-3 py-2 transition-all text-sm font-medium',
                            isLinkActive(item.to) ? 'bg-stone-700 text-white' : 'text-stone-400 hover:text-white hover:bg-stone-700/50',
                            isCollapsed && 'justify-center'
                        )}
                    >
                        <item.icon className="h-4 w-4" />
                        {!isCollapsed && <span className="ml-4">{item.label}</span>}
                    </NavLink>
                )})}

                {!isCollapsed && (
                    <ProjectList onProjectSelect={handleProjectSelect} />
                )}
            </nav>

            <div className="border-t border-stone-700 p-4">
                {!isCollapsed && (
                    <div className="mb-4">
                        <div className="flex items-center gap-2 text-sm font-semibold mb-2 text-stone-400">
                            <FolderKanban className="h-4 w-4" />
                            <span>Workspace</span>
                        </div>
                        <Select value={activeWorkspace?.id || ''} onValueChange={handleWorkspaceChange} disabled={isLoadingWorkspaces}>
                            <SelectTrigger className="w-full bg-stone-700 border-stone-600 text-white">
                                <SelectValue placeholder={isLoadingWorkspaces ? 'Loading...' : 'Select workspace'} />
                            </SelectTrigger>
                            <SelectContent className="bg-stone-800 text-white border-stone-700">
                                {workspaces.map((workspace) => (
                                    <SelectItem key={workspace.id} value={workspace.id} className="focus:bg-stone-700">
                                        {workspace.name}
                                    </SelectItem>
                                ))}
                                {workspaces.length > 0 && <SelectSeparator className="bg-stone-700" />}
                                <SelectItem value="create-new" className="focus:bg-stone-700">
                                    <div className="flex items-center gap-2">
                                        <PlusCircle className="h-4 w-4" />
                                        <span>Create New Workspace</span>
                                    </div>
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </div>
                )}

                <button onClick={() => logout()} title="Logout" className={`flex w-full items-center rounded-md p-3 text-red-400 transition-colors hover:bg-red-500/20 ${isCollapsed ? 'justify-center' : ''}`}>
                    <LogOut className="h-5 w-5" />
                    {!isCollapsed && <span className="ml-4">Logout</span>}
                </button>
                <button onClick={() => setIsCollapsed(!isCollapsed)} title={isCollapsed ? 'Expand' : 'Collapse'} className={`mt-2 flex w-full items-center rounded-md p-3 transition-colors hover:bg-stone-700 ${isCollapsed ? 'justify-center' : 'justify-end'}`}>
                    {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                </button>
            </div>
        </aside>
    );
}