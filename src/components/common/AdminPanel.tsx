/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState, useEffect } from 'react';
import { Timestamp } from 'firebase/firestore';
import type { UserProfile } from '../../types';
import { Loader2, ShieldCheck, Cpu, Save, DatabaseZap } from 'lucide-react';

/**
 * Defines the props for the pure AdminPanel component.
 * It receives all data and handler functions from a container component.
 */
interface AdminPanelProps {
  users: UserProfile[];
  isLoading: boolean;
  currentUserId?: string;
  onSaveChanges: (changes: Record<string, 'free' | 'premium' | 'creator'>) => Promise<boolean>;
  currentModelEndpoint: string;
  isModelLoading: boolean;
  onUpdateModel: (newEndpoint: string) => Promise<boolean>;
  onSeedData: (filePath: string) => Promise<boolean>;
}

/**
 * A "pure" presentational component for the Admin Panel.
 * It is responsible only for rendering the UI based on the props it receives.
 */
const AdminPanel: React.FC<AdminPanelProps> = ({
  users,
  isLoading,
  onSaveChanges,
  currentUserId,
  currentModelEndpoint,
  isModelLoading,
  onUpdateModel,
  onSeedData,
}) => {
  const [pendingChanges, setPendingChanges] = useState<Record<string, 'free' | 'premium' | 'creator'>>({});
  const [isSaving, setIsSaving] = useState(false);
  const [modelEndpointInput, setModelEndpointInput] = useState('');
  const [isSavingModel, setIsSavingModel] = useState(false);
  const [seedFilePath, setSeedFilePath] = useState('training_data.jsonl');

  useEffect(() => {
    setModelEndpointInput(currentModelEndpoint);
  }, [currentModelEndpoint]);

  const handlePlanChange = (userId: string, newPlan: 'free' | 'premium' | 'creator') => {
    if (!userId) return;
    setPendingChanges(prev => ({
      ...prev,
      [userId]: newPlan,
    }));
  };

  const handleAcceptChanges = async () => {
    if (Object.keys(pendingChanges).length === 0) return;
    setIsSaving(true);
    const success = await onSaveChanges(pendingChanges);
    if (success) {
      setPendingChanges({});
    }
    setIsSaving(false);
  };

  const handleModelUpdate = async () => {
    if (modelEndpointInput === currentModelEndpoint) return;
    setIsSavingModel(true);
    await onUpdateModel(modelEndpointInput);
    setIsSavingModel(false);
  };

  const handleSeedClick = async () => {
    if (!seedFilePath) return;
    // The container will handle the loading state and messages
    await onSeedData(seedFilePath);
  };

  const formatDate = (timestamp: Timestamp | undefined) => {
    if (!timestamp) return 'N/A';
    return timestamp.toDate().toLocaleDateString();
  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 bg-slate-50 min-h-full space-y-8">
      {/* AI Model Configuration Section */}
      <div className="bg-white shadow-xl rounded-lg border border-purple-200 p-6">
        <header className="mb-4">
          <h2 className="text-2xl font-bold text-purple-700 flex items-center gap-3">
            <Cpu size={28} />
            AI Model Configuration
          </h2>
          <p className="text-slate-500 mt-1">Set the active fine-tuned model endpoint for Sparky.</p>
        </header>
        {isModelLoading ? (
          <div className="flex justify-center py-4"><Loader2 size={24} className="animate-spin text-purple-600" /></div>
        ) : (
          <div className="space-y-4">
            <div>
              <label htmlFor="model-endpoint" className="block text-sm font-medium text-slate-700">
                Active Model Endpoint
              </label>
              <input
                id="model-endpoint"
                type="text"
                value={modelEndpointInput}
                onChange={(e) => setModelEndpointInput(e.target.value)}
                placeholder="projects/your-project/locations/us-central1/endpoints/..."
                className="form-input mt-1 block w-full"
              />
            </div>
            <div className="flex justify-end">
              <button
                onClick={handleModelUpdate}
                className="btn-primary flex items-center gap-2"
                disabled={isSavingModel || modelEndpointInput === currentModelEndpoint}
              >
                {isSavingModel ? <Loader2 size={18} className="animate-spin" /> : <Save size={18} />}
                Save Model
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Data Seeding Section */}
      <div className="bg-white shadow-xl rounded-lg border border-green-200 p-6">
        <header className="mb-4">
          <h2 className="text-2xl font-bold text-green-700 flex items-center gap-3">
            <DatabaseZap size={28} />
            Golden Examples Seeding
          </h2>
          <p className="text-slate-500 mt-1">
            Populate the database with high-quality examples from a training file in the Vertex AI bucket.
          </p>
        </header>
        <div className="space-y-4">
          <div>
            <label htmlFor="seed-file" className="block text-sm font-medium text-slate-700">
              Training File Path (.jsonl)
            </label>
            <input
              id="seed-file"
              type="text"
              value={seedFilePath}
              onChange={(e) => setSeedFilePath(e.target.value)}
              placeholder="training_data.jsonl"
              className="form-input mt-1 block w-full"
            />
          </div>
          <div className="flex justify-end">
            <button
              onClick={handleSeedClick}
              className="btn-success flex items-center gap-2"
              disabled={isLoading || !seedFilePath}
            >
              {isLoading ? <Loader2 size={18} className="animate-spin" /> : <DatabaseZap size={18} />}
              Seed Database
            </button>
          </div>
        </div>
      </div>

      {/* User Management Section */}
      <div className="bg-white shadow-xl rounded-lg border border-purple-200 overflow-hidden">
        <header className="p-6 border-b border-purple-200">
          <h2 className="text-2xl font-bold text-purple-700">User Management</h2>
          <p className="text-slate-500 mt-1">Manage user plans and roles.</p>
        </header>

        {Object.keys(pendingChanges).length > 0 && (
          <div className="p-4 bg-yellow-100 border-y border-yellow-400 flex flex-col sm:flex-row justify-between items-center gap-2">
            <p className="text-yellow-800 font-semibold">You have {Object.keys(pendingChanges).length} pending change(s).</p>
            <button onClick={handleAcceptChanges} className="btn-success-outline flex items-center gap-2" disabled={isSaving}>
              {isSaving ? <Loader2 size={18} className="animate-spin" /> : <ShieldCheck size={18} />} Accept Changes
            </button>
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center my-12">
            <Loader2 size={32} className="animate-spin text-purple-600" />
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-purple-200">
            <thead className="bg-purple-50">
              <tr>
                {['User', 'Plan', 'Admin Status', 'Created At', 'Actions'].map(header => (
                  <th key={header} scope="col" className="px-6 py-3 text-left text-xs font-semibold text-purple-600 uppercase tracking-wider">{header}</th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {!isLoading && users.map(user => (
                <tr key={user.id} className="hover:bg-purple-50/50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-purple-800">{user.displayName}</div>
                    <div className="text-xs text-slate-500">{user.email}</div>
                    <div className="text-xs text-slate-400">{user.id}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <span className={`px-2 py-0.5 inline-flex text-xs leading-5 font-semibold rounded-full ${
                        (pendingChanges[user.id] || user.plan) === 'premium' ? 'bg-green-100 text-green-800' :
                        (pendingChanges[user.id] || user.plan) === 'creator' ? 'bg-indigo-100 text-indigo-800' :
                        'bg-slate-100 text-slate-800'
                    }`}>
                      {pendingChanges[user.id] || user.plan}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    {user.isAdmin && <ShieldCheck size={20} className="text-yellow-500" />}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                    {formatDate(user.createdAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <select
                      value={pendingChanges[user.id] || user.plan || 'free'}
                      onChange={(e) => handlePlanChange(user.id, e.target.value as 'free' | 'premium' | 'creator')}
                      disabled={user.id === currentUserId}
                      className="form-select bg-white text-xs py-1 px-2 w-auto disabled:bg-slate-200 disabled:cursor-not-allowed"
                      title={user.id === currentUserId ? "Cannot change your own plan" : "Change user plan"}
                    >
                      <option value="free">Free</option>
                      <option value="premium">Premium</option>
                      <option value="creator">Creator</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!isLoading && users.length === 0 && (
            <div className="text-center py-8 text-slate-500">No users found.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminPanel;
