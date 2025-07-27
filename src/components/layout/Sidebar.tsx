/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';

// Contexts
import { useAuth } from '@/contexts/AuthContext';
import { useAppState } from '@/contexts/AppContext';

// Components
import { ProjectList } from '../ProjectList';

// Icons
import { Sparkles, LogOut, LayoutDashboard, Zap, Briefcase, Settings, Menu, X, Crown, LayoutGrid, Library, Tags, Palette } from 'lucide-react';

// Types
import { Project } from '@/types';


export function Sidebar() {
    const { activeWorkspace } = useAppState();
    const { logout } = useAuth();
    const [isCollapsed, setIsCollapsed] = useState(false);

    const handleProjectSelect = (project: Project) => {
        // In a real app, this would navigate to the project's detail or editor view.
        console.log('Project selected:', project);
    };

    const navItems = [
        { to: "/studio", icon: LayoutDashboard, label: "Studio" },
        { to: "/editor", icon: Zap, label: "Editor" },
        { to: "/showcase", icon: LayoutGrid, label: "Showcase" },
        { to: "/taxonomies/categories", icon: Library, label: "Categories" },
        { to: "/taxonomies/tags", icon: Tags, label: "Tags" },
        { to: "/taxonomies/visual-styles", icon: Palette, label: "Visual Styles" },
        { to: "/pricing", icon: Crown, label: "Plans & Upgrade" },
        { to: "/settings", icon: Settings, label: "Settings" }
    ];

    return (
        <aside className={`flex flex-col bg-stone-800 text-stone-200 shadow-lg transition-all duration-300 ${isCollapsed ? 'w-20' : 'w-64'}`}>
            <div className="flex h-16 items-center justify-center border-b border-stone-700 p-4">
                <Sparkles className="h-8 w-8 text-purple-400" />
                {!isCollapsed && <span className="ml-2 text-xl font-bold">Sparky</span>}
            </div>

            {/* Workspace Selector (placeholder) */}
            {!isCollapsed && activeWorkspace && (
                <div className="border-b border-stone-700 p-4">
                    <div className="truncate rounded-md bg-stone-700 p-2 text-center">
                        <Briefcase className="mr-2 inline h-4 w-4" />
                        {activeWorkspace.name}
                    </div>
                </div>
            )}

            <nav className="flex-grow space-y-2 p-4">
                {navItems.map(item => (
                    <NavLink
                        key={item.to}
                        to={item.to}
                        title={item.label}
                        className={({ isActive }) =>
                            `flex items-center rounded-md p-3 transition-colors ${isCollapsed ? 'justify-center' : ''} ${isActive ? 'bg-purple-600 text-white' : 'hover:bg-stone-700'}`
                        }
                    >
                        <item.icon className="h-5 w-5" />
                        {!isCollapsed && <span className="ml-4">{item.label}</span>}
                    </NavLink>
                ))}

                {!isCollapsed && (
                    <ProjectList onProjectSelect={handleProjectSelect} />
                )}
            </nav>

            <div className="border-t border-stone-700 p-4">
                <button onClick={() => logout()} title="Logout" className={`flex w-full items-center rounded-md p-3 text-red-400 transition-colors hover:bg-red-500/20 ${isCollapsed ? 'justify-center' : ''}`}>
                    <LogOut className="h-5 w-5" />
                    {!isCollapsed && <span className="ml-4">Logout</span>}
                </button>
                <button onClick={() => setIsCollapsed(!isCollapsed)} title={isCollapsed ? 'Expand' : 'Collapse'} className={`mt-2 flex w-full items-center rounded-md p-3 transition-colors hover:bg-stone-700 ${isCollapsed ? 'justify-center' : ''}`}>
                    {isCollapsed ? <Menu className="h-5 w-5" /> : <X className="h-5 w-5" />}
                </button>
            </div>
        </aside>
    );
}