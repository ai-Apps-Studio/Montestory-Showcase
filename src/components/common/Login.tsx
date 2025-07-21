/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Loader2, LogIn } from 'lucide-react';

/**
 * Defines the props for the pure Login component.
 * It receives all data and handler functions from a container component.
 */
interface LoginProps {
  onLogin: (email: string, password: string) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onNavigateToSignUp: () => void;
}

/**
 * A "pure" presentational component for the Login form.
 * It is responsible only for rendering the UI based on the props it receives.
 */
export const Login: React.FC<LoginProps> = ({ onLogin, isLoading, errorMessage, onNavigateToSignUp }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin(email, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white shadow-lg rounded-lg">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-purple-700">Welcome Back!</h1>
          <p className="text-slate-500">Log in to continue to Sparky Studio.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-6">
          {errorMessage && <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-md text-sm">{errorMessage}</div>}
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email Address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="form-input mt-1 block w-full"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="form-input mt-1 block w-full"
              placeholder="••••••••"
            />
          </div>
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full btn-primary flex justify-center items-center gap-2"
            >
              {isLoading ? <Loader2 className="animate-spin" /> : <LogIn size={18} />}
              <span>Log In</span>
            </button>
          </div>
        </form>
        <p className="text-center text-sm text-slate-600">
          Don't have an account?{' '}
          <button onClick={onNavigateToSignUp} className="font-medium text-purple-600 hover:text-purple-500">
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
};