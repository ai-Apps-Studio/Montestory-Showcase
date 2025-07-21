/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { AuthenticatedLayout } from '../layout/AuthenticatedLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Container for the user settings page.
 */
export function SettingsContainer() {
  const { currentUser, updateUserProfile, changePassword, deleteAccount } = useAuth();
  // State for Profile Form
  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // State for Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // State for Delete Account Form
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (currentUser?.displayName) {
      setDisplayName(currentUser.displayName);
    }
  }, [currentUser]);

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || displayName === currentUser.displayName || !displayName.trim()) {
      return;
    }

    setIsSaving(true);

    try {
      await updateUserProfile({ displayName: displayName.trim() });
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error('Failed to update profile. Please try again.');
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match.");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("Password should be at least 6 characters long.");
      return;
    }

    setIsSavingPassword(true);

    try {
      await changePassword(currentPassword, newPassword);
      toast.success('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      if (err.code === 'auth/wrong-password') {
        toast.error('Incorrect current password.');
      } else {
        toast.error('Failed to change password. Please try again.');
      }
      console.error(err);
    } finally {
      setIsSavingPassword(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!window.confirm('Are you absolutely sure you want to delete your account? This action is permanent and cannot be undone.')) {
      return;
    }

    setIsDeleting(true);
    try {
      await deleteAccount(deletePassword);
      toast.success('Account deleted successfully. You are being logged out.');
      // The AuthContext listener and useRouteGuard will handle the redirection.
    } catch (err: any) {
      if (err.code === 'auth/wrong-password') {
        toast.error('Incorrect password. Please try again.');
      } else {
        toast.error('An error occurred while deleting your account.');
      }
      console.error(err);
    } finally {
      setIsDeleting(false);
      // Do not clear the password field immediately on failure,
      // so the user can see what they typed.
    }
  };

  return (
    <AuthenticatedLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800">Settings</h1>
        <p className="mt-2 text-gray-600">Manage your account settings here.</p>

        <form onSubmit={handleProfileSave} className="mt-8 bg-white p-8 rounded-lg shadow-sm border border-stone-200">
          <h2 className="text-xl font-semibold text-gray-700">User Profile</h2>
          <div className="mt-6">
            <label htmlFor="displayName" className="block text-sm font-medium text-gray-700">Display Name</label>
            <input type="text" name="displayName" id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm placeholder-gray-400 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
          </div>
          <div className="mt-6 flex items-center justify-end">
            <button type="submit" disabled={isSaving || !displayName.trim() || displayName === currentUser?.displayName} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300 disabled:cursor-not-allowed">
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>

        <form onSubmit={handlePasswordChange} className="mt-8 bg-white p-8 rounded-lg shadow-sm border border-stone-200">
          <h2 className="text-xl font-semibold text-gray-700">Change Password</h2>
          <div className="mt-6 space-y-4">
            <div>
              <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700">Current Password</label>
              <input type="password" name="currentPassword" id="currentPassword" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700">New Password</label>
              <input type="password" name="newPassword" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">Confirm New Password</label>
              <input type="password" name="confirmPassword" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
            </div>
          </div>
          <div className="mt-6 flex items-center justify-end">
            <button type="submit" disabled={isSavingPassword || !currentPassword || !newPassword} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300 disabled:cursor-not-allowed">
              {isSavingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSavingPassword ? 'Saving...' : 'Change Password'}
            </button>
          </div>
        </form>

        <div className="mt-8 bg-red-50 p-8 rounded-lg shadow-sm border border-red-200">
          <h2 className="text-xl font-semibold text-red-800">Danger Zone</h2>
          <p className="mt-2 text-sm text-red-600">
            Deleting your account is a permanent action. All your data, including projects and settings, will be lost forever.
          </p>
          <form onSubmit={handleDeleteAccount} className="mt-6">
            <div>
              <label htmlFor="deletePassword" className="block text-sm font-medium text-red-700">Confirm with your password</label>
              <input type="password" name="deletePassword" id="deletePassword" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-red-300 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
            </div>
            <div className="mt-6 flex items-center justify-end">
              <button type="submit" disabled={isDeleting || !deletePassword} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-300 disabled:cursor-not-allowed">
                {isDeleting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isDeleting ? 'Deleting...' : 'Delete My Account'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </AuthenticatedLayout>
  );
}