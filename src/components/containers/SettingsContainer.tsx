/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { AuthenticatedLayout } from '../layout/AuthenticatedLayout';
import { useAuth } from '../../contexts/AuthContext';
import { Loader2 } from 'lucide-react';
import toast from 'react-hot-toast';

/**
 * Container for the user settings page.
 */
export function SettingsContainer() {
  const { currentUser, updateUserProfile, changePassword, deleteAccount, uploadProfilePicture, revokeAllSessions } = useAuth();
  // State for Profile Form
  const [displayName, setDisplayName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  // State and Ref for Profile Picture
  const [isUploadingPicture, setIsUploadingPicture] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // State for Password Form
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  // State for Delete Account Form
  const [deletePassword, setDeletePassword] = useState('');
  const [isDeleting, setIsDeleting] = useState(false);

  // State for Revoke Sessions
  const [isRevoking, setIsRevoking] = useState(false);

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

  const handleRevokeSessions = async () => {
    if (!window.confirm('Are you sure you want to sign out from all other devices? Your current session will remain active.')) {
      return;
    }
    setIsRevoking(true);
    try {
      // Assumes revokeAllSessions is implemented in AuthContext
      await revokeAllSessions();
      toast.success('Successfully signed out from all other devices.');
    } catch (error) {
      toast.error('Failed to sign out from other devices. Please try again.');
      console.error(error);
    } finally {
      setIsRevoking(false);
    }
  };

  const handlePictureUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (file.size > 2 * 1024 * 1024) { // 2MB limit
      toast.error('File is too large. Please select an image under 2MB.');
      return;
    }

    setIsUploadingPicture(true);
    try {
      await uploadProfilePicture(file);
      toast.success('Profile picture updated successfully!');
    } catch (error) {
      toast.error('Failed to upload profile picture. Please try again.');
      console.error(error);
    } finally {
      setIsUploadingPicture(false);
      e.target.value = ''; // Reset file input
    }
  };

  const handleUploadButtonClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <AuthenticatedLayout>
      <div className="container mx-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-2xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 dark:text-gray-100">Settings</h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">Manage your account settings here.</p>

          <form onSubmit={handleProfileSave} className="mt-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-sm border border-stone-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">User Profile</h2>

            <div className="mt-6 flex items-center space-x-6">
              <img
                src={currentUser?.photoURL || `https://api.dicebear.com/8.x/initials/svg?seed=${currentUser?.displayName || currentUser?.email}`}
                alt="Profile"
                className="h-20 w-20 rounded-full bg-stone-200 dark:bg-gray-600 object-cover ring-2 ring-white dark:ring-gray-700 ring-offset-2 ring-offset-stone-100 dark:ring-offset-gray-800"
              />
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  id="file-upload"
                  className="hidden"
                  accept="image/png, image/jpeg"
                  onChange={handlePictureUpload}
                  disabled={isUploadingPicture}
                />
                <button type="button" onClick={handleUploadButtonClick} disabled={isUploadingPicture} className="inline-flex items-center rounded-md bg-white dark:bg-gray-700 dark:text-gray-200 px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-gray-600 hover:bg-gray-50 dark:hover:bg-gray-600 disabled:cursor-not-allowed disabled:opacity-50">
                  {isUploadingPicture && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isUploadingPicture ? 'Uploading...' : 'Change Picture'}
                </button>
              </div>
            </div>

            <div className="mt-6">
              <label htmlFor="displayName" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Display Name</label>
              <input type="text" name="displayName" id="displayName" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-md shadow-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
            </div>
            <div className="mt-6 flex items-center justify-end">
              <button type="submit" disabled={isSaving || !displayName.trim() || displayName === currentUser?.displayName} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300 disabled:cursor-not-allowed">
                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSaving ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>

          <form onSubmit={handlePasswordChange} className="mt-8 bg-white dark:bg-gray-800 p-8 rounded-lg shadow-sm border border-stone-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-200">Change Password</h2>
            <div className="mt-6 space-y-4">
              <div>
                <label htmlFor="currentPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Current Password</label>
                <input type="password" name="currentPassword" id="currentPassword" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="newPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">New Password</label>
                <input type="password" name="newPassword" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
              </div>
              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 dark:text-gray-300">Confirm New Password</label>
                <input type="password" name="confirmPassword" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm" />
              </div>
            </div>
            <div className="mt-6 flex items-center justify-end">
              <button type="submit" disabled={isSavingPassword || !currentPassword || !newPassword} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-300 disabled:cursor-not-allowed">
                {isSavingPassword && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {isSavingPassword ? 'Saving...' : 'Change Password'}
              </button>
            </div>
          </form>

          <div className="mt-8 bg-red-50 dark:bg-red-900/20 p-8 rounded-lg shadow-sm border border-red-200 dark:border-red-500/30">
            <h2 className="text-xl font-semibold text-red-800 dark:text-red-300">Security Actions</h2>

            <div className="mt-6 pt-6 border-t border-red-300 dark:border-red-500/50">
              <h3 className="text-lg font-medium text-red-700 dark:text-red-400">Sign Out Everywhere</h3>
              <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                This will sign you out of all other active sessions on other browsers and devices. Your current session will not be affected.
              </p>
              <div className="mt-4 flex justify-end">
                <button type="button" onClick={handleRevokeSessions} disabled={isRevoking} className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-red-300 disabled:cursor-not-allowed">
                  {isRevoking && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {isRevoking ? 'Signing out...' : 'Sign Out From All Devices'}
                </button>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-red-300 dark:border-red-500/50">
              <h3 className="text-lg font-medium text-red-700 dark:text-red-400">Delete Account</h3>
              <p className="mt-2 text-sm text-red-600 dark:text-red-400">
                Deleting your account is a permanent action. All your data, including projects and settings, will be lost forever.
              </p>
              <form onSubmit={handleDeleteAccount} className="mt-4">
                <div>
                  <label htmlFor="deletePassword" className="block text-sm font-medium text-red-700 dark:text-red-400">Confirm with your password</label>
                  <input type="password" name="deletePassword" id="deletePassword" value={deletePassword} onChange={(e) => setDeletePassword(e.target.value)} required className="mt-1 block w-full px-3 py-2 border border-red-300 dark:border-red-500/50 dark:bg-red-900/20 dark:text-gray-200 rounded-md shadow-sm focus:outline-none focus:ring-red-500 focus:border-red-500 sm:text-sm" />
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
        </div>
      </div>
    </AuthenticatedLayout>
  );
}
