/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React from 'react';
import { Star } from 'lucide-react';
import { AVAILABLE_MODULES } from '../modules';
import type { UserProfile, ActiveView } from '../types';

type UpgradeReason = 'ai_limit' | 'project_limit' | 'premium_module' | null;

interface CreateProjectViewProps {
  userProfile: UserProfile | null;
  isLoading: boolean;
  setActiveView: (view: ActiveView) => void;
  setUpgradeReason: (reason: UpgradeReason) => void;
  setErrorMessage: (message: string | null) => void;
  handleCreateProject: (productType: string, initialConfig: Record<string, any>) => void;
}

export const CreateProjectView: React.FC<CreateProjectViewProps> = ({ userProfile, isLoading, setActiveView, setUpgradeReason, setErrorMessage, handleCreateProject }) => (
    <div className="p-6">
      <h2 className="text-3xl font-bold text-purple-700 mb-8">Create New Project</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {Object.values(AVAILABLE_MODULES).map(module => (
          <button key={module.moduleId} onClick={() => { if (module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator') { setUpgradeReason('premium_module'); setErrorMessage(`The "${module.displayName}" module is a Premium feature. Please upgrade.`); setActiveView('upgradeToPremium'); } else { handleCreateProject(module.moduleId, {}); } }} disabled={isLoading || (module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator')} className={`p-6 bg-white rounded-lg shadow-lg border-2 text-left transition-all hover:shadow-xl hover:border-purple-500 focus:outline-none focus:ring-2 focus:ring-offset-1 ${module.isPremium && userProfile?.plan !== 'premium' && userProfile?.plan !== 'creator' ? 'border-yellow-400 bg-yellow-50 cursor-not-allowed relative' : 'border-purple-200'}`}>
            {module.isPremium && (
              <div className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-xs font-semibold
                               ${(userProfile?.plan === 'premium' || userProfile?.plan === 'creator') ? 'bg-green-100 text-green-700' : 'bg-yellow-200 text-yellow-800'}`}>
                <Star size={12} className="inline mr-1" />
                {(userProfile?.plan === 'premium' || userProfile?.plan === 'creator') ? 'Premium Unlocked' : 'Premium'}
              </div>
            )}
            <module.icon size={32} className="mb-3 text-purple-600" />
            <h3 className="text-xl font-semibold text-purple-700 mb-1">{module.displayName}</h3>
            <p className="text-sm text-stone-500">Generates a {module.displayName.toLowerCase()}. {module.categorySuggestion ? `Ideal for ${module.categorySuggestion}.` : ''}</p>
          </button>
        ))}
      </div>
    </div>
);