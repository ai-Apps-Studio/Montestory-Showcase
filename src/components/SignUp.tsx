/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';
import { ActiveView } from '../types';
import { Loader2, UserPlus } from 'lucide-react';

interface SignUpProps {
  setActiveView: (view: ActiveView) => void;
  setAppInfoMessage: (message: string | null) => void;
}

export const SignUp: React.FC<SignUpProps> = ({ setActiveView, setAppInfoMessage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      setIsLoading(false);
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long.");
      setIsLoading(false);
      return;
    }

    try {
      await createUserWithEmailAndPassword(auth, email, password);
      // After successful creation, Firebase automatically signs the user in.
      // The onAuthStateChanged listener in AuthContext will detect this
      // and the main App component will switch the view to the dashboard.
      setAppInfoMessage("Account created successfully! Welcome to Sparky Studio.");
    } catch (err: any) {
      if (err.code === 'auth/email-already-in-use') {
        setError('This email address is already in use. Please try logging in.');
      } else {
        console.error("Sign up error:", err);
        setError('Failed to create an account. Please try again.');
      }
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-stone-100">
      <div className="w-full max-w-md p-8 space-y-6 bg-white rounded-lg shadow-md">
        <div className="text-center">
          <img src="/sparky-logo.png" alt="Sparky Studio" className="w-16 h-16 mx-auto" />
          <h2 className="mt-4 text-2xl font-bold text-stone-900">
            Create your Sparky Studio account
          </h2>
          <p className="mt-2 text-sm text-stone-600">
            Start creating amazing learning experiences.
          </p>
        </div>
        <form onSubmit={handleSignUp} className="space-y-6">
          <div>
            <label htmlFor="email-signup" className="text-sm font-medium text-stone-700">
              Email address
            </label>
            <input id="email-signup" name="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-3 py-2 mt-1 border border-stone-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
          </div>
          <div>
            <label htmlFor="password-signup" className="text-sm font-medium text-stone-700">
              Password
            </label>
            <input id="password-signup" name="password" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-3 py-2 mt-1 border border-stone-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
          </div>
          <div>
            <label htmlFor="confirm-password-signup" className="text-sm font-medium text-stone-700">
              Confirm Password
            </label>
            <input id="confirm-password-signup" name="confirmPassword" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-3 py-2 mt-1 border border-stone-300 rounded-md shadow-sm focus:outline-none focus:ring-purple-500 focus:border-purple-500" />
          </div>

          {error && <div className="p-3 text-sm text-red-700 bg-red-100 rounded-md">{error}</div>}

          <div>
            <button type="submit" disabled={isLoading} className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 disabled:bg-purple-400 disabled:cursor-not-allowed">
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <div className="flex items-center gap-2"><UserPlus size={16} /><span>Create Account</span></div>}
            </button>
          </div>
        </form>
        <p className="text-sm text-center text-stone-600">
          Already have an account?{' '}
          <button onClick={() => setActiveView('login')} className="font-medium text-purple-600 hover:text-purple-500">
            Sign in
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUp;