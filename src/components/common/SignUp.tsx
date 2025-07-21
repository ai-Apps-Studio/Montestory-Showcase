/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Loader2, UserPlus } from 'lucide-react';

/**
 * Defines the props for the pure SignUp component.
 * It receives all data and handler functions from a container component.
 */
interface SignUpProps {
  onSignUp: (email: string, password: string) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onNavigateToLogin: () => void;
}

/**
 * A "pure" presentational component for the Sign Up form.
 * It is responsible only for rendering the UI based on the props it receives.
 */
export const SignUp: React.FC<SignUpProps> = ({ onSignUp, isLoading, errorMessage, onNavigateToLogin }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setValidationError("Passwords do not match.");
      return;
    }
    setValidationError(null);
    onSignUp(email, password);
  };

  const displayError = errorMessage || validationError;

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-lg rounded-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-700">Create an Account</h1>
          <p className="text-slate-500">Join Sparky Studio to start creating.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {displayError && <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">{displayError}</div>}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">Email Address</label>
            <input
              id="email" type="email" value={email}
              onChange={(e) => setEmail(e.target.value)} required
              className="form-input mt-1 block w-full" placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password"  className="block text-sm font-medium text-slate-700">Password</label>
            <input
              id="password" type="password" value={password}
              onChange={(e) => setPassword(e.target.value)} required
              className="form-input mt-1 block w-full" placeholder="At least 6 characters"
            />
          </div>
          <div>
            <label htmlFor="confirm-password"  className="block text-sm font-medium text-slate-700">Confirm Password</label>
            <input
              id="confirm-password" type="password" value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)} required
              className="form-input mt-1 block w-full" placeholder="••••••••"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex justify-center items-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : <UserPlus size={18} />}
              <span>Sign Up</span>
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <button onClick={onNavigateToLogin} className="font-medium text-purple-600 hover:text-purple-500">
            Log in
          </button>
        </p>
      </div>
    </div>
  );
};