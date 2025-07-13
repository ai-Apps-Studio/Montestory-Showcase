
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { ActiveView } from '../types';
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
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    setIsLoading(true);
    try {
      await signUp(email, password);
      setAppInfoMessage("Account created successfully! You are now logged in.");
    } catch (err: any) {
      setError(err.message || "Failed to create an account.");
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 p-4">
      <div className="bg-white p-8 rounded-xl shadow-2xl w-full max-w-md border border-purple-200">
        <div className="text-center mb-8">
          <Sparkles size={40} className="mx-auto text-purple-600 mb-2" />
          <h1 className="text-2xl font-bold text-purple-700">Create Account</h1>
        </div>
        {error && <p className="mb-4 text-sm text-red-600 bg-red-100 p-3 rounded-md text-center">{error}</p>}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="email" className="form-label">Email</label>
            <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="form-input mt-1"/>
          </div>
           <div>
            <label htmlFor="password_signup" className="form-label">Password</label>
            <input type="password" id="password_signup" value={password} onChange={(e) => setPassword(e.target.value)} required className="form-input mt-1"/>
          </div>
          <div>
            <label htmlFor="confirmPassword" className="form-label">Confirm Password</label>
            <input type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required className="form-input mt-1"/>
          </div>
          <button type="submit" disabled={isLoading} className="w-full btn-primary">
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
