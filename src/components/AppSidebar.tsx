/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  PlusCircle,
  ChevronsUpDown,
  LayoutGrid,
  Settings,
  BookOpen,
  LifeBuoy,
  Bot,
  HeartHandshake,
  LogOut,
} from 'lucide-react';
import { useAppContext } from '../contexts/AppContext';
import type { UserProfile, UserWorkspace } from '../types';

interface AppSidebarProps {
  isCollapsed: boolean;
  onToggleSidebar: () => void;
  openCreateWorkspaceModal: () => void;
  userProfile: UserProfile | null;
  activeWorkspace: UserWorkspace | null;
  setActiveWorkspace: (workspace: UserWorkspace | null) => void;
  userWorkspaces: UserWorkspace[];
  onLogout: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  isCollapsed,
  onToggleSidebar,
  openCreateWorkspaceModal,
  userProfile,
  activeWorkspace,
  setActiveWorkspace,
  userWorkspaces,
  onLogout,
}) => {
  const { activeView, setActiveView } = useAppContext();
  const [isWorkspaceSwitcherOpen, setIsWorkspaceSwitcherOpen] = useState(false);

  const mainNavItems = [
    { id: 'dashboard', icon: LayoutGrid, label: 'Dashboard' },
    { id: 'globalSettings', icon: Settings, label: 'Global Settings' },
    { id: 'docs', icon: BookOpen, label: 'Documentation' },
    { id: 'support', icon: LifeBuoy, label: 'Support' },
    { id: 'sparkyChat', icon: Bot, label: 'Sparky Chat' },
    { id: 'affiliate', icon: HeartHandshake, label: 'Affiliate Program' },
  ];

  return (
    <aside
      className={`bg-stone-50 border-r border-stone-200 flex flex-col transition-all duration-300 ${
        isCollapsed ? 'w-16' : 'w-64'
      }`}
    >
      <div className="flex items-center justify-between p-2 border-b border-stone-200 h-16">
        {!isCollapsed && (
          <div className="font-bold text-lg text-purple-700">Sparky Studio</div>
        )}
        <button onClick={onToggleSidebar} className="p-2 rounded-md hover:bg-stone-200">
          {isCollapsed ? <ChevronRight /> : <ChevronLeft />}
        </button>
      </div>

      {/* Workspace Switcher */}
      <div className="p-2 border-b border-stone-200 relative">
        <button
          onClick={() => setIsWorkspaceSwitcherOpen(!isWorkspaceSwitcherOpen)}
          className="w-full flex items-center justify-between p-2 rounded-md bg-white border border-stone-300 hover:bg-stone-100"
        >
          <div className="flex-grow text-left overflow-hidden">
            <div className="text-xs text-stone-500">Workspace</div>
            {!isCollapsed && (
              <div className="text-sm font-semibold truncate">
                {activeWorkspace?.workspace_name || 'Select...'}
              </div>
            )}
          </div>
          {!isCollapsed && <ChevronsUpDown size={16} className="text-stone-500" />}
        </button>
        {isWorkspaceSwitcherOpen && (
          <div className="absolute top-full left-2 right-2 mt-1 bg-white border border-stone-300 rounded-md shadow-lg z-10">
            {userWorkspaces.map((ws) => (
              <button
                key={ws.id}
                onClick={() => {
                  setActiveWorkspace(ws);
                  setIsWorkspaceSwitcherOpen(false);
                }}
                className="w-full text-left px-3 py-2 text-sm hover:bg-purple-50"
              >
                {ws.workspace_name}
              </button>
            ))}
            <div className="border-t border-purple-200 my-1"></div>
            <button
              onClick={() => {
                openCreateWorkspaceModal();
                setIsWorkspaceSwitcherOpen(false);
              }}
              className="w-full text-left px-3 py-2 text-sm text-purple-600 hover:bg-purple-50 flex items-center gap-2"
            >
              <PlusCircle size={16} /> Create New Workspace
            </button>
          </div>
        )}
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 p-2 space-y-1">
        {mainNavItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveView(item.id as any)}
            className={`w-full flex items-center p-2 rounded-md text-sm font-medium ${
              activeView === item.id
                ? 'bg-purple-100 text-purple-700'
                : 'text-stone-600 hover:bg-stone-100'
            } ${isCollapsed ? 'justify-center' : ''}`}
          >
            <item.icon size={20} />
            {!isCollapsed && <span className="ml-3">{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* User Profile / Logout */}
      <div className="p-2 border-t border-stone-200">
        <div
          className={`w-full flex items-center p-2 rounded-md ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <img
            src={userProfile?.photoURL || '/default-avatar.png'}
            alt="User Avatar"
            className="w-8 h-8 rounded-full"
          />
          {!isCollapsed && (
            <div className="ml-3 flex-grow overflow-hidden">
              <div className="text-sm font-semibold truncate">
                {userProfile?.displayName || 'User'}
              </div>
              <div className="text-xs text-stone-500 truncate">
                {userProfile?.email || ''}
              </div>
            </div>
          )}
        </div>
        <button
          onClick={onLogout}
          className={`w-full flex items-center p-2 rounded-md text-sm font-medium text-red-600 hover:bg-red-50 mt-1 ${
            isCollapsed ? 'justify-center' : ''
          }`}
        >
          <LogOut size={20} />
          {!isCollapsed && <span className="ml-3">Logout</span>}
        </button>
      </div>
    </aside>
  );
};