/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { useAuth } from './AuthContext';
import { ActiveView } from './index'; // Assuming ActiveView type is exported from index
import { Sparkles, Loader2 } from 'lucide-react';

interface SignUpProps {
  setActiveView: (view: ActiveView) => void;
  setAppInfoMessage: (message: string | null) => void;
}

const SignUp: React.FC<SignUpProps> = ({ setActiveView, setAppInfoMessage }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setAppInfoMessage(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password should be at least 6 characters long.");
      return;
    }

    setIsLoading(true);
    try {
      await signUp(email, password);
      setAppInfoMessage("Account created successfully! You are now logged in.");
      // setActiveView will be handled by the parent component's effect listening to currentUser
    } catch (err: any) {
      setError(err.message || "Failed to create an account. Please try again.");
      console.error("Sign up error:", err);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-purple-200">
        <div className="text-center mb-8">
          <Sparkles size={40} className="mx-auto text-purple-600 mb-2" />
          <h1 className="text-2xl font-bold text-purple-700">Create Your Account</h1>
          <p className="text-sm text-stone-500">Join AI Play & Learn Studio</p>
        </div>

        {error && <p className="mb-4 text-sm text-red-600 bg-red-100 p-3 rounded-md text-center">{error}</p>}

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-stone-700">Email Address *</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-input mt-1"
              placeholder="you@example.com"
            />
          </div>
          <div>
            <label htmlFor="password_signup" className="block text-sm font-medium text-stone-700">Password *</label>
            <input
              type="password"
              id="password_signup"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="form-input mt-1"
              placeholder="••••••••"
            />
             <p className="text-xs text-stone-500 mt-1">Must be at least 6 characters.</p>
          </div>
          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-stone-700">Confirm Password *</label>
            <input
              type="password"
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="form-input mt-1"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={isLoading}
            className="w-full btn-primary inline-flex items-center justify-center"
          >
            {isLoading ? <Loader2 size={20} className="animate-spin" /> : 'Sign Up'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <button onClick={() => setActiveView('login')} className="font-medium text-purple-600 hover:text-purple-500">
            Log In
          </button>
        </p>
      </div>
    </div>
  );
};

export default SignUp;
